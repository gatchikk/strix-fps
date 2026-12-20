# Backend Supabase do Strix FPS

Este documento descreve o que o jogo (`index.html`, versão `v2026.12.16-a`) usa do Supabase. O SQL e as funções reais vivem só no painel do Supabase; nada disso estava no repositório. O arquivo [`schema.sql`](schema.sql) é um **rascunho reconstruído a partir do cliente**, não uma cópia do banco de produção.

> ⚠️ Antes de rodar `schema.sql` em qualquer projeto, compare com o banco real (Painel → SQL Editor, ou `supabase db dump --schema public`). Os trechos marcados com **SUPOSIÇÃO** são palpites.

## Projeto

| Item | Valor |
|---|---|
| URL | `https://wdqlvuqzqgerjswlabtf.supabase.co` |
| Chave | publishable (`sb_publishable_…`), embutida no `index.html` — pode ser pública |
| Biblioteca | nenhuma: o jogo chama a API HTTP direto com `fetch` (função `sbf`) |
| Sessão local | `localStorage['arenafps_sb']` = `{at, rt, exp, email}` |
| Convidado | `localStorage['arenafps_v1']` (inventário só no aparelho), `localStorage['arenafps_guest']` |

O cliente **nunca** lê ou escreve tabelas direto (`/rest/v1/<tabela>`). Tudo passa por funções RPC em `/rest/v1/rpc/<nome>`, sempre com o token do usuário logado. Se a resposta vier 401, o cliente renova o token uma vez e tenta de novo.

## Autenticação (Supabase Auth, e-mail + senha)

| Chamada | Uso no jogo |
|---|---|
| `POST /auth/v1/signup` `{email, password}` | Criar conta. Se não vier `access_token`, o jogo pede para confirmar o e-mail. |
| `POST /auth/v1/token?grant_type=password` | Entrar. |
| `POST /auth/v1/token?grant_type=refresh_token` | Renovar sessão (60 s antes de expirar, ou após um 401). |
| `POST /auth/v1/recover?redirect_to=<url do jogo>` `{email}` | "Esqueci a senha". Só funciona com o jogo aberto via `https`. |
| `GET /auth/v1/user` | Ler o e-mail depois de voltar do link do e-mail. |
| `PUT /auth/v1/user` `{password}` | Definir senha nova (fluxo de recuperação). |

O jogo lê o retorno dos links de e-mail no `#hash` da URL (`access_token`, `refresh_token`, `type=recovery`, `error_code=otp_expired`).

**Configuração necessária no painel (SUPOSIÇÃO sobre os valores):** confirmação de e-mail ligada; senha mínima de 6 caracteres; em Auth → URL Configuration, o endereço https do jogo precisa estar em *Site URL* / *Redirect URLs*, senão o link de recuperação não volta para o jogo.

## Funções RPC

Todas recebem JSON e devolvem JSON. Os erros são mensagens curtas (`raise exception 'no_coins'`); o cliente procura o texto dentro da mensagem e traduz (função `errTxt`). "perfil" abaixo é o objeto lido por `setInv`:

```json
{"username":"Pato","coins":512,"chests":1,"own":{"3":[5,9]},"eq":{"3":5},
 "matches":10,"wins":4,"kills":57,"tags":["veterano"],"tag_eq":"veterano"}
```

`own` e `eq` usam o índice da arma (`W`) como chave e o índice da skin (`SKN`) como valor. A skin 0 ("Padrão") é sempre considerada sua.

| Função | Argumentos | Retorno | Erros que o cliente conhece | Onde é chamada |
|---|---|---|---|---|
| `get_profile` | — | perfil | `not_authenticated` | ao entrar / abrir o jogo logado |
| `equip_skin` | `p_w` int, `p_si` int | perfil | `not_owned` | Loja, clicar numa skin |
| `open_chest` | — | `{coins, profile}` | `no_chest` | Loja, "Abrir baú" |
| `buy_crate` | `p_kind` int (0 = arma, 500 moedas; 1 = faca, 800) | `{w, si, ri, dup, profile}` | `no_coins` | Loja, caixas |
| `trade_skins` | `p_r` int (raridade 0–3) | `{w, si, ri, dup, profile}` | `need3` | Loja, troca 3→1 |
| `report_match` | `p_mode` text (`tac`/`br`/`duel`/`train`), `p_won` bool, `p_kills` int | `{granted, why, profile}`; `why` = `cooldown` ou outro (limite por hora) | — | fim de partida contra bots, logado |
| `set_username` | `p_name` text | perfil | `bad_username`, `blocked_username`, `username_taken`, `username_cooldown` | escolha/troca de nome |
| `set_tag` | `p_tag` text ou `null` | perfil | `tag_not_owned` | menu de tags |
| `get_ranking` | `p_limit` int (o jogo manda 20) | `{list:[{u,t,w,m,k}], me:{rank,w,m,k}}` | — | botão Ranking |
| `room_token` | `p_room` text (código da sala) | `{tk}` | — | sala online (PeerJS) |
| `check_room_token` | `p_room` text, `p_token` text | `{u, tag}` ou `null` | — | conferir o nome do adversário na sala |

