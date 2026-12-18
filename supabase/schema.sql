-- =====================================================================
-- Strix FPS — esquema Supabase (RASCUNHO RECONSTRUÍDO)
-- ---------------------------------------------------------------------
-- Este arquivo NÃO é uma cópia do banco em produção. Ele foi escrito
-- lendo só o cliente (index.html, versão v2026.12.16-a): nomes das RPCs,
-- argumentos, formato das respostas e códigos de erro batem com o que o
-- jogo espera. Tudo que o cliente não revela está marcado com
-- "SUPOSIÇÃO:" e precisa ser conferido contra o projeto real
-- (wdqlvuqzqgerjswlabtf) antes de rodar em qualquer lugar.
--
-- Veja supabase/README.md para a lista de chamadas e suposições.
--
-- Modelo de segurança: o cliente nunca lê nem escreve tabelas direto;
-- só chama /rest/v1/rpc/<fn> com o token do usuário. Por isso as
-- tabelas têm RLS ligado e NENHUMA policy, e as funções são
-- SECURITY DEFINER, executáveis só pelo papel "authenticated".
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------

create table if not exists public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  username            text,                       -- 3–14 [A-Za-z0-9_]; nulo até o jogador escolher
  username_changed_at timestamptz,                -- para o limite de 1 troca por semana
  coins               integer not null default 0 check (coins >= 0),
  chests              integer not null default 2 check (chests >= 0),  -- SUPOSIÇÃO: começa com 2 baús, igual ao convidado
  own                 jsonb   not null default '{}'::jsonb,  -- {"<arma>":[<skin>,...]}  (skin 0 "Padrão" é implícita)
  eq                  jsonb   not null default '{}'::jsonb,  -- {"<arma>":<skin>}
  matches             integer not null default 0,
  wins                integer not null default 0,
  kills               integer not null default 0,
  tags                text[]  not null default '{}',         -- tags ganhas: 'dono', 'veterano'
  tag_eq              text,                                   -- tag em uso (ou nulo)
  last_match_at       timestamptz,                            -- para o intervalo de 90 s entre partidas
  created_at          timestamptz not null default now()
);

-- Nome único sem diferenciar maiúsculas (o ranking compara em minúsculas).
create unique index if not exists profiles_username_ci on public.profiles (lower(username));
-- Ranking.
create index if not exists profiles_ranking on public.profiles (wins desc, kills desc, matches)
  where username is not null and matches > 0;

-- Histórico de partidas reportadas (usado para o limite de baús por hora).
-- SUPOSIÇÃO: o banco real pode guardar isso de outro jeito (ex.: só contadores no perfil).
create table if not exists public.match_reports (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  mode       text not null,
  won        boolean not null,
  kills      integer not null,
  granted    integer not null,      -- baús dados por esta partida
  created_at timestamptz not null default now()
);
create index if not exists match_reports_user_time on public.match_reports (user_id, created_at desc);

-- Tokens de sala do modo online (PeerJS). Cada jogador pede um token e manda
-- ao outro pela conexão P2P; o outro confere no servidor e recebe o nome/tag
-- verificados. SUPOSIÇÃO: validade de 15 minutos, reutilizável até expirar.
create table if not exists public.room_tokens (
  token      text primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  room       text not null,
  expires_at timestamptz not null
);
create index if not exists room_tokens_expires on public.room_tokens (expires_at);

-- Nomes proibidos (erro 'blocked_username'). SUPOSIÇÃO: a regra real é
-- desconhecida; aqui é uma lista de trechos proibidos.
create table if not exists public.blocked_names (
  fragment text primary key        -- em minúsculas
);

alter table public.profiles      enable row level security;
alter table public.match_reports enable row level security;
alter table public.room_tokens   enable row level security;
alter table public.blocked_names enable row level security;
revoke all on public.profiles, public.match_reports, public.room_tokens, public.blocked_names
  from anon, authenticated;

