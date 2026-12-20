-- Strix FPS — XP, nível e missões diárias para quem tem conta.
--
-- COMO APLICAR: Supabase > SQL Editor > New query > cole este arquivo inteiro > Run.
-- Pode rodar mais de uma vez sem problema (só cria o que falta e substitui as funções).
-- Não mexe em nada que já existe: cria a tabela public.progress e 2 funções novas.
-- Usa só public.profiles(id, coins, chests) e auth.uid(), que o jogo já usa.
--
-- Regras (as mesmas de js/prog.js, que vale para quem joga sem conta):
--   XP por partida: participar 50 · abate 20 · abate na cabeça +10 · vitória 100
--                   BR: top 5 = 60, top 10 = 30 (quando não venceu)
--   Nível l -> l+1 precisa de 400 + 100*l XP. Cada nível ganho = +1 baú.
--   3 missões por dia (dia de Brasília). Cada missão completa = +150 XP e +150 moedas.
--   Intervalo mínimo de 60 s entre partidas reportadas (senão não conta nada).

create table if not exists public.progress (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  xp         integer not null default 0,     -- XP dentro do nível atual
  lvl        integer not null default 1,
  day        date,                           -- dia das missões atuais
  ms         jsonb   not null default '[]'::jsonb,  -- [{"id":"k","n":10,"p":0,"done":0}, ...]
  streak     integer not null default 0,     -- dias seguidos jogando
  last_day   date,                           -- último dia em que jogou
  last_at    timestamptz                     -- última partida reportada
);
alter table public.progress enable row level security;
-- sem policies: só as funções abaixo (security definer) leem e escrevem.

-- missões possíveis: id, valores de n
create or replace function public._mission_pool() returns jsonb
language sql immutable as $$
  select '[
    {"id":"k","v":[10,15,20]}, {"id":"hk","v":[3,5]}, {"id":"win","v":[1,2]},
    {"id":"dm","v":[1500,2500]}, {"id":"far","v":[1,2]}, {"id":"top5","v":[1]},
    {"id":"m_tac","v":[1,2]}, {"id":"m_br","v":[1,2]}, {"id":"m_duel","v":[2,3]},
    {"id":"c_ar","v":[5,8]}, {"id":"c_smg","v":[5,8]}, {"id":"c_pistol","v":[3,5]},
    {"id":"c_sniper","v":[2,4]}, {"id":"c_shotgun","v":[3,5]}
  ]'::jsonb
$$;

create or replace function public._today_br() returns date
language sql stable as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;

-- sorteia 3 missões: no máximo 1 de arma (c_) e 1 de modo (m_)
create or replace function public._roll_missions() returns jsonb
language plpgsql volatile as $$
declare m jsonb; res jsonb := '[]'::jsonb; has_c boolean := false; has_m boolean := false; v jsonb;
begin
  for m in select x from jsonb_array_elements(public._mission_pool()) x order by random() loop
    exit when jsonb_array_length(res) >= 3;
    if left(m->>'id', 2) = 'c_' then if has_c then continue; end if; has_c := true; end if;
    if left(m->>'id', 2) = 'm_' then if has_m then continue; end if; has_m := true; end if;
    v := m->'v';
    res := res || jsonb_build_array(jsonb_build_object(
      'id', m->>'id', 'n', (v->>(floor(random() * jsonb_array_length(v)))::int)::int, 'p', 0, 'done', 0));
  end loop;
  return res;
end $$;

-- linha do jogador, criada se não existir, com as missões do dia em dia
create or replace function public._progress_row(uid uuid) returns public.progress
language plpgsql security definer set search_path = public, pg_temp as $$
declare g public.progress; t date := public._today_br();
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  insert into public.progress (user_id) values (uid) on conflict (user_id) do nothing;
  select * into g from public.progress where user_id = uid for update;
  if g.day is distinct from t or jsonb_array_length(g.ms) = 0 then
    update public.progress set day = t, ms = public._roll_missions() where user_id = uid returning * into g;
  end if;
  return g;
end $$;

create or replace function public._progress_json(g public.progress) returns jsonb
language sql stable as $$
  select jsonb_build_object('xp', g.xp, 'lvl', g.lvl, 'day', g.day, 'ms', g.ms, 'streak', g.streak, 'last', g.last_day)
$$;

-- get_progress() -> {xp, lvl, day, ms, streak, last}
create or replace function public.get_progress() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  return public._progress_json(public._progress_row(auth.uid()));
end $$;

