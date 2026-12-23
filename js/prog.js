/* Strix FPS — XP, nível e missões diárias */
/* XP: participar 50 · abate 20 · abate na cabeça +10 · vitória 100 · top 5 no BR 60 · top 10 no BR 30 */
const XPR={play:50,kill:20,head:10,win:100,top5:60,top10:30},MREW={xp:150,coins:150};
const xpNeed=l=>400+l*100; /* XP para passar do nível l para l+1 */
const MPOOL=[
{id:'k',n:'Faça {n} abates',v:[10,15,20]},
{id:'hk',n:'Faça {n} abates na cabeça',v:[3,5]},
{id:'win',n:'Vença {n} partida(s)',v:[1,2]},
{id:'dm',n:'Cause {n} de dano',v:[1500,2500]},
{id:'far',n:'Faça {n} abate(s) a mais de 35 m',v:[1,2]},
{id:'top5',n:'Fique no top 5 do Battle Royale {n} vez(es)',v:[1]},
{id:'m_tac',n:'Jogue {n} partida(s) de Tático 5v5',v:[1,2]},
{id:'m_br',n:'Jogue {n} partida(s) de Battle Royale',v:[1,2]},
{id:'m_duel',n:'Jogue {n} partida(s) de Duelo',v:[2,3]},
{id:'c_ar',n:'Faça {n} abates com fuzil',v:[5,8]},
{id:'c_smg',n:'Faça {n} abates com submetralhadora',v:[5,8]},
{id:'c_pistol',n:'Faça {n} abates com pistola',v:[3,5]},
{id:'c_sniper',n:'Faça {n} abates com sniper',v:[2,4]},
{id:'c_shotgun',n:'Faça {n} abates com escopeta',v:[3,5]}];
let XPS=null;
const pgKey=()=>'strix_prog'+(ACC.on&&ACC.email?'_'+ACC.email.toLowerCase():'');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function pgLoad(){let j=null;try{j=JSON.parse(localStorage.getItem(pgKey()))}catch(e){}XPS=Object.assign({xp:0,lvl:1,day:'',ms:[],streak:0,last:''},j||{});pgDay();return XPS}
function pgSave(){try{localStorage.setItem(pgKey(),JSON.stringify(XPS))}catch(e){}}
function pgDay(){const t=today();if(XPS.day==t&&XPS.ms.length)return;XPS.day=t;const pool=MPOOL.slice(),ms=[];
while(ms.length<3&&pool.length){const m=pool.splice(R()*pool.length|0,1)[0];if(ms.some(x=>x.id[0]=='c'&&m.id[0]=='c')||ms.some(x=>x.id[0]=='m'&&m.id[0]=='m'))continue;ms.push({id:m.id,n:m.v[R()*m.v.length|0],p:0,done:0})}XPS.ms=ms;pgSave()}
const mText=m=>{const d=MPOOL.find(x=>x.id==m.id);return d?d.n.replace('{n}',m.n):m.id};
/* soma XP e devolve quantos níveis subiu */
function addXP(n){XPS.xp+=n;let up=0;while(XPS.xp>=xpNeed(XPS.lvl)){XPS.xp-=xpNeed(XPS.lvl);XPS.lvl++;up++}return up}
/* recompensa de nível e de missão: sem conta vai pro inventário do aparelho */
function pgReward(chests,coins){if(ACC.on)return;INV.chests+=chests;INV.coins+=coins;save()}
/* chamada no fim de cada partida (offline e online) */
/* com conta e com o SQL aplicado: o servidor calcula e dá as recompensas */
function pgSrv(won,place){const s=G.st||{},kw=s.kw||{},c={};for(const i in kw)if(W[i]&&W[i].cat)c[W[i].cat]=(c[W[i].cat]||0)+kw[i];
const box=$('exp');box.style.display='';$('exg').textContent='Calculando XP...';$('exd').textContent='';$('exu').textContent='';
rpc('report_progress',{p_mode:G.mode,p_won:!!won,p_place:place|0,p_stats:{k:P.k|0,hk:s.hk|0,dm:Math.round(s.dm||0),nf:s.nf|0,c}}).then(async j=>{
XPS=Object.assign(j.prog,{srv:ACC.email,key:pgKey()});pgSave();
if(j.why=='cooldown'){$('exg').textContent='Sem XP: espere 1 minuto entre partidas';$('exd').textContent='';return}
pgEnd({gain:j.gain,up:j.up,fin:j.fin,r:j.r.map(x=>[/^Missão:/.test(x[0])?'Missão: '+mText({id:x[0].slice(7),n:(XPS.ms.find(q=>q.id==x[0].slice(7))||{}).n}):x[0],x[1]])});
try{setInv(await rpc('get_profile'));accUI()}catch(e){}}).catch(e=>{$('exg').textContent='Não foi possível enviar o XP';console.warn(e)})}
function pgMatch(won,place){if(!XPS)pgLoad();if(ACC.on&&XPS.srv==ACC.email){pgSrv(won,place);return 'srv'}pgDay();const s=G.st||{},kw=s.kw||{},kills=P.k|0,m=G.mode,tot=Bots.length+1;
const r=[['Partida',XPR.play]];if(kills)r.push(['Abates ×'+kills,kills*XPR.kill]);if(s.hk)r.push(['Na cabeça ×'+s.hk,s.hk*XPR.head]);if(won)r.push(['Vitória',XPR.win]);
const top5=m=='br'&&place&&place<=5;if(m=='br'&&place&&!won){if(top5)r.push(['Top 5',XPR.top5]);else if(place<=10)r.push(['Top 10',XPR.top10])}
const kc=c=>{let n=0;for(const i in kw)if(W[i]&&W[i].cat==c)n+=kw[i];return n};
const inc={k:kills,hk:s.hk|0,win:won?1:0,dm:Math.round(s.dm||0),far:s.nf|0,top5:top5||(m=='br'&&won)?1:0,m_tac:m=='tac'?1:0,m_br:m=='br'?1:0,m_duel:m=='duel'?1:0,
c_ar:kc('ar'),c_smg:kc('smg'),c_pistol:kc('pistol'),c_sniper:kc('sniper'),c_shotgun:kc('shotgun')};
const fin=[];for(const q of XPS.ms){if(q.done)continue;q.p=Math.min(q.n,q.p+(inc[q.id]||0));if(q.p>=q.n){q.done=1;fin.push(mText(q));r.push(['Missão: '+mText(q),MREW.xp]);pgReward(0,MREW.coins)}}
const gain=r.reduce((a,x)=>a+x[1],0),l0=XPS.lvl,up=addXP(gain);if(up)pgReward(up,0);
if(XPS.last!=XPS.day){const y=new Date();y.setDate(y.getDate()-1);const ys=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');XPS.streak=XPS.last==ys?XPS.streak+1:1;XPS.last=XPS.day}
pgSave();return{gain,r,up,l0,fin}}
/* ---------- telas ---------- */
function pgBar(el,lvl,xp){el.querySelector('.lv').textContent=lvl;el.querySelector('.xpf').style.width=Math.min(100,xp/xpNeed(lvl)*100)+'%';el.querySelector('.xpt').textContent=xp+' / '+xpNeed(lvl)+' XP'}
function pgUI(){if(!XPS||XPS.key!==pgKey()){pgLoad();XPS.key=pgKey();if(ACC.on){const em=ACC.email;rpc('get_progress').then(p=>{if(!ACC.on||ACC.email!=em)return;XPS=Object.assign(p,{srv:em,key:pgKey()});pgSave();pgRender()}).catch(e=>console.warn('get_progress',e))}}
if(!XPS.srv)pgDay();pgRender()}
function pgRender(){pgBar($('pgl'),XPS.lvl,XPS.xp);
$('pgs').innerHTML=XPS.streak>1?ico('fire')+' '+XPS.streak+' dias seguidos':'';
const l=$('pgm');l.innerHTML='';for(const q of XPS.ms){const d=document.createElement('div');d.className='msn'+(q.done?' ok':'');const t=document.createElement('span');t.textContent=(q.done?'✓ ':'')+mText(q);
const b=document.createElement('i');b.style.setProperty('--p',(q.p/q.n*100)+'%');const c=document.createElement('small');c.textContent=q.p+'/'+q.n;d.append(t,c,b);l.append(d)}
const rw=!ACC.on||XPS.srv;$('pgr').textContent=(XPS.ms.every(q=>q.done)?'Todas feitas! ':'')+'Cada missão: +'+MREW.xp+' XP'+(rw?' e +'+MREW.coins+' moedas':'')+(rw?' · cada nível: +1 baú':'')+' · novas missões à meia-noite'}
function pgEnd(res){const e=$('exp');if(res=='srv')return;if(!res){e.style.display='none';return}e.style.display='';const b=$('exb');
$('exg').textContent='+'+res.gain+' XP';$('exd').textContent=res.r.map(x=>x[0]+' +'+x[1]).join(' · ');
$('exu').textContent=res.up?'Subiu para o nível '+XPS.lvl+'!'+(!ACC.on||XPS.srv?' +'+res.up+' baú(s)':''):'';
/* barra anima do valor antigo pro novo */
const x1=XPS.xp,l1=XPS.lvl;let x0=x1-res.gain,l=l1;while(x0<0&&l>1){l--;x0+=xpNeed(l)}if(x0<0)x0=0;
pgBar(b,l,Math.max(0,Math.round(x0)));setTimeout(()=>{pgBar(b,l1,x1)},60)}
pgUI();