-- ---------------------------------------------------------------------
-- Constantes do jogo (copiadas do index.html — manter em sincronia!)
-- ---------------------------------------------------------------------

-- Raridade de cada skin, pelo índice em SKN (42 skins). 0=Comum … 4=Mítico.
create or replace function public._skin_rarity() returns int[]
language sql immutable as $$
  select array[0,0,0,0,1,1,1,1,2,2,2,3,3,0,0,0,1,1,1,1,2,2,2,3,3,0,0,0,0,1,1,1,1,2,2,2,3,3,4,4,4,4]
$$;

-- GUNS: armas com skin (índices de W com "mvs"). A faca (0) só pelo baú de faca.
create or replace function public._guns() returns int[]
language sql immutable as $$
  select array[1,2,3,4,5,6,8,9,10,11,12,13,18,19,20,21,22,23,24,25,26,27,28]
$$;

-- Moedas devolvidas por skin repetida, por raridade (DUP).
create or replace function public._dup(ri int) returns int
language sql immutable as $$ select (array[60,120,200,350,600])[ri + 1] $$;

-- Sorteia raridade com ODDS = .57/.28/.10/.04/.01.
create or replace function public._roll_rarity() returns int
language plpgsql volatile as $$
declare x float8 := random();
begin
  if x < .57 then return 0;
  elsif x < .85 then return 1;
  elsif x < .95 then return 2;
  elsif x < .99 then return 3;
  else return 4; end if;
end $$;

-- Skin aleatória de uma raridade (nunca a 0 "Padrão").
create or replace function public._roll_skin(ri int) returns int
language sql volatile as $$
  select i - 1 from unnest(public._skin_rarity()) with ordinality as t(r, i)
  where r = ri and i > 1 order by random() limit 1
$$;

-- ---------------------------------------------------------------------
-- Ajudantes internos
-- ---------------------------------------------------------------------

create or replace function public._uid() returns uuid
language plpgsql stable as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'not_authenticated'; end if;
  return u;
end $$;

-- Formato que o cliente lê em setInv(): coins, chests, own, eq, username,
-- matches, wins, kills, tags, tag_eq.
create or replace function public._profile_json(p public.profiles) returns jsonb
language sql stable as $$
  select jsonb_build_object(
    'username', p.username, 'coins', p.coins, 'chests', p.chests,
    'own', p.own, 'eq', p.eq,
    'matches', p.matches, 'wins', p.wins, 'kills', p.kills,
    'tags', to_jsonb(p.tags), 'tag_eq', p.tag_eq)
$$;

create or replace function public._owns(p public.profiles, w int, si int) returns boolean
language sql stable as $$
  select si = 0 or coalesce(p.own -> w::text, '[]'::jsonb) @> to_jsonb(si)
$$;

-- Dá a skin (ou moedas se repetida). Devolve true se era repetida.
create or replace function public._grant_skin(uid uuid, w int, si int, ri int, equip boolean)
returns boolean
language plpgsql as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = uid;
  if public._owns(p, w, si) then
    update public.profiles set coins = coins + public._dup(ri) where id = uid;
    return true;
  end if;
  update public.profiles set
    own = jsonb_set(own, array[w::text], coalesce(own -> w::text, '[]'::jsonb) || to_jsonb(si)),
    eq  = case when equip then jsonb_set(eq, array[w::text], to_jsonb(si)) else eq end
  where id = uid;
  return false;
end $$;

-- ---------------------------------------------------------------------
-- RPCs chamadas pelo cliente
-- ---------------------------------------------------------------------

-- get_profile() -> perfil. SUPOSIÇÃO: o perfil é criado aqui na primeira
-- chamada (o real pode usar um trigger em auth.users).
create or replace function public.get_profile() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := public._uid(); p public.profiles;
begin
  insert into public.profiles (id) values (uid) on conflict (id) do nothing;
  select * into p from public.profiles where id = uid;
  return public._profile_json(p);
