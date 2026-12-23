/* Strix FPS — modos, perigos e segunda chance (Mega BR) */
/* ---------- modos ---------- */
function respawnAll(){for(const e of [P,...Bots]){const p=rp();e.p.copy(p);e.hp=100;e.dead=0;if(e.mesh){e.mesh.visible=true;e.mesh.position.copy(p)}}}
const roundMsg=()=>'Rodada '+G.round+' · você é '+(P.team==1?'ATACANTE: plante a bomba':'DEFENSOR: impeça ou desarme a bomba');
function newRound(){resetTouch();if(G.bomb&&G.bomb.m)sc.remove(G.bomb.m);G.bomb={on:0,t:0,bt:0};G.plp=0;$('pb').textContent='';G.round++;G.sa=R()<.5?0:1;/* a maior parte do ataque vai pela mesma rota; d0 sorteia quem guarda qual site */const d0=R()*2|0,r0=R()*3|0;Bots.forEach((b,i)=>{b.ds=(i+d0)%2;b.rota=b.team==1&&R()<.7?r0:R()*3|0});let i1=0,i2=0;for(const e of [P,...Bots]){const t=e.team,i=t==1?i1++:i2++;e.p.set(-12+i*6,0,t==1?36:-36);e.vy=0;
if(e.isP){if(e.dead){P.o=baseO();P.cur=1;P.am[1]={m:12,r:48};P.up=[]}P.hp=100;P.dead=0;yaw=t==2?Math.PI:0;pitch=0;W.forEach((w,i)=>{if(P.o[i]&&w.mag&&!w.util)P.am[i]={m:mg(i),r:w.res}})}
else{e.armor=0;e.hp=100;e.w=G.round<2?1:BW[R()*BW.length|0];e.ammo=W[e.w].mag;e.rl=0;e.tg=null;e.wp=null;e.mesh.visible=true;e.mesh.position.copy(e.p);e.yaw=t==1?Math.PI:0;e.mesh.rotation.y=e.yaw}
e.dead=0;}
if(ONL.on){Bots.forEach(b=>{if(b.rem){b.tp=b.p.clone();b.ty=b.yaw=b.team==2?Math.PI:0;b.has=1}});onlSend({t:'tnew',r:G.round,sp:[P,...Bots].map(e=>[eid(e),e.p.x,e.p.z,e.team==2?Math.PI:0])})}
G.freeze=7;G.t=100;G.rdone=0;G.fb=0;msg(roundMsg(),4500);openBuy()}
function tacTick(dt){if(ONL.on){if(ONL.role=='guest'){tacGTick(dt);return}tacNet(dt)}if(G.freeze>0){G.freeze-=dt;if(G.freeze<0)G.freeze=0;return}
if(G.rdone>0){G.rdone-=dt;if(G.rdone<=0&&!G.over)newRound();return}
const bo=G.bomb,al=t=>[P,...Bots].filter(e=>e.team==t&&!e.dead).length;let w=0,why='';
if(bo.on){bo.t-=dt;bo.bt-=dt;if(bo.bt<=0){bo.bt=Math.max(.12,bo.t/35);tn(1300,.05,'square',.15);bo.l.visible=!bo.l.visible}
if(bo.t<=0){if(ONL.on)onlSend({t:'bomb',k:'boom'});SFX.boom('bomb');boomFX(bo.p,26);const e=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xff7a22,transparent:true,opacity:.8}));e.position.copy(bo.p);sc.add(e);FX.push({m:e,t:.9});
for(const x of [P,...Bots])if(!x.dead&&Math.hypot(x.p.x-bo.p.x,x.p.z-bo.p.z)<14){x.hp=0;kill(x,null,0)}w=1;why=' (bomba explodiu)';bo.on=0}
else if(bo.dz||Bots.some(b=>!b.dead&&b.team==2&&b.df>=5)){w=2;why=' (bomba desarmada)';bo.on=0}else if(!al(2))w=1}
else{G.t-=dt;if(!al(1))w=2;else if(!al(2))w=1;else if(G.t<=0)w=2}
if(w){if(ONL.on)onlSend({t:'rend',w,why});tacEnd(w,why)}}
function tacEnd(w,why){const had=P.up.some(u=>u&&(u.l||u.r||u.m)),me=w==P.team;if(!me)loseUp();G.score[w]++;G.rdone=3.5;P.money=Math.min(16000,P.money+(me?3000:1900));msg((w==1?'Atacantes':'Defensores')+' vencem a rodada!'+why+(!me&&had?' · suas melhorias foram perdidas':''),3000);
if(G.score[w]>=3)endGame(me?'VITÓRIA!':'DERROTA','Placar final '+G.score[1]+' x '+G.score[2]+' · Abates: '+P.k)}
const ZSM=[{r:150,w:40,sh:35},{r:100,w:30,sh:28},{r:62,w:25,sh:24},{r:32,w:20,sh:20},{r:8,w:10,sh:15}],ZSC=[{r:100,w:35,sh:30},{r:65,w:30,sh:25},{r:38,w:25,sh:22},{r:18,w:20,sh:20},{r:5,w:10,sh:15}];let ZS=ZSM;
/* ritmo do BR */
const brAlive=()=>[P,...Bots].filter(e=>!e.dead&&!e.gl).length;
/* bot contra bot: dano menor, mais ainda no começo, para a partida não esvaziar no 1º minuto */
const brBB=()=>G.z?[.35,.45,.6,.75,.85][G.z.s]:.6;
/* alcance de visão: no começo (antes da 1ª zona fechar) os bots só brigam de perto; contra o jogador vale o normal */
const brSee=e=>e.isP||!G.z?1:[.5,.75,1,1,1][G.z.s];
function brTick(dt){const z=G.z;z.t+=dt*(brAlive()<=4&&z.s<ZS.length-1?2.5:1);planeTick(dt);const st=ZS[z.s];
if(z.t<st.w){if(!z.al&&z.t>st.w-5){z.al=1;SFX.zone();msg('A zona vai fechar!')}}
else if(z.t<st.w+st.sh)z.r=z.r0+(st.r-z.r0)*((z.t-st.w)/st.sh);else{z.r=st.r;z.r0=st.r;z.s=Math.min(ZS.length-1,z.s+1);z.t=0;z.al=0}
G.ring.scale.set(z.r/105,1,z.r/105);const all=[P,...Bots];
for(const e of all){if(e.dead||e.air||e.gl)continue;if(Math.hypot(e.p.x,e.p.z)>z.r){e.hp-=(2+z.s*1.5)*dt;if(e.isP){$('dm').style.opacity=.35}if(e.hp<=0)kill(e,null,0)}
}
brInteract(dt);chestsTick(dt);itemsTick(dt);hzTick(dt);
const al=all.filter(e=>!e.dead&&!e.gl).length;if(P.gl)gulagTick(dt);else if(P.dead){G.dd=(G.dd||0)+dt;if(gulagOK()){if(!G.gm){G.gm=1;msg('Você caiu! SEGUNDA CHANCE: vença o duelo na arena',2500)}if(G.dd>2.5)startGulag()}else if(G.dd>2.5)endGame('Colocação #'+(al+1)+'/'+(Bots.length+1),'Abates: '+P.k)}else if(al==1)endGame('VITÓRIA #1/'+(Bots.length+1),'Abates: '+P.k)}
/* ---------- perigos (Mega BR) ---------- */
const HZT={gas:{n:'Gás tóxico',c:0x5dff2a,ic:ico('gas'),r:22,life:35},storm:{n:'Tempestade elétrica',c:0xffe14a,ic:ico('bolt'),r:26,life:30}};
const hzIn=(x,z,m=4)=>!!(G&&G.hz&&G.hz.some(h=>Math.hypot(x-h.x,z-h.z)<h.r+m));
function hzSpawn(){const z=G.z,lim=Math.max(15,Math.min(z.r,ZS[z.s].r)-22);let x,y;
if(R()<.3&&!P.dead&&!P.air&&!P.gl){x=P.p.x+(R()-.5)*50;y=P.p.z+(R()-.5)*50}else{const a=R()*6.283,d=Math.sqrt(R())*lim;x=Math.cos(a)*d;y=Math.sin(a)*d}
const q=Math.hypot(x,y);if(q>lim){x*=lim/q;y*=lim/q}
const ty=R()<.5?'gas':'storm',T=HZT[ty],mt=new THREE.MeshBasicMaterial({color:0xff3322,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}),
d=new THREE.Mesh(new THREE.CircleGeometry(T.r,40),mt),cy=new THREE.Mesh(new THREE.CylinderGeometry(T.r,T.r,16,40,1,true),new THREE.MeshBasicMaterial({color:0xff3322,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}));
d.rotation.x=-Math.PI/2;d.position.set(x,.12,y);cy.position.set(x,8,y);cy.visible=false;sc.add(d);sc.add(cy);
G.hz.push({ty,x,z:y,r:T.r,t:0,warn:8,life:T.life,d,cy,nx:0,ks:[],on:0});msg(T.n+' em '+areaName(x,y)+' em 8s — saia da área!',4000)}
function hzTick(dt){if(!G.hz)return;const z=G.z;G.hzT-=dt;if(G.hzT<=0){G.hzT=30+R()*10;if(z.s<4&&G.hz.length<3&&!P.gl)hzSpawn()}
for(let i=G.hz.length-1;i>=0;i--){const h=G.hz[i],T=HZT[h.ty];h.t+=dt;
if(h.t<h.warn)h.d.material.opacity=.2+.18*Math.sin(h.t*9);
else{if(!h.on){h.on=1;h.d.material.color.setHex(T.c);h.cy.material.color.setHex(T.c);h.cy.visible=true;h.cy.material.opacity=.16;msg(T.ic+' '+T.n+' ativo!',2000)}
h.d.material.opacity=.3+.08*Math.sin(h.t*4);
if(h.ty=='gas'){for(const e of [P,...Bots]){if(e.dead||e.air||e.gl)continue;if(Math.hypot(e.p.x-h.x,e.p.z-h.z)>h.r)continue;e.hp-=6*dt;if(e.isP)$('dm').style.opacity=.3;if(e.hp<=0)kill(e,null,0)}}
else{h.nx-=dt;if(h.nx<=0){h.nx=.45+R()*.35;let sx,sz;const tg=[P,...Bots].filter(e=>!e.dead&&!e.air&&!e.gl&&Math.hypot(e.p.x-h.x,e.p.z-h.z)<h.r);
if(tg.length&&R()<.5){const e=tg[R()*tg.length|0];sx=e.p.x+(R()-.5)*3;sz=e.p.z+(R()-.5)*3}else{const a=R()*6.283,d=Math.sqrt(R())*h.r;sx=h.x+Math.cos(a)*d;sz=h.z+Math.sin(a)*d}
const m=new THREE.Mesh(new THREE.CircleGeometry(3,18),new THREE.MeshBasicMaterial({color:0xffff66,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(sx,.14,sz);sc.add(m);h.ks.push({x:sx,z:sz,t:.8,m})}
for(let k=h.ks.length-1;k>=0;k--){const s=h.ks[k];s.t-=dt;if(s.t<=0){tracer(new V3(s.x,45,s.z),new V3(s.x,0,s.z),0xffffaa);tracer(new V3(s.x+.3,45,s.z),new V3(s.x+.3,0,s.z),0xffffff);
for(const e of [P,...Bots]){if(e.dead||e.air||e.gl)continue;if(Math.hypot(e.p.x-s.x,e.p.z-s.z)<3.2)dmg(e,45,null,0)}
sc.remove(s.m);s.m.geometry.dispose();h.ks.splice(k,1);{const dd=Math.hypot(P.p.x-s.x,P.p.z-s.z);if(dd<40)SFX.boom('strike',1-dd/50)}}}}}
if(h.t>h.warn+h.life){sc.remove(h.d);sc.remove(h.cy);h.ks.forEach(q=>sc.remove(q.m));G.hz.splice(i,1)}}}
function hzHint(){if(!G.hz||!G.hz.length||P.gl)return'';let o='';for(const h of G.hz){const d=Math.hypot(P.p.x-h.x,P.p.z-h.z),T=HZT[h.ty];if(h.t<h.warn){if(!o)o='<br>'+ico('warn')+' '+T.n+' em '+Math.ceil(h.warn-h.t)+'s · '+(d|0)+'m'}else if(d<h.r)return'<br>'+T.ic+' DENTRO: '+T.n+'!'}return o}
/* ---------- segunda chance (Mega BR) ---------- */
const GX=1500,GZ=1500;
const gulagOK=()=>S.brv=='mega'&&!G.gUsed&&G.z.s<=2&&Bots.filter(b=>!b.dead).length>3;
function buildGulag(){const n0=Cs.length,w=0x4a5068,c=0x6a4a3a,fl=new THREE.Mesh(new THREE.PlaneGeometry(44,44),new THREE.MeshLambertMaterial({color:0x2c3140}));fl.rotation.x=-Math.PI/2;fl.position.set(GX,.02,GZ);sc.add(fl);
box(GX,GZ-21,44,1,9,w);box(GX,GZ+21,44,1,9,w);box(GX-21,GZ,1,44,9,w);box(GX+21,GZ,1,44,9,w);
box(GX,GZ,2.5,8,3,c);box(GX-8,GZ-6,4,2,2.4,c);box(GX+8,GZ+6,4,2,2.4,c);box(GX-8,GZ+8,2,4,2.4,c);box(GX+8,GZ-8,2,4,2.4,c);G.gn=Cs.length-n0}
function startGulag(){G.gUsed=1;mkBot('Guardião',0,GX,GZ-15,22);const gb=Bots.pop();
G.gsv={o:P.o,am:P.am,up:P.up,cur:P.cur,armor:P.armor,sh:P.sh};
P.o=baseO();P.am=W.map(w=>({m:w.mag||0,r:w.res||0}));P.up=[];P.armor=0;P.sh=0;give(22);
P.dead=0;P.hp=100;P.gl=1;P.air=0;P.ghost=0;P.vy=0;P.rl=0;P.use=0;P.p.set(GX,0,GZ+15);yaw=0;pitch=0;
gb.gl=1;gb.hp=100;gb.ammo=W[22].mag;gb.p.set(GX,0,GZ-15);gb.mesh.position.copy(gb.p);G.gb=gb;G.g={fr:3,lim:60};G.freeze=3;G.dd=0;G.gres=null;msg('SEGUNDA CHANCE — derrote o Guardião em 60s!',3000)}
function gulagKill(e,by){e.dead=1;if(e.mesh)e.mesh.visible=false;kfd(by,e,0);G.gres=e.isP?'lose':'win'}
function gulagTick(dt){const g=G.g,b=G.gb;
if(g.fr>0){g.fr-=dt;G.freeze=Math.max(0,g.fr);P.hp=100;b.hp=100;if(g.fr<=0){G.freeze=0;msg('JÁ!',1000)}}
else{G.freeze=0;if(!G.gres){botAI(b,dt);g.lim-=dt;if(g.lim<=0)G.gres=P.hp>=b.hp?'win':'lose'}}
if(G.gres)gulagEnd(G.gres=='win')}
function gulagEnd(win){const b=G.gb;sc.remove(b.mesh);G.gb=null;G.gres=null;P.gl=0;G.freeze=0;
if(win){const s=G.gsv;P.o=s.o;P.am=s.am;P.up=s.up;P.armor=s.armor;P.sh=s.sh;P.cur=s.cur;if(!P.o[P.cur])fallback();P.hp=100;P.dead=0;P.rl=0;P.use=0;G.dd=0;
const zr=Math.max(20,Math.min(G.z.r,ZS[G.z.s].r)-15);let x=0,y=0;for(let i=0;i<30;i++){const a=R()*6.283,d=Math.sqrt(R())*zr;x=Math.cos(a)*d;y=Math.sin(a)*d;if(!Cs.some(c=>x>c.a-2&&x<c.b+2&&y>c.c-2&&y<c.d+2)&&!hzIn(x,y,6))break}
P.p.set(x,230,y);P.vy=0;P.air='fall';P.ghost=1;yaw=R()*6.28;pitch=-.6;msg('Segunda chance vencida! Mergulhe de volta à partida',3500)}
else{P.dead=1;P.hp=0;G.dd=1.2;msg('Você perdeu a segunda chance',2500)}}
function duelTick(dt){if(ONL.on){onlTick(dt);return}const b=Bots[0];if(G.freeze>0){G.freeze-=dt;if(G.freeze<0)G.freeze=0;return}
if(P.dead||b.dead){G.rs=(G.rs==null?1.8:G.rs)-dt;if(G.rs<=0){const pd=P.dead;respawnAll();G.rs=null;if(pd){P.o=baseO();P.cur=1;P.am[1]={m:12,r:48};P.armor=0;P.up=[]}W.forEach((w,i)=>{if(P.o[i]&&w.mag&&!w.util)P.am[i]={m:mg(i),r:w.res}});b.armor=0;b.w=BW[R()*BW.length|0];b.ammo=W[b.w].mag;b.rl=0;b.tg=null;G.freeze=5;resetTouch();msg('Fase de compra',2000);openBuy()}}}
function start(){LB=null;MAPA=ONL.on?TMAP[ONL.mapa]?ONL.mapa:0:mapaDe(S.mapa);build();G={over:0,mode:S.mode,round:0,score:[0,0,0],freeze:0,t:0,st:{sh:0,hi:0,dm:0,hk:0,kw:{},far:0,t0:performance.now()}};
P={isP:1,p:new V3(0,0,0),vy:0,r:.4,hp:100,armor:0,sh:0,team:0,name:S.nick,tag:myTag(),k:0,d:0,money:800,cur:1,o:baseO(),am:W.map(w=>({m:w.mag||0,r:w.res||0})),up:[],cd:0,rl:0,rc:0,cr:0,gr:1,eye:1.65,kick:0,mf:0,sd:0};
Bots=[];Tg=[];Loot=[];Chests=[];Items=[];Tr=[];Sm=[];Cl=[];FX=[];Mk=[];yaw=0;pitch=0;setup();const m=S.mode;cam.far=m=='br'?1200:400;cam.updateProjectionMatrix();$('hud').style.display='block';
if(m=='train'||m=='duel'){P.p.set(0,0,18);if(m=='train'){give(3);give(7);give(14);give(15);P.cur=3;for(let i=0;i<6;i++)mkTarget(i)}else if(ONL.on){mkBot(esc(ONL.rname||'Rival'),0,0,-18,1);Bots[0].rem=1;Bots[0].nid=ONL.me=='h'?'g':'h';P.money=3500;G.freeze=4;P.p.set(0,0,ONL.me=='h'?18:-18);yaw=ONL.me=='h'?0:Math.PI;msg('Conectando partida...',2500)}else{mkBot(NM[0],0,0,-18,1);P.money=3500;G.freeze=6;openBuy()}}
if(m=='tac'){if(ONL.on)tacOnlSetup();else{/* time sorteado a cada partida */P.team=R()<.5?1:2;const z=P.team==1?36:-36;for(let i=0;i<4;i++)mkBot(NM[i],P.team,0,z,1);for(let i=0;i<5;i++)mkBot(NM[i+4],3-P.team,0,-z,1);newRound()}}
if(m=='br'){P.p.copy(rp());const sp0=[P.p.clone()];if(NM.length<44)NM.push('Kenzo','Luna','Bia','Gui','Thor','Maya','Dante','Isa','Caio','Lara','Yuri','Nico','Alice','Otto','Sara','Davi','Zeca','Lia','Hugo','Mel','Raul','Vera','Beto','Tati');const NB=S.brv=='classic'?19:40;for(let i=0;i<NB;i++){let bp=null,bd=-1;for(let k=0;k<14;k++){const c=rp(),d=Math.min(...sp0.map(q=>Math.hypot(q.x-c.x,q.z-c.z)));if(d>bd){bd=d;bp=c}}sp0.push(bp);mkBot(NM[i],0,bp.x,bp.z,1)}spawnChests();startDrop();
ZS=S.brv=='classic'?ZSC:ZSM;const ZR=S.brv=='classic'?200:260;G.z={x:0,z:0,r:ZR,r0:ZR,s:0,t:-25,al:0};const r=new THREE.Mesh(new THREE.CylinderGeometry(105,105,60,48,1,true),new THREE.MeshBasicMaterial({color:0x2266ff,transparent:true,opacity:.22,side:THREE.DoubleSide}));r.position.y=30;sc.add(r);G.ring=r;G.hz=S.brv=='mega'?[]:null;G.hzT=55;G.gn=0;if(S.brv=='mega')buildGulag()}
if(m!='tac'&&m!='duel')$('pause').classList.add('on')}
function endGame(t,x){if(G.over)return;G.over=1;unlockPtr();$('buy').classList.remove('on');$('score').classList.remove('on');const cb=ONL.on?0:(/^VIT/.test(t)?2:1);if(ACC.on&&cb)sReport(G.mode,cb==2,x,P.k|0);else{INV.chests+=cb;save()}$('et').textContent=t;$('ex').textContent=x+(cb?(ACC.on?' · enviando resultado...':' · +'+cb+' baú(s) ganho(s) — abra na Loja'):' · partidas em sala não dão baús nem moedas');$('eb').textContent=ONL.room?'Voltar à sala':'Voltar ao menu';$('er').style.display=ONL.on||ONL.room?'none':'';endSum();let pr=null;try{const pm=t.match(/#(\d+)/);pr=pgMatch(/^VIT/.test(t),pm?+pm[1]:0)}catch(e){console.warn(e)}pgEnd(pr);try{savePrompt()}catch(e){console.warn(e)}$('end').classList.add('on')}
function endSum(){const s=G.st||{},t=Math.max(0,(performance.now()-(s.t0||performance.now()))/1000|0),kw=s.kw||{};let bw=-1,bk=0;for(const i in kw)if(kw[i]>bk){bk=kw[i];bw=+i}
const it=[['Abates',P.k|0],['Mortes',P.d|0],['Precisão',s.sh?Math.min(100,Math.round(s.hi/s.sh*100))+'%':'—'],['Abates na cabeça',s.hk|0]];
if(!(ONL.on&&ONL.role=='guest'))it.push(['Dano causado',Math.round(s.dm||0)]);it.push(['Melhor arma',bw>=0?W[bw].n+' ('+bk+')':'—'],['Abate mais longe',s.far?Math.round(s.far)+' m':'—'],['Duração',(t/60|0)+':'+String(t%60).padStart(2,'0')]);
const e=$('es');e.innerHTML='';for(const[a,b]of it){const d=document.createElement('div'),v=document.createElement('b'),l=document.createElement('small');v.textContent=b;l.textContent=a;d.append(v,l);e.append(d)}}
function toMenu(){if(ONL.room)leaveRoom();unlockPtr();G=null;['pause','buy','end','mm','score'].forEach(i=>$(i).classList.remove('on'));$('hud').style.display='none';$('menu').classList.add('on');pgUI();demo()}
const CATS=[['pistol','Pistolas'],['smg','SMGs'],['ar','Fuzis'],['lmg','LMGs'],['sniper','Snipers'],['shotgun','Escopetas'],['util','Utilitários'],['up','Melhorias']];
const WRC=['#8a94a8','#6fdc6f','#4aa3ff','#c77dff','#ffc400','#ff2a2a'],CIC={pistol:'gun',smg:'bolt',ar:'aim',lmg:'fire',sniper:'scope',shotgun:'shell',util:'box',up:'gear',myth:'star'};
function bCard(o){const b=document.createElement('button');b.className='wc'+(o.has?' own':'')+(o.cant?' cant':'');if(o.rc)b.style.setProperty('--rc',o.rc);
b.innerHTML='<span class="wi"></span><span class="wt"><b></b><em></em></span>'+(o.bars||'')+(o.sub?'<small></small>':'')+(o.tag?'<span class="wtag"></span>':'');
b.querySelector('.wi').innerHTML=wic(o.ic);b.querySelector('b').textContent=o.n;b.querySelector('em').textContent=o.pr;if(o.sub)b.querySelector('small').textContent=o.sub;if(o.tag)b.querySelector('.wtag').textContent=o.tag;b.disabled=!!o.dis;b.onclick=o.fn;return b}
const sbar=(n,v)=>'<span class="sb"><i>'+n+'</i><span><span style="width:'+Math.max(4,Math.min(100,v*100))+'%"></span></span></span>';
function openBuy(){G.buyOpen=1;unlockPtr();const pay=G.mode!='train';$('bm').textContent=pay?'$ '+P.money:'Equipamento livre';$('bm').classList.toggle('free',!pay);const l=$('bl');l.innerHTML='';G.bt=G.bt||'ar';
const tabs=$('btabs');tabs.innerHTML='';(G.mode=='train'?[...CATS.slice(0,-1),['myth','Míticas'],CATS[CATS.length-1]]:CATS).forEach(([k,n])=>{const b=document.createElement('button');b.innerHTML='<i>'+ico(CIC[k])+'</i><span></span>';b.querySelector('span').textContent=n;if(G.bt==k)b.className='on';b.onclick=()=>{G.bt=k;openBuy()};tabs.appendChild(b)});
if(G.bt=='up')upMenu(l,pay);else{
W.forEach((w,i)=>{if(!i||(G.bt=='myth'?w.rar!==5:(w.noBuy||w.cat!=G.bt))||(ONL.on&&w.util))return;const pr=pay?w.price:0,has=P.o[i];
const dis=w.util?(pr>P.money||(has&&P.am[i].m>=w.max)):(!has&&pr>P.money);
const rpm=Math.round(60/w.rate),bars=w.util?'':sbar('Dano',(w.dmg*(w.pel||1))/140)+sbar('Cadência',rpm/1400)+sbar('Pente',w.mag/100);
l.appendChild(bCard({ic:w.ic,n:w.n,pr:pr?'$'+pr:'Grátis',rc:WRC[typeof rar=='function'?rar(i):(w.rar|0)],has:has&&!w.util,cant:!has&&pr>P.money,dis,bars,
sub:w.util?(has?'Você tem '+P.am[i].m+'/'+w.max:'Até '+w.max):(w.dmg+(w.pel?'×'+w.pel:'')+' dano · '+rpm+'/min · pente '+w.mag),tag:w.util?'':has?(P.cur==i?'✓ Em mãos':'Equipar'):'',
fn:()=>{if(w.util){P.money-=pr;give(i)}else if(has){sel(i)}else{P.money-=pr;give(i)}openBuy()}}))});
if(G.bt=='util'){const pr=pay?650:0;l.appendChild(bCard({ic:'vest',n:'Colete',pr:pr?'$'+pr:'Grátis',sub:'Armadura '+(P.armor|0)+'/100',has:P.armor>=100,cant:pr>P.money,dis:pr>P.money,fn:()=>{P.money-=pr;P.armor=100;if(ONL.on&&ONL.role=='guest')onlSend({t:'armor'});openBuy()}}))}}
const iv=$('binv');iv.innerHTML='';owned().forEach(i=>{const w=W[i],c=document.createElement('span');c.className='bi'+(P.cur==i?' on':'');c.innerHTML=(/^[A-Z]/.test(w.ic)?'':ico(w.ic)+' ')+w.n+(w.util||w.cons?' ×'+P.am[i].m:'');iv.appendChild(c)});if(P.armor>0){const c=document.createElement('span');c.className='bi';c.innerHTML=ico('vest')+' Colete '+(P.armor|0);iv.appendChild(c)}
$('buy').classList.add('on')}
function closeBuy(){G.buyOpen=0;$('buy').classList.remove('on');lockPtr()}