Regras de jogo que o servidor precisa repetir (tiradas do modo convidado e dos textos da Loja):

- Raridades e chances: Comum 57%, Raro 28%, Épico 10%, Lendário 4%, Mítico 1%.
- Skin repetida devolve moedas: 60 / 120 / 200 / 350 / 600 por raridade.
- Baú: 70% dá 200–299 moedas, 25% dá 400–599, 5% dá 1000.
- Caixa de arma sorteia uma das 23 armas com skin; caixa de faca é sempre a faca. Skin nova já vem equipada.
- Troca: 3 skins não equipadas da mesma raridade viram 1 da raridade acima, numa arma qualquer (faca incluída), sem equipar.
- Partida: 1 baú, 2 se vencer; 90 s de intervalo entre partidas; existe um limite de baús por hora. Partidas online não dão baú (o cliente nem chama `report_match`).
- Nome: 3 a 14 letras, números ou `_`; 1 troca por semana; nomes únicos.
- Tags existentes: `dono` e `veterano`, dadas à mão.

As tabelas de raridade das skins e a lista de armas estão copiadas em `schema.sql` (`_skin_rarity`, `_guns`). **Se mudar `SKN` ou `W` no `index.html`, mude lá também.**

## Tabelas do rascunho

| Tabela | Conteúdo |
|---|---|
| `profiles` | uma linha por usuário: nome, moedas, baús, skins (`own`/`eq` em jsonb), estatísticas, tags |
| `match_reports` | cada partida reportada e quantos baús deu (base do limite por hora) |
| `room_tokens` | tokens de sala online, com validade |
| `blocked_names` | trechos de nome proibidos |

Todas com RLS ligado e sem policies; só as funções (SECURITY DEFINER) mexem nelas, e só o papel `authenticated` pode executá-las.

## Suposições (conferir no banco real)

1. O perfil é criado na primeira chamada de `get_profile`, começando com 0 moedas e 2 baús. O real pode usar um trigger em `auth.users` e outros valores iniciais.
2. `own`/`eq` guardados como jsonb no perfil. O real pode ter tabelas separadas de inventário.
3. Limite de **6 baús por hora**; abates por partida limitados a 0–200; estatísticas contam mesmo quando não há baú (cooldown/limite).
4. Desempate do ranking: vitórias, depois abates, depois menos partidas. Só entra quem tem nome e ao menos 1 partida.
5. A primeira escolha de nome não conta no limite de 1 troca por semana. A lista de nomes proibidos é uma tabela de trechos.
6. Token de sala vale 15 minutos e pode ser conferido mais de uma vez.
7. Valores fora do esperado (`p_r` fora de 0–3, modo desconhecido) dão erro (`need3`, `bad_mode`).

## Riscos conhecidos do desenho atual

- `report_match` confia no cliente: qualquer um logado pode chamar a função dizendo que venceu. O intervalo de 90 s e o limite por hora seguram os baús, mas vitórias e abates do ranking podem ser inflados.
- Partidas online são P2P (PeerJS); o servidor só confirma a identidade pelo token de sala, não o resultado.

## Como testar o rascunho

O `schema.sql` foi rodado num PostgreSQL 16 local com um esboço do esquema `auth` (`auth.users`, `auth.uid()`), e cada RPC foi chamada com os casos de sucesso e de erro acima. Não foi testado num projeto Supabase de verdade.

## XP, nível e missões (`progresso.sql`)

Arquivo separado e **já testado** num Postgres local (com `auth.users`/`auth.uid()` simulados). Só cria coisa nova: a tabela `progress` e as funções abaixo. Para aplicar: Supabase > SQL Editor > New query > colar `progresso.sql` > Run. Pode rodar de novo sem problema.

| RPC | Argumentos | Retorno |
|---|---|---|
| `get_progress` | — | `{xp, lvl, day, ms:[{id,n,p,done}], streak, last}` (sorteia as 3 missões do dia se o dia mudou, horário de Brasília) |
| `report_progress` | `p_mode` (`tac`/`br`/`duel`), `p_won`, `p_place` (colocação no BR, 0 nos outros), `p_stats` `{k,hk,dm,nf,c:{ar,smg,pistol,sniper,shotgun}}` | `{granted, why, gain, r:[[texto,xp]], up, fin, prog}`; `why='cooldown'` se a última partida foi há menos de 60 s |

- Recompensas: cada nível ganho = +1 baú; cada missão = +150 XP e +150 moedas (gravados em `profiles.chests`/`coins`).
- Os números vêm do cliente, mas o servidor limita: no máximo 60 abates por partida, abates na cabeça/de longe/por arma nunca passam do total, dano até 150 por abate + 600.
- Sem o SQL aplicado o jogo continua funcionando: quem tem conta guarda nível e missões só no aparelho, sem moedas nem baús das missões.
- As regras estão repetidas em `js/prog.js` (usado por quem joga sem conta). Mudou uma, mude a outra.
