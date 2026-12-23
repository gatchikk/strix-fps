/* Strix FPS — conta online (Supabase), nome, senha, ranking */
/* ---------- conta online (Supabase) ---------- */
const SBU='https://wdqlvuqzqgerjswlabtf.supabase.co',SBK='sb_publishable_B8sQ43WwBdMc9HnDPgWxPQ_v1TOVW3z';
let SES=null;try{SES=JSON.parse(localStorage.getItem('arenafps_sb'))}catch(e){}
const sesSave=()=>{try{SES?localStorage.setItem('arenafps_sb',JSON.stringify(SES)):localStorage.removeItem('arenafps_sb')}catch(e){}};
async function sbf(path,opt,auth){const h={apikey:SBK,'Content-Type':'application/json'};if(auth)h.Authorization='Bearer '+auth;let r;
try{r=await fetch(SBU+path,Object.assign({},opt,{headers:h}))}catch(e){throw {code:'net',message:'Sem conexão com o servidor'}}
let j=null;try{j=await r.json()}catch(e){}
if(!r.ok)throw {code:r.status,message:(j&&(j.msg||j.message||j.error_description||j.error))||('Erro '+r.status)};return j}
function sesSet(j){SES={at:j.access_token,rt:j.refresh_token,exp:Date.now()/1000+(j.expires_in||3600),email:(j.user&&j.user.email)||(SES&&SES.email)||''};sesSave()}
async function sbTok(force){if(!SES)throw {code:401,message:'not_authenticated'};if(!force&&SES.exp-60>Date.now()/1000)return SES.at;
const j=await sbf('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:SES.rt})});sesSet(j);return SES.at}
async function rpc(fn,args){const o=()=>({method:'POST',body:JSON.stringify(args||{})});let t=await sbTok();
try{return await sbf('/rest/v1/rpc/'+fn,o(),t)}catch(e){if(e.code===401){t=await sbTok(true);return sbf('/rest/v1/rpc/'+fn,o(),t)}throw e}}
function errTxt(e){const m=String((e&&e.message)||e);const T=[['Invalid login','E-mail ou senha incorretos'],['already registered','Esse e-mail já tem conta — use Entrar'],['not confirmed','Confirme seu e-mail antes de entrar (veja sua caixa de entrada)'],['at least 6','A senha precisa ter 6 ou mais caracteres'],['invalid format','E-mail inválido'],['valid email','E-mail inválido'],['rate limit','Muitas tentativas — espere um pouco'],['no_chest','Você não tem baús'],['no_coins','Moedas insuficientes'],['need3','Precisa de 3 skins dessa raridade não equipadas'],['not_authenticated','Sessão expirada — entre de novo'],['tag_not_owned','Você não tem essa tag'],['not_owned','Você não tem essa skin'],['bad_username','Use de 3 a 14 letras, números ou _ (sem espaços)'],['blocked_username','Esse nome não é permitido'],['username_taken','Esse nome já está em uso'],['username_cooldown','Você só pode trocar o nome 1 vez por semana'],['same password','Escolha uma senha diferente da anterior']];for(const q of T)if(m.includes(q[0]))return q[1];return m}
let PRO={};const VER='v2026.12.23-a';
const TAGS={dono:{n:'DONO',c:'#ff5a3c',t:'#fff',d:'Criador do Strix FPS.'},veterano:{n:'VETERANO',c:'#ffc233',t:'#1a1204',d:'Jogou o Strix FPS nos primeiros dias, quando o jogo ainda era pequeno.'}};
const tagH=t=>TAGS[t]?`<span class="tg" style="background:${TAGS[t].c};color:${TAGS[t].t}">${TAGS[t].n}</span>`:'';
const myTag=()=>(ACC.on&&PRO.tag_eq)||'';
const setInv=p=>{INV={coins:p.coins,chests:p.chests,own:p.own||{},eq:p.eq||{}};PRO={username:p.username||'',matches:p.matches|0,wins:p.wins|0,kills:p.kills|0,tags:p.tags||[],tag_eq:p.tag_eq||''};shopBadge()};
const guestInv=()=>{INV={coins:0,chests:2,own:{},eq:{}};try{const j=JSON.parse(localStorage.getItem('arenafps_v1'));if(j&&j.own)INV=j}catch(e){}};
function accUI(){if(typeof pgUI=='function')pgUI();$('accs').innerHTML=ACC.on?ico('cloud')+' '+tagH(PRO.tag_eq)+esc(PRO.username||ACC.email):ico('user')+' Convidado';$('tgb').style.display=ACC.on?'':'none';$('accb').textContent=ACC.on?'Sair':'Entrar';$('unb').style.display=ACC.on?'':'none';
$('accst').textContent=ACC.on?'Partidas '+PRO.matches+' · Vitórias '+PRO.wins+' · Abates '+PRO.kills:'';
if(ACC.on&&PRO.username){$('nick').value=PRO.username;$('nick').readOnly=true}else $('nick').readOnly=false}
async function accLoad(){const p=await rpc('get_profile');ACC.on=1;ACC.email=SES.email;setInv(p);accUI();if(!PRO.username)openUnm()}
function accOut(){SES=null;sesSave();ACC.on=0;ACC.email='';PRO={};guestInv();accUI()}
const accMsg=(t,c)=>{$('accm').textContent=t;$('accm').style.color=c||'#f88'};
async function accAuth(up){const email=$('acce').value.trim(),pw=$('accp').value;if(!email||!pw){accMsg('Preencha e-mail e senha');return}
$('acci').disabled=$('accn').disabled=true;accMsg('Conectando...','#9cf');
try{let j;if(up){j=await sbf('/auth/v1/signup',{method:'POST',body:JSON.stringify({email,password:pw})});if(!j||!j.access_token){accMsg('Conta criada! Confirme o e-mail que enviamos e depois toque em Entrar.','#7f7');return}}
else j=await sbf('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password:pw})});
sesSet(j);if(!SES.email){SES.email=email;sesSave()}await accLoad();$('acc').classList.remove('on');$('sav').style.display='none';$('accp').value='';accMsg('')}
catch(e){accMsg(errTxt(e))}finally{$('acci').disabled=$('accn').disabled=false}}
$('accb').onclick=()=>{if(ACC.on)accOut();else $('acc').classList.add('on')};
$('acci').onclick=()=>accAuth(0);$('accn').onclick=()=>accAuth(1);
$('accg').onclick=()=>{try{localStorage.setItem('arenafps_guest',+localStorage.getItem('arenafps_gm')||0)}catch(e){}$('acc').classList.remove('on');$('sav').style.display='none'};
$('accp').onkeydown=e=>{if(e.key=='Enter')accAuth(0)};
const sShow=(t,c)=>{$('rvb').classList.remove('hit');$('rvs').style.background='none';$('rv').style.color=c;$('rv').textContent=t};
async function sEquip(w,i){const old=INV.eq[w];INV.eq[w]=i;shop();try{setInv(await rpc('equip_skin',{p_w:+w,p_si:i}))}catch(e){INV.eq[w]=old;sShow(errTxt(e),'#f66')}shop()}
async function sOpen(){if(INV.chests<1||busy)return;busy=1;shop();let r;try{r=await rpc('open_chest')}catch(e){busy=0;sShow(errTxt(e),'#f66');shop();return}
spin(()=>{setInv(r.profile);sShow('Baú: +'+r.coins+' moedas','#ffd24a');rvSet('radial-gradient(circle at 40% 35%,#fff3b0,#ffc400 55%,#a87400)','#ffc400')})}
async function sCrate(k){const pr=k?800:500;if(INV.coins<pr||busy)return;busy=1;shop();let r;try{r=await rpc('buy_crate',{p_kind:k})}catch(e){busy=0;sShow(errTxt(e),'#f66');shop();return}
spin(()=>{setInv(r.profile);sShow(W[r.w].n+' | '+SKN[r.si].n+' ('+RN[r.ri]+')'+(r.dup?' — repetida, +'+DUP[r.ri]+' moedas':' — equipada!'),RCOL[r.ri]);rvSet(skC(SKN[r.si]),RCOL[r.ri])})}
async function sTrade(){if(busy)return;const rr=+$('tr').value;busy=1;shop();let r;try{r=await rpc('trade_skins',{p_r:rr})}catch(e){busy=0;sShow(errTxt(e),'#f66');shop();return}
spin(()=>{setInv(r.profile);sShow(W[r.w].n+' | '+SKN[r.si].n+' ('+RN[r.ri]+')'+(r.dup?' — repetida, +'+DUP[r.ri]+' moedas':' — adicionada!'),RCOL[r.ri]);rvSet(skC(SKN[r.si]),RCOL[r.ri])})}
async function sReport(mode,won,x,kills){try{const r=await rpc('report_match',{p_mode:mode,p_won:won,p_kills:kills|0});setInv(r.profile);accUI();$('ex').textContent=x+(r.granted>0?' · +'+r.granted+' baú(s) ganho(s) — abra na Loja':r.why=='cooldown'?' · sem baú: espere 90 s entre uma partida e outra':' · limite de baús por hora atingido')}
catch(e){$('ex').textContent=x+' · não deu para salvar o resultado ('+errTxt(e)+')'}}
/* ---------- nome de usuário, senha, ranking ---------- */
function openUnm(){$('unm').classList.add('on');$('unmi').value=PRO.username||'';$('unmm').textContent=''}
$('unms').onclick=async()=>{const n=$('unmi').value.trim();$('unms').disabled=true;$('unmm').style.color='#9cf';$('unmm').textContent='Salvando...';
try{setInv(await rpc('set_username',{p_name:n}));accUI();$('unm').classList.remove('on')}catch(e){$('unmm').style.color='#f88';$('unmm').textContent=errTxt(e)}finally{$('unms').disabled=false}};
$('unmi').onkeydown=e=>{if(e.key=='Enter')$('unms').click()};
$('unmx').onclick=()=>$('unm').classList.remove('on');$('unb').onclick=openUnm;
$('accf').onclick=async()=>{const email=$('acce').value.trim();if(!email){accMsg('Digite seu e-mail acima e toque de novo','#fc6');return}
if(!/^https?:$/.test(location.protocol)){accMsg('A recuperação só funciona pelo endereço https do jogo','#fc6');return}
accMsg('Enviando...','#9cf');try{await sbf('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{method:'POST',body:JSON.stringify({email})});accMsg('Se esse e-mail tem conta, enviamos um link. Veja também o spam.','#7f7')}catch(e){accMsg(errTxt(e))}};
$('npws').onclick=async()=>{const pw=$('npwi').value;$('npwm').style.color='#f88';if(pw.length<6){$('npwm').textContent='A senha precisa ter 6 ou mais caracteres';return}
try{await sbf('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:pw})},await sbTok());await accLoad();$('npw').classList.remove('on');$('npwi').value=''}catch(e){$('npwm').textContent=errTxt(e)}};
async function hashAuth(){const h=location.hash.slice(1);if(!h||!/(access_token|error)=/.test(h))return 0;const q=new URLSearchParams(h);
try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
if(q.get('error')){$('acc').classList.add('on');accMsg(q.get('error_code')=='otp_expired'?'Link expirado. Peça outro em "Esqueci a senha".':'Não foi possível validar o link. Tente de novo.');return 'err'}
sesSet({access_token:q.get('access_token'),refresh_token:q.get('refresh_token'),expires_in:+q.get('expires_in')||3600});
try{const u=await sbf('/auth/v1/user',{method:'GET'},SES.at);SES.email=u.email;sesSave()}catch(e){}
if(q.get('type')=='recovery'){$('npw').classList.add('on');return 'rec'}return 0}
$('rkb').onclick=async()=>{if(!ACC.on){$('acc').classList.add('on');accMsg('Entre numa conta para ver o ranking','#fc6');return}
$('rk').classList.add('on');const t=$('rkt');t.innerHTML='';const row=(c,tag)=>{const tr=document.createElement('tr');c.forEach(v=>{const d=document.createElement(tag||'td');if(v&&v.h!==undefined)d.innerHTML=v.h;else d.textContent=v;tr.appendChild(d)});t.appendChild(tr);return tr};row(['Carregando...']);
try{const r=await rpc('get_ranking',{p_limit:20});t.innerHTML='';row(['#','Jogador','Vitórias','Partidas','Abates'],'th');
r.list.forEach((x,i)=>{const tr=row([i+1,{h:tagH(x.t)+esc(x.u)},x.w,x.m,x.k]);if(PRO.username&&x.u.toLowerCase()==PRO.username.toLowerCase())tr.className='me'});
if(!r.list.length)row(['','Ninguém no ranking ainda — jogue uma partida!']);
$('rkme').textContent=r.me.rank?'Sua posição: #'+r.me.rank+' · '+r.me.w+' vitórias · '+r.me.m+' partidas · '+r.me.k+' abates':(PRO.username?'Termine uma partida para entrar no ranking':'Escolha um nome de usuário para entrar no ranking')}
catch(e){t.innerHTML='';row([errTxt(e)])}};
$('rkx').onclick=()=>$('rk').classList.remove('on');
function tagsUI(){const l=$('tgl');l.innerHTML='';const own=PRO.tags||[];
Object.keys(TAGS).forEach(t=>{const d=document.createElement('div');d.className='tgrow';const has=own.includes(t);d.innerHTML='<div>'+tagH(t)+'<span class="tgd">'+TAGS[t].d+'</span></div>';const b=document.createElement('button');if(has){const on=PRO.tag_eq==t;b.textContent=on?'Em uso ✓':'Usar';b.disabled=on;b.onclick=()=>eqTag(t)}else{b.innerHTML=ico('lock')+' Bloqueada';b.disabled=true}d.appendChild(b);l.appendChild(d)});
const n=document.createElement('div');n.className='tgrow';const nb=document.createElement('button');nb.textContent=PRO.tag_eq?'Não mostrar nenhuma tag':'Nenhuma tag em uso';nb.disabled=!PRO.tag_eq;nb.onclick=()=>eqTag(null);n.appendChild(nb);l.appendChild(n)}
async function eqTag(t){try{setInv(await rpc('set_tag',{p_tag:t}));accUI();tagsUI()}catch(e){alert(errTxt(e))}}
$('tgb').onclick=()=>{tagsUI();$('tgs').classList.add('on')};$('tgx').onclick=()=>$('tgs').classList.remove('on');
$('ver').textContent='Strix FPS '+VER;
(async()=>{accUI();const ha=await hashAuth();if(ha=='rec'||ha=='err')return;if(SES){try{await accLoad()}catch(e){if(e.code!=='net'){SES=null;sesSave()}else $('accs').innerHTML=ico('user')+' Convidado (sem conexão)'}}
})();
/* conta: não pede ao abrir; oferece no fim da partida (1ª partida e depois a cada 5 se a pessoa disser 'agora não') */
function savePrompt(){const el=$('sav');el.style.display='none';if(ACC.on)return;let n=0,d=null;try{n=(+localStorage.getItem('arenafps_gm')||0)+1;localStorage.setItem('arenafps_gm',n);d=localStorage.getItem('arenafps_guest')}catch(e){}
if(d!=null&&n-(+d||0)<5)return;$('savt').textContent='Gostou? Crie uma conta grátis para guardar nível, moedas, baús e skins na nuvem, entrar no ranking e jogar em qualquer aparelho.';el.style.display=''}
$('savb').onclick=()=>{$('acc').classList.add('on')};$('savx').onclick=()=>{let n=0;try{n=+localStorage.getItem('arenafps_gm')||0;localStorage.setItem('arenafps_guest',n)}catch(e){}$('sav').style.display='none'};