-- report_progress(modo, venceu, colocação no BR (0 se não for BR), estatísticas)
-- p_stats: {"k":abates,"hk":na cabeça,"dm":dano,"nf":abates > 35 m,
--           "c":{"ar":n,"smg":n,"pistol":n,"sniper":n,"shotgun":n}}
-- -> {granted, why, gain, r:[[texto,xp],...], up, fin:[ids], prog}
create or replace function public.report_progress(p_mode text, p_won boolean, p_place int, p_stats jsonb)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := auth.uid(); g public.progress; t date := public._today_br();
        s jsonb := coalesce(p_stats, '{}'::jsonb);
        k int := least(greatest(coalesce((s->>'k')::int, 0), 0), 60);
        hk int; dm int; nf int; pl int := greatest(coalesce(p_place, 0), 0);
        won boolean := coalesce(p_won, false);
        inc jsonb; r jsonb := '[]'::jsonb; fin jsonb := '[]'::jsonb; nms jsonb := '[]'::jsonb;
        q jsonb; np int; gain int := 0; up int := 0; gcoins int := 0; need int; cat text; cnt int;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if p_mode not in ('tac', 'br', 'duel') then raise exception 'bad_mode'; end if;
  g := public._progress_row(uid);
  if g.last_at is not null and g.last_at > now() - interval '60 seconds' then
    return jsonb_build_object('granted', false, 'why', 'cooldown', 'gain', 0, 'r', '[]'::jsonb,
                              'up', 0, 'fin', '[]'::jsonb, 'prog', public._progress_json(g));
  end if;

  hk := least(greatest(coalesce((s->>'hk')::int, 0), 0), k);
  nf := least(greatest(coalesce((s->>'nf')::int, 0), 0), k);
  dm := least(greatest(coalesce((s->>'dm')::int, 0), 0), 150 * k + 600);
  if p_mode <> 'br' then pl := 0; end if;

  -- XP da partida
  r := r || jsonb_build_array(jsonb_build_array('Partida', 50));
  if k > 0 then r := r || jsonb_build_array(jsonb_build_array('Abates ×' || k, 20 * k)); end if;
  if hk > 0 then r := r || jsonb_build_array(jsonb_build_array('Na cabeça ×' || hk, 10 * hk)); end if;
  if won then r := r || jsonb_build_array(jsonb_build_array('Vitória', 100)); end if;
  if p_mode = 'br' and pl > 0 and not won then
    if pl <= 5 then r := r || jsonb_build_array(jsonb_build_array('Top 5', 60));
    elsif pl <= 10 then r := r || jsonb_build_array(jsonb_build_array('Top 10', 30)); end if;
  end if;

  -- quanto cada missão avança
  inc := jsonb_build_object('k', k, 'hk', hk, 'win', case when won then 1 else 0 end, 'dm', dm, 'far', nf,
    'top5', case when p_mode = 'br' and (won or (pl > 0 and pl <= 5)) then 1 else 0 end,
    'm_tac', case when p_mode = 'tac' then 1 else 0 end,
    'm_br', case when p_mode = 'br' then 1 else 0 end,
    'm_duel', case when p_mode = 'duel' then 1 else 0 end);
  cnt := 0;
  foreach cat in array array['ar', 'smg', 'pistol', 'sniper', 'shotgun'] loop
    np := least(greatest(coalesce((s->'c'->>cat)::int, 0), 0), k - cnt);
    cnt := cnt + np;
    inc := inc || jsonb_build_object('c_' || cat, np);
  end loop;

  for q in select x from jsonb_array_elements(g.ms) x loop
    if (q->>'done')::int = 0 then
      np := least((q->>'n')::int, (q->>'p')::int + coalesce((inc->>(q->>'id'))::int, 0));
      q := jsonb_set(q, '{p}', to_jsonb(np));
      if np >= (q->>'n')::int then
        q := jsonb_set(q, '{done}', '1'::jsonb);
        fin := fin || jsonb_build_array(q->>'id');
        r := r || jsonb_build_array(jsonb_build_array('Missão:' || (q->>'id'), 150));
        gcoins := gcoins + 150;
      end if;
    end if;
    nms := nms || jsonb_build_array(q);
  end loop;

  select coalesce(sum((x->>1)::int), 0) into gain from jsonb_array_elements(r) x;
  g.xp := g.xp + gain;
  loop
    need := 400 + 100 * g.lvl;
    exit when g.xp < need;
    g.xp := g.xp - need; g.lvl := g.lvl + 1; up := up + 1;
  end loop;

  update public.progress set
    xp = g.xp, lvl = g.lvl, ms = nms, last_at = now(),
    streak = case when last_day = t then streak when last_day = t - 1 then streak + 1 else 1 end,
    last_day = t
  where user_id = uid returning * into g;

  if up > 0 or gcoins > 0 then
    update public.profiles set chests = chests + up, coins = coins + gcoins where id = uid;
  end if;

  return jsonb_build_object('granted', true, 'why', null, 'gain', gain, 'r', r, 'up', up, 'fin', fin,
                            'prog', public._progress_json(g));
end $$;

revoke all on function public._mission_pool(), public._today_br(), public._roll_missions(),
  public._progress_row(uuid), public._progress_json(public.progress),
  public.get_progress(), public.report_progress(text, boolean, int, jsonb)
from public, anon, authenticated;
grant execute on function public.get_progress(), public.report_progress(text, boolean, int, jsonb)
to authenticated;
