/* Strix FPS — online: salas por código (PeerJS) */
/* ---------- online: salas por código (PeerJS, sem servidor próprio) ---------- */
const ONL={rtag:'',vname:'',myTok:null,hk:'',on:0,room:0,role:'',me:'',code:'',peer:null,cs:[],rname:'',names:null,target:5,acc:0,ping:0,gl:0,iDied:0,rDied:0,pi:0},CH=[];
const onlSend=o=>{for(const c of ONL.cs)try{if(c.open)c.send(o)}catch(e){}};
const eid=e=>e===P?ONL.me:(ONL.me=='h'?'g':'h'),ent=id=>id==ONL.me?P:Bots[0],stat=t=>{$('os').textContent=t};
function renderChat(){const f=(d,l)=>{d.textContent='';l.forEach(c=>{const p=document.createElement('div');if(c.tg)p.innerHTML=tagH(c.tg);p.appendChild(document.createTextNode((c.sys?'':c.n+': ')+c.m));if(c.sys)p.style.opacity=.6;d.appendChild(p)});d.scrollTop=1e6},rec=()=>CH.filter(c=>performance.now()-c.t<9000).slice(-6);f($('lg'),CH);f($('cg'),rec());clearTimeout(renderChat.i);renderChat.i=setTimeout(()=>f($('cg'),rec()),9100)}
function addChat(n,m,sys,tg){CH.push({n,m,sys,tg,t:performance.now()});if(CH.length>60)CH.shift();renderChat()}
function sendChat(v){v=v.slice(0,120);addChat(S.nick,v,0,myTag());onlSend({t:'chat',n:S.nick,m:v})}
function lobbyUI(){const h=ONL.role=='host',l=h?[S.nick,...(ONL.cs.length&&ONL.rname?[ONL.rname]:[])]:(ONL.names||[]);$('lp').textContent='';l.forEach((n,i)=>{const d=document.createElement('div');d.innerHTML=(i?'🎮 ':'👑 ')+tagH(i?(h?ONL.rtag:myTag()):(h?myTag():ONL.rtag))+esc(n)+(i?'':' (anfitrião)');$('lp').appendChild(d)});
$('lt').disabled=!h;$('lt').value=String(ONL.target);$('lstart').style.display=h?'':'none';$('lstart').disabled=!(h&&ONL.cs.length&&ONL.gl);
$('lwait').textContent=h?(ONL.cs.length?(ONL.gl?'Pronto para começar!':'Aguardando o jogador voltar à sala...'):'Aguardando alguém entrar com o código...'):'Aguardando o dono iniciar a partida...';$('llk').style.display=location.protocol.startsWith('http')?'':'none'}
function sendRoster(){onlSend({t:'roster',names:[S.nick,ONL.rname],target:ONL.target,tk:ONL.myTok||''});lobbyUI()}
function showOnl(){S.nick=esc($('nick').value||'Jogador');['menu','lob'].forEach(i=>$(i).classList.remove('on'));$('onl').classList.add('on');stat('')}
function showLobby(){['menu','onl','end'].forEach(i=>$(i).classList.remove('on'));$('lob').classList.add('on');ONL.room=1;$('lc').textContent=ONL.code;lobbyUI();renderChat()}
function startPing(){clearInterval(ONL.pi);ONL.pi=setInterval(()=>onlSend({t:'ping',ts:performance.now()}),2000)}
function leaveRoom(){try{ONL.cs.forEach(c=>c.close())}catch(e){}try{ONL.peer&&ONL.peer.destroy()}catch(e){}clearInterval(ONL.pi);Object.assign(ONL,{on:0,room:0,role:'',me:'',cs:[],peer:null,rname:'',names:null,rtag:'',vname:'',myTok:null,hk:'',gl:0,iDied:0,rDied:0});CH.length=0;$('lob').classList.remove('on');$('onl').classList.remove('on')}
const gc=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[R()*32|0]).join('');
function mkRoom(){if(typeof Peer=='undefined'){stat('A biblioteca de rede (PeerJS) não carregou. Verifique a internet.');return}S.nick=esc($('nick').value||'Jogador');leaveRoom();ONL.role='host';ONL.me='h';stat('Criando sala...');const code=gc(),p=new Peer('arenafps-'+code);ONL.peer=p;
p.on('open',()=>{ONL.code=code;startPing();showLobby();getTok().then(t=>{ONL.myTok=t;if(ONL.cs.length)sendRoster()})});
p.on('error',e=>{if(e.type=='unavailable-id'){p.destroy();mkRoom()}else stat('Erro de rede: '+e.type)});
p.on('connection',c=>{if(ONL.cs.length>=1||ONL.on){c.on('open',()=>{try{c.send({t:'full'})}catch(e){}setTimeout(()=>c.close(),400)});return}
ONL.cs.push(c);c.on('data',m=>hostMsg(m));c.on('close',()=>{if(!ONL.cs.includes(c))return;ONL.cs=ONL.cs.filter(x=>x!==c);const n=ONL.rname;ONL.rname='';ONL.gl=0;addChat('',(n||'O jogador')+' saiu da sala',1);if(ONL.on&&G&&!G.over){endGame('VITÓRIA!','Seu adversário saiu da partida');ONL.on=0}sendRoster()})})}
function joinRoom(code){if(typeof Peer=='undefined'){stat('A biblioteca de rede (PeerJS) não carregou. Verifique a internet.');return}code=String(code||'').trim().toUpperCase();if(!/^[A-Z0-9]{5}$/.test(code)){stat('Código inválido (são 5 letras/números).');return}S.nick=esc($('nick').value||'Jogador');leaveRoom();ONL.role='guest';ONL.me='g';ONL.code=code;stat('Conectando...');
let done=0;const p=new Peer(),to=setTimeout(()=>{if(!done){stat('Não consegui conectar (tempo esgotado). Confira o código ou tente outra rede.');leaveRoom()}},15000);ONL.peer=p;
p.on('open',()=>{const c=p.connect('arenafps-'+code,{reliable:true,serialization:'json'});ONL.cs=[c];
c.on('open',async()=>{done=1;clearTimeout(to);const tk=await getTok();ONL.myTok=tk;c.send({t:'hello',n:S.nick,tk});startPing();showLobby()});c.on('data',guestMsg);
c.on('close',()=>{if(!ONL.room)return;if(ONL.on&&G&&!G.over){endGame('Partida encerrada','O dono saiu da sala');ONL.on=0;ONL.cs=[]}else{leaveRoom();showOnl();stat('O dono fechou a sala.')}});c.on('error',()=>{})});
p.on('error',e=>{clearTimeout(to);done=1;stat(e.type=='peer-unavailable'?'Sala não encontrada. Confira o código.':'Erro de rede: '+e.type);if(!ONL.room)leaveRoom()})}
function common(m){switch(m.t){
case 'chat':addChat(ONL.vname||esc(m.n||'?').slice(0,14),String(m.m||'').slice(0,120),0,ONL.rtag);return 1;
case 'ping':onlSend({t:'pong',ts:m.ts});return 1;case 'pong':ONL.ping=Math.round(performance.now()-m.ts);return 1;
case 'st':{const r=Bots[0];if(ONL.on&&r){r.tp=new V3(m.x,m.y,m.z);r.ty=m.yw;r.tcr=m.cr;if(!r.has){r.p.copy(r.tp);r.yaw=m.yw;r.has=1}}return 1}
case 'shot':if(ONL.on)onShot(m);return 1}return 0}
function hostMsg(m){if(common(m))return;switch(m.t){case 'hello':ONL.rname=esc(m.n||'Jogador').slice(0,14);ONL.rtag='';ONL.vname='';ONL.gl=1;addChat('',ONL.rname+' entrou na sala',1);sendRoster();verTok(m.tk,1);break;case 'lobby':ONL.gl=1;lobbyUI();break;case 'ready':if(ONL.on)hostRound(6);break;case 'armor':if(ONL.on)Bots[0].armor=100;break}}
function guestMsg(m){if(common(m))return;switch(m.t){
case 'roster':ONL.names=[ONL.vname||m.names[0],m.names[1]];ONL.target=m.target;ONL.rname=ONL.vname||m.names[0];lobbyUI();if(m.tk&&m.tk!==ONL.hk){ONL.hk=m.tk;ONL.rtag='';ONL.vname='';verTok(m.tk,0)}break;
case 'start':ONL.target=m.target;ONL.rname=ONL.vname||m.host;startMatch();onlSend({t:'ready'});break;
case 'round':if(ONL.on)applyRound(m);break;
case 'ev':if(ONL.on&&m.k=='kill')kill(ent(m.b),ent(m.a),!!m.hd);break;
case 'hp':if(ONL.on){if(m.hp<P.hp){$('dm').style.opacity=.7;setTimeout(()=>$('dm').style.opacity=0,200);vib(30)}P.hp=m.hp;P.armor=m.ar}break;
case 'hit':hm(!!m.h);break;
case 'end':if(ONL.on)endGame(m.w==ONL.me?'VITÓRIA!':'DERROTA','Placar '+P.k+' x '+Bots[0].k);break;
case 'full':stat('A sala está cheia.');leaveRoom();showOnl();stat('A sala está cheia.');break}}
function startMatch(){ONL.on=1;ONL.acc=0;S.mode='duel';$('lob').classList.remove('on');start();if(Bots[0])Bots[0].tag=ONL.rtag||''}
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
function remTick(b,dt){if(!b||!b.tp||b.dead)return;const k=Math.min(1,dt*14);b.p.x+=(b.tp.x-b.p.x)*k;b.p.y+=(b.tp.y-b.p.y)*k;b.p.z+=(b.tp.z-b.p.z)*k;let d=b.ty-b.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));b.yaw+=d*k;b.cr=b.tcr;b.mesh.position.copy(b.p);b.mesh.rotation.y=b.yaw+Math.PI;b.mesh.scale.y=b.cr?.8:1}
function onlShot(o,mz,dl,w,r){onlSend({t:'shot',o:[o.x,o.y,o.z],m:[mz.x,mz.y,mz.z],d:dl,w,r})}
function onShot(m){const r=Bots[0],w=W[m.w]||W[1],o=new V3(...m.o),mz=new V3(...m.m);for(const d of (m.d||[]).slice(0,10))bullet(o,new V3(...d).normalize(),ONL.role=='host'?w.dmg:0,r,mz,Math.min(2,m.r|0));const dp=r.p.distanceTo(P.p);if(dp<60)SFX.shot(w,.5*(1-dp/60))}
$('onb').onclick=showOnl;$('ob2').onclick=()=>{$('onl').classList.remove('on');$('menu').classList.add('on')};$('oc1').onclick=mkRoom;$('oc2').onclick=()=>joinRoom($('oc').value);
const cpy=t=>{try{navigator.clipboard.writeText(t).then(()=>addChat('','Copiado!',1)).catch(()=>prompt('Copie:',t))}catch(e){prompt('Copie:',t)}};
$('lcp').onclick=()=>cpy(ONL.code);$('llk').onclick=()=>cpy(location.origin+location.pathname+'?sala='+ONL.code);
$('ls').onclick=()=>{const v=$('li').value.trim();if(v){sendChat(v);$('li').value=''}};
$('lt').onchange=()=>{ONL.target=+$('lt').value;sendRoster()};
$('lstart').onclick=()=>{if(!(ONL.cs.length&&ONL.gl))return;ONL.target=+$('lt').value;ONL.gl=0;onlSend({t:'start',target:ONL.target,host:S.nick});startMatch()};
$('lq').onclick=()=>{leaveRoom();$('menu').classList.add('on')};