end $$;

-- equip_skin(p_w, p_si) -> perfil. Erro: not_owned.
create or replace function public.equip_skin(p_w int, p_si int) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := public._uid(); p public.profiles;
begin
  select * into p from public.profiles where id = uid for update;
  if p.id is null then raise exception 'not_authenticated'; end if;
  if not (p_w = 0 or p_w = any(public._guns())) or not public._owns(p, p_w, p_si) then
    raise exception 'not_owned';
  end if;
  update public.profiles set eq = jsonb_set(eq, array[p_w::text], to_jsonb(p_si))
  where id = uid returning * into p;
  return public._profile_json(p);
end $$;

-- open_chest() -> {coins, profile}. Erro: no_chest.
-- Moedas iguais ao modo convidado: 70% 200–299, 25% 400–599, 5% 1000.
create or replace function public.open_chest() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := public._uid(); p public.profiles; x float8 := random(); c int;
begin
  select * into p from public.profiles where id = uid for update;
  if p.id is null or p.chests < 1 then raise exception 'no_chest'; end if;
  c := case when x < .70 then 200 + floor(random() * 100)
            when x < .95 then 400 + floor(random() * 200)
            else 1000 end;
  update public.profiles set chests = chests - 1, coins = coins + c
  where id = uid returning * into p;
  return jsonb_build_object('coins', c, 'profile', public._profile_json(p));
end $$;

-- buy_crate(p_kind) -> {w, si, ri, dup, profile}. Erro: no_coins.
-- p_kind 0 = caixa de arma (500, arma aleatória), 1 = caixa de faca (800).
-- Skin nova já vem equipada; repetida vira moedas (DUP).
create or replace function public.buy_crate(p_kind int) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := public._uid(); p public.profiles;
        price int := case when p_kind = 1 then 800 else 500 end;
        ri int; si int; w int; dup boolean;
begin
  select * into p from public.profiles where id = uid for update;
  if p.id is null or p.coins < price then raise exception 'no_coins'; end if;
  update public.profiles set coins = coins - price where id = uid;
  ri := public._roll_rarity();
  si := public._roll_skin(ri);
  w  := case when p_kind = 1 then 0
             else (public._guns())[1 + floor(random() * array_length(public._guns(), 1))::int] end;
  dup := public._grant_skin(uid, w, si, ri, true);
  select * into p from public.profiles where id = uid;
  return jsonb_build_object('w', w, 'si', si, 'ri', ri, 'dup', dup, 'profile', public._profile_json(p));
end $$;

-- trade_skins(p_r) -> {w, si, ri, dup, profile}. Erro: need3.
-- 3 skins NÃO equipadas da raridade p_r viram 1 da raridade p_r+1, numa
-- arma aleatória (faca incluída). Skin nova NÃO é equipada.
create or replace function public.trade_skins(p_r int) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := public._uid(); p public.profiles; rar int[] := public._skin_rarity();
        pick record; ri int := p_r + 1; si int; w int; dup boolean; pool int[];
        n int;
begin
  if p_r is null or p_r < 0 or p_r > 3 then raise exception 'need3'; end if;
  select * into p from public.profiles where id = uid for update;
  if p.id is null then raise exception 'not_authenticated'; end if;

  select count(*) into n
  from jsonb_each(p.own) as o(wk, arr), jsonb_array_elements_text(arr) as s(sv)
  where rar[s.sv::int + 1] = p_r and coalesce((p.eq ->> o.wk)::int, 0) <> s.sv::int;
  if n < 3 then raise exception 'need3'; end if;

  for pick in
    select o.wk, s.sv::int as sv
    from jsonb_each(p.own) as o(wk, arr), jsonb_array_elements_text(arr) as s(sv)
    where rar[s.sv::int + 1] = p_r and coalesce((p.eq ->> o.wk)::int, 0) <> s.sv::int
    order by random() limit 3
  loop
    update public.profiles set own = jsonb_set(own, array[pick.wk],
      (select coalesce(jsonb_agg(e), '[]'::jsonb) from jsonb_array_elements(own -> pick.wk) e
       where e <> to_jsonb(pick.sv)))
    where id = uid;
  end loop;

  pool := array[0] || public._guns();
  w  := pool[1 + floor(random() * array_length(pool, 1))::int];
  si := public._roll_skin(ri);
  dup := public._grant_skin(uid, w, si, ri, false);
  select * into p from public.profiles where id = uid;
  return jsonb_build_object('w', w, 'si', si, 'ri', ri, 'dup', dup, 'profile', public._profile_json(p));
