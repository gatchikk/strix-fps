/* Strix FPS — online: salas por código (PeerJS) */
/* ---------- online: salas por código (PeerJS, sem servidor próprio) ---------- */
const ONL={mode:'duel',mapv:1,mapa:0,myTm:1,rs:null,cm:{},pl:null,mi:0,rtag:'',vname:'',myTok:null,hk:'',on:0,room:0,role:'',me:'',code:'',peer:null,cs:[],rname:'',names:null,target:5,acc:0,ping:0,gl:0,iDied:0,rDied:0,pi:0},CH=[];
const onlSend=o=>{for(const c of ONL.cs)try{if(c.open)c.send(o)}catch(e){}},sendTo=(c,o)=>{if(c){try{if(c.open)c.send(o)}catch(e){}}else onlSend(o)},relay=(c,o)=>{for(const x of ONL.cs)if(x!==c)try{if(x.open)x.send(o)}catch(e){}};
const eid=e=>!e?'':e===P?ONL.me:(e.nid||''),ent=id=>!id?null:id==ONL.me?P:(Bots.find(b=>b.nid==id)||null),stat=t=>{$('os').textContent=t};
function renderChat(){const f=(d,l)=>{d.textContent='';l.forEach(c=>{const p=document.createElement('div');if(c.tg)p.innerHTML=tagH(c.tg);p.appendChild(document.createTextNode((c.sys?'':c.n+': ')+c.m));if(c.sys)p.style.opacity=.6;d.appendChild(p)});d.scrollTop=1e6},rec=()=>CH.filter(c=>performance.now()-c.t<9000).slice(-6);f($('lg'),CH);f($('cg'),rec());clearTimeout(renderChat.i);renderChat.i=setTimeout(()=>f($('cg'),rec()),9100)}
function addChat(n,m,sys,tg){CH.push({n,m,sys,tg,t:performance.now()});if(CH.length>60)CH.shift();renderChat()}
function sendChat(v){v=v.slice(0,120);addChat(S.nick,v,0,myTag());onlSend({t:'chat',n:S.nick,m:v})}
const allGl=()=>ONL.cs.length&&ONL.cs.every(c=>c.gl),plist=()=>[{n:S.nick,team:ONL.myTm},...ONL.cs.filter(c=>c.pn).map(c=>({n:c.pn,team:c.tm}))],tmCnt=(t,pl)=>(pl||plist()).filter(p=>p.team==t).length;
function lobbyUI(){const h=ONL.role=='host',tac=ONL.mode=='tac',l=h?[S.nick,...(ONL.cs.length&&ONL.rname?[ONL.rname]:[])]:(ONL.names||[]);$('lp').textContent='';$('lmd').disabled=!h;$('lmd').value=ONL.mode;$('ltw').style.display=tac?'none':'';$('ltt').style.display=$('lsw').style.display=tac?'':'none';if(tac){const pl=h?plist():(ONL.pl||[]),mi=h?0:ONL.mi;[1,2].forEach(t=>{const ps=pl.filter(p=>p.team==t),d=document.createElement('div');d.innerHTML='<b style="color:'+(t==1?'#ff6a4a':'#4aa3ff')+'">'+(t==1?'Atacantes':'Defensores')+'</b>: '+(ps.map(p=>(pl.indexOf(p)?ico('pad')+' ':ico('crown')+' ')+esc(p.n)+(pl.indexOf(p)==mi?' (você)':'')).join(', ')||'—')+(ps.length<5?' <span style="opacity:.6">+ '+(5-ps.length)+' bot(s)</span>':'');$('lp').appendChild(d)})}else l.forEach((n,i)=>{const d=document.createElement('div');d.innerHTML=(i?ico('pad')+' ':ico('crown')+' ')+tagH(i?(h?ONL.rtag:myTag()):(h?myTag():ONL.rtag))+esc(n)+(i?'':' (anfitrião)');$('lp').appendChild(d)});
$('lmp').disabled=!h;$('lmp').value=String(ONL.mapv);$('lt').disabled=!h;$('lt').value=String(ONL.target);$('lstart').style.display=h?'':'none';$('lstart').disabled=!(h&&allGl());
$('lwait').textContent=h?(ONL.cs.length?(allGl()?'Pronto para começar!':(tac?'Aguardando os jogadores voltarem à sala...':'Aguardando o jogador voltar à sala...')):'Aguardando alguém entrar com o código...'):'Aguardando o dono iniciar a partida...';$('llk').style.display=location.protocol.startsWith('http')?'':'none'}
function sendRoster(){const pl=plist(),g=ONL.cs.filter(c=>c.pn);for(const c of ONL.cs)try{if(c.open)c.send({t:'roster',names:[S.nick,ONL.rname],target:ONL.target,tk:ONL.myTok||'',mode:ONL.mode,mapv:ONL.mapv,pl,mi:g.indexOf(c)+1})}catch(e){}lobbyUI()}
function showOnl(){S.nick=esc($('nick').value||'Jogador');['menu','lob'].forEach(i=>$(i).classList.remove('on'));$('onl').classList.add('on');stat('')}
function showLobby(){['menu','onl','end'].forEach(i=>$(i).classList.remove('on'));$('lob').classList.add('on');ONL.room=1;$('lc').textContent=ONL.code;lobbyUI();renderChat()}
function startPing(){clearInterval(ONL.pi);ONL.pi=setInterval(()=>onlSend({t:'ping',ts:performance.now()}),2000)}
function leaveRoom(){try{ONL.cs.forEach(c=>c.close())}catch(e){}try{ONL.peer&&ONL.peer.destroy()}catch(e){}clearInterval(ONL.pi);Object.assign(ONL,{mode:'duel',myTm:1,rs:null,cm:{},pl:null,mi:0,on:0,room:0,role:'',me:'',cs:[],peer:null,rname:'',names:null,rtag:'',vname:'',myTok:null,hk:'',gl:0,iDied:0,rDied:0});CH.length=0;$('lob').classList.remove('on');$('onl').classList.remove('on')}
const gc=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[R()*32|0]).join('');
function mkRoom(){if(typeof Peer=='undefined'){stat('A biblioteca de rede (PeerJS) não carregou. Verifique a internet.');return}S.nick=esc($('nick').value||'Jogador');leaveRoom();ONL.role='host';ONL.me='h';ONL.myTm=R()<.5?1:2;stat('Criando sala...');const code=gc(),p=new Peer('arenafps-'+code);ONL.peer=p;
p.on('open',()=>{ONL.code=code;startPing();showLobby();getTok().then(t=>{ONL.myTok=t;if(ONL.cs.length)sendRoster()})});
p.on('error',e=>{if(e.type=='unavailable-id'){p.destroy();mkRoom()}else stat('Erro de rede: '+e.type)});
p.on('connection',c=>{if(ONL.cs.length>=(ONL.mode=='tac'?9:1)||ONL.on){c.on('open',()=>{try{c.send({t:'full'})}catch(e){}setTimeout(()=>c.close(),400)});return}
ONL.cs.push(c);c.on('data',m=>hostMsg(m,c));c.on('close',()=>{if(!ONL.cs.includes(c))return;ONL.cs=ONL.cs.filter(x=>x!==c);const n=c.pn;ONL.rname=(ONL.cs[0]&&ONL.cs[0].pn)||'';addChat('',(n||'O jogador')+' saiu da sala',1);if(ONL.on&&G&&!G.over){if(G.mode=='tac'){const b=Bots.find(x=>x.nid&&x.nid==c.pid);if(b){b.rem=0;b.conn=null;b.tg=null;b.wp=null}msg((n||'Um jogador')+' saiu · um bot assumiu o lugar',3000)}else{endGame('VITÓRIA!','Seu adversário saiu da partida');ONL.on=0}}sendRoster()})})}
function joinRoom(code){if(typeof Peer=='undefined'){stat('A biblioteca de rede (PeerJS) não carregou. Verifique a internet.');return}code=String(code||'').trim().toUpperCase();if(!/^[A-Z0-9]{5}$/.test(code)){stat('Código inválido (são 5 letras/números).');return}S.nick=esc($('nick').value||'Jogador');leaveRoom();ONL.role='guest';ONL.me='g';ONL.code=code;stat('Conectando...');
let done=0;const p=new Peer(),to=setTimeout(()=>{if(!done){stat('Não consegui conectar (tempo esgotado). Confira o código ou tente outra rede.');leaveRoom()}},15000);ONL.peer=p;
p.on('open',()=>{const c=p.connect('arenafps-'+code,{reliable:true,serialization:'json'});ONL.cs=[c];
c.on('open',async()=>{done=1;clearTimeout(to);const tk=await getTok();ONL.myTok=tk;c.send({t:'hello',n:S.nick,tk});startPing();showLobby()});c.on('data',guestMsg);
c.on('close',()=>{if(!ONL.room)return;if(ONL.on&&G&&!G.over){endGame('Partida encerrada','O dono saiu da sala');ONL.on=0;ONL.cs=[]}else{leaveRoom();showOnl();stat('O dono fechou a sala.')}});c.on('error',()=>{})});
p.on('error',e=>{clearTimeout(to);done=1;stat(e.type=='peer-unavailable'?'Sala não encontrada. Confira o código.':'Erro de rede: '+e.type);if(!ONL.room)leaveRoom()})}
function common(m,c){const tac=ONL.mode=='tac';switch(m.t){
case 'chat':addChat((!tac&&ONL.vname)||esc(m.n||'?').slice(0,14),String(m.m||'').slice(0,120),0,tac?'':ONL.rtag);return 1;
case 'ping':sendTo(c,{t:'pong',ts:m.ts});return 1;case 'pong':ONL.ping=Math.round(performance.now()-m.ts);return 1;
case 'st':{const r=m.id?ent(m.id):Bots[0];if(ONL.on&&r&&r.rem)stSet(r,m.x,m.y,m.z,m.yw,m.cr,m.w);return 1}
case 'sks':if(ONL.on&&m.l&&typeof m.l=='object')for(const k in m.l){const r=ent(k);if(r&&r!==P)r.sks=skinOk(m.l[k])}return 1;
case 'ss':if(ONL.on&&G){for(const s of m.e||[]){const r=ent(s[0]);if(r&&r.rem)stSet(r,s[1],s[2],s[3],s[4],s[5],s[6])}if(m.tm&&G.bomb){G.freeze=m.tm[0];G.t=m.tm[1];if(G.bomb.on)G.bomb.t=m.tm[2]}}return 1;
case 'ut':if(ONL.on&&G){const b=ent(m.id);if(b&&b!==P&&!(m.k=='x'&&b.team!=P.team))mkUt(m.k,new V3(...m.p),new V3(...m.v),b)}return 1;
case 'shot':if(ONL.on)onShot(m);return 1;
case 'sw':if(ONL.on&&G){const r=m.id?ent(m.id):Bots[0];if(r&&r!==P)r.mt=G.time||0}return 1}return 0}
function stSet(r,x,y,z,yw,cr,wv){r.tp=new V3(x,y,z);r.ty=yw;r.tcr=cr;if(wv!=null)r.wv=wv|0;if(!r.has){r.p.copy(r.tp);r.yaw=yw;r.has=1}}
function hostMsg(m,c){if(!m||typeof m!='object')return;if(c.pid&&ONL.mode=='tac'&&(m.t=='st'||m.t=='shot'||m.t=='ut'||m.t=='mel'||m.t=='sw'))m.id=c.pid;if(m.t=='mel'){if(ONL.on)onMel(m);return}if(m.t=='sks'){/* o convidado só fala das próprias skins */const id=ONL.mode=='tac'?c.pid:'g',s=m.l&&skinOk(m.l[id]);if(ONL.on&&id&&s){m={t:'sks',l:{[id]:s}};relay(c,m);common(m,c)}return}if(m.t=='chat'||(ONL.on&&ONL.mode=='tac'&&(m.t=='shot'||m.t=='ut'||m.t=='sw')))relay(c,m);if(common(m,c))return;const tac=ONL.mode=='tac';switch(m.t){case 'hello':c.pn=esc(m.n||'Jogador').slice(0,14);c.gl=1;c.tm=tmCnt(1)-(c.tm?1:0)<=tmCnt(2)?1:2;if(ONL.cs[0]===c){ONL.rname=c.pn;ONL.rtag='';ONL.vname='';verTok(m.tk,1)}addChat('',c.pn+' entrou na sala',1);sendRoster();break;case 'lobby':c.gl=1;lobbyUI();break;case 'ready':if(ONL.on&&!tac)hostRound(6);break;case 'armor':if(ONL.on){const e=tac?ent(c.pid):Bots[0];if(e)e.armor=100}break;case 'team':if(!ONL.on&&tac&&c.pn){const t=3-c.tm;if(tmCnt(t)<5){c.tm=t;sendRoster()}}break;case 'plant':if(ONL.on&&tac&&G&&G.bomb&&Array.isArray(m.p)){const e=ent(c.pid),p=new V3(+m.p[0]||0,+m.p[1]||0,+m.p[2]||0);if(e&&!e.dead&&e.team==1&&!G.bomb.on&&!(G.freeze>0)&&!(G.rdone>0)&&inSite(p)>=0&&e.p.distanceTo(p)<4)plantBomb(p,e)}break;case 'defuse':if(ONL.on&&tac&&G&&G.bomb&&G.bomb.on){const e=ent(c.pid);if(e&&!e.dead&&e.team==2&&e.p.distanceTo(G.bomb.p)<4)G.bomb.dz=1}break}}
function guestMsg(m){if(common(m))return;switch(m.t){
case 'roster':ONL.mode=m.mode||'duel';ONL.mapv=m.mapv|0;ONL.pl=m.pl||null;ONL.mi=m.mi|0;ONL.names=[ONL.vname||m.names[0],m.names[1]];ONL.target=m.target;ONL.rname=ONL.vname||m.names[0];lobbyUI();if(m.tk&&m.tk!==ONL.hk){ONL.hk=m.tk;ONL.rtag='';ONL.vname='';verTok(m.tk,0)}break;
case 'start':ONL.mode=m.mode||'duel';if(ONL.mode=='tac'){ONL.me=m.you;ONL.rs=m.rs;ONL.mapa=m.mapa|0}else{ONL.me='g';ONL.target=m.target;ONL.rname=ONL.vname||m.host}startMatch();onlSend({t:'ready'});break;
case 'tnew':if(ONL.on&&G)gNewRound(m);break;
case 'rend':if(ONL.on&&G&&!G.over){G.bomb.on=0;tacEnd(m.w,m.why||'')}break;
case 'bomb':if(ONL.on&&G&&G.bomb){if(m.k=='plant'&&!G.bomb.on)plantBomb(new V3(...m.p),ent(m.by));else if(m.k=='boom'&&G.bomb.on){SFX.boom('bomb');boomFX(G.bomb.p,26);G.bomb.on=0}}break;
case 'round':if(ONL.on)applyRound(m);break;
case 'ev':if(ONL.on&&m.k=='kill'){const e=ent(m.b);if(e&&!e.dead)kill(e,ent(m.a),!!m.hd)}break;
case 'hp':if(ONL.on){if(m.hp<P.hp){$('dm').style.opacity=.7;setTimeout(()=>$('dm').style.opacity=0,200);vib(30)}P.hp=m.hp;P.armor=m.ar}break;
case 'hit':hm(!!m.h);break;
case 'end':if(ONL.on)endGame(m.w==ONL.me?'VITÓRIA!':'DERROTA','Placar '+P.k+' x '+Bots[0].k);break;
case 'full':stat('A sala está cheia.');leaveRoom();showOnl();stat('A sala está cheia.');break}}
function startMatch(){ONL.on=1;ONL.acc=0;S.mode=ONL.mode=='tac'?'tac':'duel';$('lob').classList.remove('on');start();if(S.mode=='duel'&&Bots[0])Bots[0].tag=ONL.rtag||'';sendSks()}
/* skins equipadas, uma vez por partida: cada um manda as suas e o anfitrião manda também as dos bots */
function sendSks(){const l={[ONL.me]:skinOk(INV.eq)};if(ONL.role=='host')for(const b of Bots)if(!b.rem)l[b.nid]=b.sks;else b.sks=null;else for(const b of Bots)b.sks=null;onlSend({t:'sks',l})}
/* tático online: anfitrião simula bots, rodadas, dano e bomba; convidados mandam posição/tiros e só desenham o resto */
function tacRoster(){ONL.cm={};const rs=[{id:'h',n:S.nick,team:ONL.myTm}];let k=1,j=0;for(const c of ONL.cs){if(!c.pn)continue;c.pid='p'+k++;ONL.cm[c.pid]=c;rs.push({id:c.pid,n:c.pn,team:c.tm})}for(const t of [1,2])for(let i=tmCnt(t,rs);i<5;i++){rs.push({id:'b'+j,n:NM[j%NM.length],team:t});j++}ONL.rs=rs}
function tacOnlSetup(){const h=ONL.role=='host';P.nid=ONL.me;for(const r of ONL.rs||[]){if(r.id==ONL.me){P.team=r.team;continue}mkBot(r.n,r.team,0,r.team==1?36:-36,1);const b=Bots[Bots.length-1];b.nid=r.id;if(!h||r.id[0]!='b'){b.rem=1;b.conn=h?ONL.cm[r.id]:null}}if(h)newRound();else{G.bomb={on:0,t:0,bt:0};G.freeze=7;G.t=100;G.rdone=0;msg('Conectando partida...',2500)}}
function tacNet(dt){ONL.acc+=dt;if(ONL.acc<.05)return;ONL.acc=0;const bo=G.bomb,f=v=>Math.round(v*100)/100;if(ONL.role=='host')onlSend({t:'ss',e:[P,...Bots].filter(e=>!e.dead).map(e=>[eid(e),f(e.p.x),f(e.p.y),f(e.p.z),f(e===P?yaw:e.rem?e.yaw:e.yaw-Math.PI),e.cr?1:0,e===P?P.cur:e.rem?(e.wv|0):e.w]),tm:[G.freeze,G.t,bo&&bo.on?bo.t:0]});else onlSend({t:'st',x:P.p.x,y:P.p.y,z:P.p.z,yw:yaw,cr:P.cr,w:P.cur})}
function tacGTick(dt){tacNet(dt);if(G.freeze>0){G.freeze-=dt;if(G.freeze<0)G.freeze=0;return}if(G.rdone>0){G.rdone-=dt;return}const bo=G.bomb;if(bo.on){bo.t-=dt;bo.bt-=dt;if(bo.bt<=0){bo.bt=Math.max(.12,bo.t/35);tn(1300,.05,'square',.15);bo.l.visible=!bo.l.visible}}else G.t-=dt}
function gNewRound(m){resetTouch();if(G.bomb&&G.bomb.m)sc.remove(G.bomb.m);G.bomb={on:0,t:0,bt:0};G.plp=G.dfp=0;$('pb').textContent='';G.round=m.r;for(const s of m.sp||[]){const e=ent(s[0]);if(!e)continue;if(e===P){if(P.dead){P.o=baseO();P.cur=1;P.am[1]={m:12,r:48};P.up=[]}P.p.set(s[1],0,s[2]);P.vy=0;P.hp=100;P.dead=0;yaw=s[3];pitch=0;W.forEach((w,i)=>{if(P.o[i]&&w.mag&&!w.util)P.am[i]={m:mg(i),r:w.res}})}else{e.p.set(s[1],0,s[2]);e.tp=e.p.clone();e.ty=e.yaw=s[3];e.has=1;e.hp=100;e.dead=0;e.mesh.visible=true;e.mesh.position.copy(e.p);e.mesh.rotation.y=e.yaw+Math.PI}}G.freeze=7;G.t=100;G.rdone=0;msg(roundMsg(),4500);openBuy()}
async function getTok(){if(!ACC.on||!ONL.code)return '';try{const r=await rpc('room_token',{p_room:ONL.code});return (r&&r.tk)||''}catch(e){return ''}}
async function verTok(tk,host){if(!tk||!ACC.on||!ONL.code)return;try{const r=await rpc('check_room_token',{p_room:ONL.code,p_token:tk});if(r&&r.u){ONL.vname=esc(r.u).slice(0,14);ONL.rname=ONL.vname;ONL.rtag=r.tag||'';if(!host&&ONL.names)ONL.names[0]=ONL.vname;if(ONL.on&&Bots[0]){Bots[0].tag=ONL.rtag;Bots[0].name=ONL.vname}if(host)sendRoster();lobbyUI();renderChat()}}catch(e){}}
function backToLobby(){ONL.on=0;G=null;$('hud').style.display='none';['end','pause','buy','score'].forEach(i=>$(i).classList.remove('on'));demo();showLobby();if(ONL.role=='guest')onlSend({t:'lobby'});else lobbyUI()}
function hostRound(fz){let a=rp(),b=rp();for(let i=0;i<30&&Math.hypot(a.x-b.x,a.z-b.z)<22;i++){a=rp();b=rp()}const dx=b.x-a.x,dz=b.z-a.z,m={t:'round',fz,h:[a.x,a.z,Math.atan2(-dx,-dz)],g:[b.x,b.z,Math.atan2(dx,dz)]};onlSend(m);applyRound(m)}
function applyRound(m){const r=Bots[0],mi=m[ONL.me],th=m[ONL.me=='h'?'g':'h'];
if(ONL.iDied){P.o=baseO();P.cur=1;P.am[1]={m:12,r:48};P.armor=0;P.up=[]}if(ONL.rDied)r.armor=0;ONL.iDied=ONL.rDied=0;
P.p.set(mi[0],0,mi[1]);P.vy=0;P.hp=100;P.dead=0;yaw=mi[2];pitch=0;W.forEach((w,i)=>{if(P.o[i]&&w.mag&&!w.util)P.am[i]={m:mg(i),r:w.res}});
r.p.set(th[0],0,th[1]);r.tp=r.p.clone();r.ty=r.yaw=th[2];r.tcr=0;r.has=1;r.hp=100;r.dead=0;r.mesh.visible=true;
G.freeze=m.fz;G.rs=null;resetTouch();msg('Fase de compra',2000);openBuy()}
function onlTick(dt){if(G.freeze>0){G.freeze-=dt;if(G.freeze<0)G.freeze=0}
ONL.acc+=dt;if(ONL.acc>=.05){ONL.acc=0;onlSend({t:'st',x:P.p.x,y:P.p.y,z:P.p.z,yw:yaw,cr:P.cr,w:P.cur})}
if(ONL.role=='host'&&!G.over){const r=Bots[0];if(P.dead||r.dead){G.rs=(G.rs==null?1.8:G.rs)-dt;if(G.rs<=0){G.rs=null;hostRound(5)}}}}
function remTick(b,dt){if(!b||!b.tp||b.dead)return;const k=Math.min(1,dt*14);b.p.x+=(b.tp.x-b.p.x)*k;b.p.y+=(b.tp.y-b.p.y)*k;b.p.z+=(b.tp.z-b.p.z)*k;let d=b.ty-b.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));b.yaw+=d*k;b.cr=b.tcr;b.mesh.position.copy(b.p);b.mesh.rotation.y=b.yaw+Math.PI;}
function onMel(m){const r=m.id?ent(m.id):Bots[0],t=ent(m.tg),w=W.find(x=>x.melee),n=performance.now();if(!r||!t||r===t||r===P||r.dead||t.dead||!w||n-(r.mlt||0)<w.rate*800||r.p.distanceTo(t.p)>3.6)return;r.mlt=n;dmg(t,w.dmg,r,0)}
function onlShot(o,mz,dl,w,r){onlSend({t:'shot',id:ONL.me,o:[o.x,o.y,o.z],m:[mz.x,mz.y,mz.z],d:dl,w,r})}
function onShot(m){const r=m.id?ent(m.id):Bots[0];if(!r||r===P)return;const w=W[m.w]||W[1],o=new V3(...m.o),mz=new V3(...m.m);for(const d of (m.d||[]).slice(0,10))bullet(o,new V3(...d).normalize(),ONL.role=='host'?w.dmg:0,r,mz,Math.min(2,m.r|0));const dp=r.p.distanceTo(P.p);if(dp<60)SFX.shot(w,.5*(1-dp/60))}
$('onb').onclick=showOnl;$('ob2').onclick=()=>{$('onl').classList.remove('on');$('menu').classList.add('on')};$('oc1').onclick=mkRoom;$('oc2').onclick=()=>joinRoom($('oc').value);
const cpy=t=>{try{navigator.clipboard.writeText(t).then(()=>addChat('','Copiado!',1)).catch(()=>prompt('Copie:',t))}catch(e){prompt('Copie:',t)}};
$('lcp').onclick=()=>cpy(ONL.code);$('llk').onclick=()=>cpy(location.origin+location.pathname+'?sala='+ONL.code);
$('ls').onclick=()=>{const v=$('li').value.trim();if(v){sendChat(v);$('li').value=''}};
$('lmp').onchange=()=>{ONL.mapv=+$('lmp').value;sendRoster()};
$('lt').onchange=()=>{ONL.target=+$('lt').value;sendRoster()};
$('lmd').onchange=()=>{if(ONL.role!='host')return;const v=$('lmd').value;if(v=='duel'&&ONL.cs.length>1){addChat('','Duelo é só 1v1: há jogadores demais na sala',1);$('lmd').value=ONL.mode;return}ONL.mode=v;sendRoster()};
$('lsw').onclick=()=>{if(ONL.role=='host'){const t=3-ONL.myTm;if(tmCnt(t)<5){ONL.myTm=t;sendRoster()}}else onlSend({t:'team'})};
$('lstart').onclick=()=>{if(!allGl())return;ONL.cs.forEach(c=>c.gl=0);if(ONL.mode=='tac'){ONL.me='h';ONL.mapa=mapaDe(ONL.mapv);tacRoster();for(const c of ONL.cs)try{if(c.open)c.send({t:'start',mode:'tac',mapa:ONL.mapa,rs:ONL.rs,you:c.pid,host:S.nick})}catch(e){}startMatch();return}ONL.target=+$('lt').value;onlSend({t:'start',mode:'duel',target:ONL.target,host:S.nick});startMatch()};
$('lq').onclick=()=>{leaveRoom();$('menu').classList.add('on')};
