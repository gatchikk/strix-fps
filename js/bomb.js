/* Strix FPS — bomba (modo tático) */
/* ---------- bomba (modo tático) ---------- */
const UP=[{k:'l',n:'Mira laser',p:400},{k:'r',n:'Balas ricocheteantes',p:900},{k:'m',n:'Pente estendido',p:500}];
const mg=i=>Math.ceil(W[i].mag*(P.up[i]&&P.up[i].m?1.5:1)),upi=()=>{const u=P.up[P.cur];return u?(u.l?' '+ico('aim'):'')+(u.r?' '+ico('ric'):'')+(u.m?' '+ico('mag'):''):''};
function loseUp(){P.up=[];W.forEach((w,i)=>{if(w.mag)P.am[i].m=Math.min(P.am[i].m,w.mag)})}
function upMenu(l,pay){const w=W[P.cur],h=document.createElement('div');h.className='bnote';
if(w.mvs==null){h.textContent='Equipe uma arma de fogo para ver as melhorias.';l.appendChild(h);return}
h.textContent='Melhorias para '+w.n+' (perdidas se você perder o round) · ricochete: '+(w.bn||1)+'x';l.appendChild(h);const u=P.up[P.cur]||(P.up[P.cur]={l:0,r:0,m:0}),UI={l:'aim',r:'ric',m:'mag'},UD={l:'Ponto de mira na tela',r:'As balas quicam nas paredes',m:'Mais balas por pente'};
UP.forEach(x=>{const pr=pay?x.p:0;l.appendChild(bCard({ic:UI[x.k],n:x.n,pr:pr?'$'+pr:'Grátis',sub:UD[x.k],has:!!u[x.k],tag:u[x.k]?'✓ Instalada':'',cant:!u[x.k]&&pr>P.money,dis:!!u[x.k]||pr>P.money,fn:()=>{P.money-=pr;u[x.k]=1;if(x.k=='m')P.am[P.cur].m=mg(P.cur);openBuy()}}))})}
const SITES=[[-28,-20],[28,-20]],inSite=p=>SITES.findIndex(q=>Math.hypot(p.x-q[0],p.z-q[1])<7);
function label(t,x,z){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.font='bold 100px Arial';g.textAlign='center';g.fillText(t,64,100);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));sp.scale.set(8,8,1);sp.position.set(x,6,z);sc.add(sp)}
function plantBomb(p,by){const bo=G.bomb;bo.on=1;bo.t=35;bo.bt=0;bo.p=p.clone();const m=new THREE.Group(),l=new THREE.Mesh(new THREE.BoxGeometry(.14,.07,.14),new THREE.MeshBasicMaterial({color:0xff2222}));const c4=arma('c4','hi',0xffffff);if(c4){c4.position.y=.02;l.scale.set(.3,.7,.3)}m.add(c4||new THREE.Mesh(new THREE.BoxGeometry(.6,.25,.4),new THREE.MeshLambertMaterial({color:0x222222})));l.position.y=c4?.18:.16;m.add(l);m.position.set(p.x,p.y+.13,p.z);sc.add(m);bo.m=m;bo.l=l;msg('BOMBA PLANTADA no site '+'AB'[inSite(p)],3000);tn(500,.4,'sawtooth',.25,1);if(ONL.on&&ONL.role=='host')onlSend({t:'bomb',k:'plant',p:[p.x,p.y,p.z],by:eid(by)})}
function fxTick(dt){marksTick(dt);ptTick(dt);cloudTick(dt);for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t-=dt;const k=1-f.t/.9;f.m.scale.setScalar(1+k*(f.sz||14));f.m.material.opacity=Math.max(0,.8*(1-k));if(f.t<=0){sc.remove(f.m);FX.splice(i,1)}}}
function demo(){S.mode='tac';Mk=[];LZ=null;Bots=[];Tg=[];Loot=[];Sm=[];Cl=[];FX=[];Tr=[];if(cam.parent)cam.parent.remove(cam);while(cam.children.length)cam.remove(cam.children[0]);lobby()}