end $$;

-- report_match(p_mode, p_won, p_kills) -> {granted, why, profile}.
-- Só é chamada em partidas contra bots (partidas online não dão baú).
-- Dá 1 baú (2 se venceu). why = 'cooldown' se a última partida foi há
-- menos de 90 s; 'limit' se estourou o limite por hora.
-- SUPOSIÇÕES: limite de 6 baús/hora; abates limitados a 0–200; as
-- estatísticas (partidas/vitórias/abates) contam mesmo sem baú.
create or replace function public.report_match(p_mode text, p_won boolean, p_kills int) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := public._uid(); p public.profiles;
        k int := least(greatest(coalesce(p_kills, 0), 0), 200);
        want int := case when p_won then 2 else 1 end;
        hour_total int; g int := 0; why text := null;
begin
  if p_mode not in ('tac', 'br', 'duel', 'train') then raise exception 'bad_mode'; end if;
  select * into p from public.profiles where id = uid for update;
  if p.id is null then raise exception 'not_authenticated'; end if;

  if p.last_match_at is not null and p.last_match_at > now() - interval '90 seconds' then
    why := 'cooldown';
  else
    select coalesce(sum(granted), 0) into hour_total from public.match_reports
    where user_id = uid and created_at > now() - interval '1 hour';
    g := greatest(least(want, 6 - hour_total), 0);
    if g = 0 then why := 'limit'; end if;
  end if;

  insert into public.match_reports (user_id, mode, won, kills, granted)
  values (uid, p_mode, coalesce(p_won, false), k, g);

  update public.profiles set
    chests = chests + g,
    matches = matches + 1,
    wins = wins + case when p_won then 1 else 0 end,
    kills = kills + k,
    last_match_at = now()
  where id = uid returning * into p;

  return jsonb_build_object('granted', g, 'why', why, 'profile', public._profile_json(p));
end $$;

-- set_username(p_name) -> perfil.
-- Erros: bad_username, blocked_username, username_taken, username_cooldown.
-- SUPOSIÇÃO: a primeira escolha de nome não conta para o limite semanal,
-- e mudar só maiúsculas/minúsculas do próprio nome também conta.
create or replace function public.set_username(p_name text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := public._uid(); p public.profiles; n text := btrim(coalesce(p_name, ''));
begin
  if n !~ '^[A-Za-z0-9_]{3,14}$' then raise exception 'bad_username'; end if;
  if exists (select 1 from public.blocked_names b where position(b.fragment in lower(n)) > 0) then
    raise exception 'blocked_username';
  end if;
  select * into p from public.profiles where id = uid for update;
  if p.id is null then raise exception 'not_authenticated'; end if;
  if p.username is not null and p.username_changed_at > now() - interval '7 days' then
    raise exception 'username_cooldown';
  end if;
  begin
    update public.profiles set username = n, username_changed_at = now()
    where id = uid returning * into p;
  exception when unique_violation then
    raise exception 'username_taken';
  end;
  return public._profile_json(p);
end $$;

-- set_tag(p_tag) -> perfil. p_tag nulo tira a tag. Erro: tag_not_owned.
create or replace function public.set_tag(p_tag text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := public._uid(); p public.profiles;
begin
  select * into p from public.profiles where id = uid for update;
  if p.id is null then raise exception 'not_authenticated'; end if;
  if p_tag is not null and not (p_tag = any(p.tags)) then raise exception 'tag_not_owned'; end if;
  update public.profiles set tag_eq = p_tag where id = uid returning * into p;
  return public._profile_json(p);
end $$;

-- get_ranking(p_limit) -> {list:[{u,t,w,m,k}], me:{rank,w,m,k}}.
-- Entra no ranking quem tem nome e ao menos 1 partida.
-- SUPOSIÇÃO: ordem por vitórias, depois abates, depois menos partidas.
create or replace function public.get_ranking(p_limit int) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := public._uid(); lim int := least(greatest(coalesce(p_limit, 20), 1), 100);
        lst jsonb; me jsonb;
begin
  with r as (
    select id, username, tag_eq, wins, matches, kills,
           row_number() over (order by wins desc, kills desc, matches asc, lower(username)) as rk
    from public.profiles where username is not null and matches > 0
  )
  select
    (select coalesce(jsonb_agg(jsonb_build_object('u', username, 't', tag_eq, 'w', wins, 'm', matches, 'k', kills) order by rk), '[]')
       from r where rk <= lim),
    (select jsonb_build_object('rank', rk, 'w', wins, 'm', matches, 'k', kills) from r where id = uid)
  into lst, me;
  return jsonb_build_object('list', lst, 'me', coalesce(me, jsonb_build_object('rank', null)));
end $$;

-- room_token(p_room) -> {tk}. Token para provar a identidade na sala online.
create or replace function public.room_token(p_room text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := public._uid(); tk text := replace(gen_random_uuid()::text, '-', '');
begin
  if p_room is null or length(p_room) > 32 then raise exception 'bad_room'; end if;
  delete from public.room_tokens where expires_at < now();
  insert into public.room_tokens (token, user_id, room, expires_at)
  values (tk, uid, p_room, now() + interval '15 minutes');
  return jsonb_build_object('tk', tk);
end $$;

-- check_room_token(p_room, p_token) -> {u, tag} ou null.
create or replace function public.check_room_token(p_room text, p_token text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := public._uid(); res jsonb;
begin
  select jsonb_build_object('u', p.username, 'tag', p.tag_eq) into res
  from public.room_tokens t join public.profiles p on p.id = t.user_id
  where t.token = p_token and t.room = p_room and t.expires_at > now()
    and p.username is not null;
  return res;
end $$;

-- ---------------------------------------------------------------------
-- Permissões: só usuários logados executam as RPCs públicas;
-- as funções começadas com "_" ficam fechadas.
-- ---------------------------------------------------------------------
revoke execute on function
  public._skin_rarity(), public._guns(), public._dup(int), public._roll_rarity(),
  public._roll_skin(int), public._uid(), public._profile_json(public.profiles),
  public._owns(public.profiles, int, int), public._grant_skin(uuid, int, int, int, boolean),
  public.get_profile(), public.equip_skin(int, int), public.open_chest(),
  public.buy_crate(int), public.trade_skins(int),
  public.report_match(text, boolean, int), public.set_username(text),
  public.set_tag(text), public.get_ranking(int),
  public.room_token(text), public.check_room_token(text, text)
from public, anon, authenticated;
grant execute on function
  public.get_profile(), public.equip_skin(int, int), public.open_chest(),
  public.buy_crate(int), public.trade_skins(int),
  public.report_match(text, boolean, int), public.set_username(text),
  public.set_tag(text), public.get_ranking(int),
  public.room_token(text), public.check_room_token(text, text)
to authenticated;

-- Tags especiais são dadas à mão, ex.:
--   update public.profiles set tags = array_append(tags, 'veterano') where username ilike 'fulano';
