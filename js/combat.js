/* Strix FPS — feedback de dano, abates e entidades */
/* ---------- feedback ---------- */
function msg(t,ms=2500){$('msg').textContent=t;clearTimeout(msg.i);msg.i=setTimeout(()=>$('msg').textContent='',ms)}
function kfd(a,b,h){const d=document.createElement('div');d.innerHTML=`<span style="color:${a===P?BC[S.body]:'#fff'}">${a?tagH(a.tag)+esc(a.name):'Zona'}</span> ${h?'🎯':'➜'} ${tagH(b.tag)}${esc(b.name)}`;$('kf').prepend(d);setTimeout(()=>d.remove(),5000)}
function hm(h){const e=$('hmk');e.style.opacity=1;e.style.color=h?'#f33':'#fff';setTimeout(()=>e.style.opacity=0,130);h?SFX.head():SFX.hit()}
function dmg(e,n,by,head){if(e.dead||G.over||(ONL.on&&ONL.role=='guest'))return;if(by&&by!==e&&by.team&&by.team==e.team)return;if(head)n*=2.5;
if(e.sh>0){const a=Math.min(e.sh,n);e.sh-=a;n-=a}if(e.armor>0&&n>0){const a=Math.min(e.armor,n*.5);e.armor-=a;n-=a*.5}e.hp-=n;if(by===P&&!e.isP)hm(head);if(ONL.on&&ONL.role=='host'){if(e.rem)sendTo(e.conn,{t:'hp',hp:Math.max(0,e.hp),ar:e.armor});if(by&&by.rem&&by!==e)sendTo(by.conn,{t:'hit',h:head?1:0})}
if(e.isP){vib(30);$('dm').style.opacity=.7;setTimeout(()=>$('dm').style.opacity=0,200)}if(e.hp<=0)kill(e,by,head)}
function kill(e,by,h){if(e.gl){gulagKill(e,by);return}if(ONL.on){if(ONL.role=='host')onlSend({t:'ev',k:'kill',a:eid(by),b:eid(e),hd:h?1:0});if(e===P)ONL.iDied=1;else ONL.rDied=1}e.dead=1;e.d++;if(by&&by!==e)by.k++;kfd(by,e,h);if(e.mesh){e.mesh.visible=false;if(!e.isP)deathFX(e)}if(G.mode=='br')dropDeath(e);
if(by===P&&(G.mode=='tac'||G.mode=='duel'))P.money=Math.min(16000,P.money+(G.mode=='duel'?1500:300));if(e.isP&&G.mode=='duel')P.money+=1000;
if(e.isP){SFX.boom();msg('Você foi eliminado'+(by?' por '+esc(by.name):''),4000);if(G.mode=='train')setTimeout(()=>{P.dead=0;P.hp=100},1500)}
if(e.isT)setTimeout(()=>{if(G&&!G.over){e.dead=0;e.hp=60;e.mesh.visible=true}},1500);
if(G.mode=='duel'){const b=Bots[0],T=ONL.on?ONL.target:5;if(ONL.on){if(ONL.role=='host'&&(P.k>=T||b.k>=T)){const w=P.k>=T;onlSend({t:'end',w:w?'h':'g'});endGame(w?'VITÓRIA!':'DERROTA','Placar '+P.k+' x '+b.k)}}else if(P.k>=T||b.k>=T)endGame(P.k>=T?'VITÓRIA!':'DERROTA','Placar '+P.k+' x '+b.k)}}
/* ---------- entidades ---------- */
function mkBot(name,team,x,z,w){const g=new THREE.Group(),c=team==1?0x3a7bd5:team==2?0xd5503a:new THREE.Color().setHSL(R(),.6,.5),cc=new THREE.Color(c),cd=cc.clone().multiplyScalar(.6),cl=cc.clone().lerp(new THREE.Color(0xffffff),.4),sk=0xf0c8a0;g.col=cc.getHex();
const pt=(par,sx,sy,sz,px,py,pz,col)=>{const o=new THREE.Mesh(shg(new THREE.BoxGeometry(sx,sy,sz)),LM(col));o.position.set(px,py,pz);par.add(o);const l=new THREE.Mesh(new THREE.BoxGeometry(sx+.08,sy+.08,sz+.08),OM);l.position.copy(o.position);l.visible=!!S.ol;par.add(l);OL.push(l);if(S.fx)o.castShadow=true;return o},
hip=px=>{const q=new THREE.Group();q.position.set(px,.56,0);g.add(q);pt(q,.22,.56,.24,0,-.28,0,0x2d3447);pt(q,.24,.12,.31,0,-.5,.03,0x1c2030);return q},
arm=(px,rx,ry)=>{const q=new THREE.Group();q.position.set(px,1.3,0);q.rotation.order='YXZ';q.rotation.set(rx,ry,0);g.add(q);pt(q,.15,.4,.16,0,-.2,0,c);pt(q,.14,.2,.15,0,-.5,0,sk);return q};
g.l1=hip(-.14);g.l2=hip(.14);
pt(g,.58,.1,.34,0,.62,0,0x1c2030);pt(g,.56,.72,.32,0,1.0,0,c);pt(g,.34,.3,.05,0,1.1,.18,cl);pt(g,.36,.44,.14,0,1.02,-.23,cd);
pt(g,.14,.08,.14,0,1.41,0,sk);pt(g,.36,.36,.36,0,1.6,0,sk);pt(g,.3,.09,.05,0,1.63,.19,0x1b2433);pt(g,.42,.13,.42,0,1.83,0,c);pt(g,.42,.2,.1,0,1.7,-.21,c);
arm(.37,-1.3,-.12);arm(-.37,-1.2,.55);
const gn=new THREE.Group(),kn=new THREE.Group();g.add(gn);g.add(kn);kn.visible=false;g.gun=gn;g.knf=kn;pt(gn,.1,.14,.5,.2,1.1,.5,0x20242c);pt(gn,.05,.05,.34,.2,1.13,.88,0x111418);pt(gn,.07,.2,.09,.2,.96,.46,0x111418);pt(kn,.06,.1,.2,.2,1.0,.42,0x20242c);pt(kn,.03,.07,.36,.2,1.02,.7,0xc8ccd4);
if(!S.fx){const sh=new THREE.Mesh(new THREE.CircleGeometry(.5,12),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.25,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.03;g.add(sh)}
g.position.set(x,0,z);sc.add(g);
Bots.push({p:new V3(x,0,z),vy:0,r:.4,hp:100,armor:0,sh:0,kit:0,shd:0,oc:0,use:0,team,name,k:0,d:0,mesh:g,w,ammo:W[w].mag,rl:0,cd:0,tt:0,react:0,aimT:0,sd:1,st2:0,cr:0,yaw:0,tg:null,wp:null,last:new V3(x,0,z),sc:0,stk:0,seen:0,heal:0,vis:1,stT:0,lw:1e9,sv:[0,0]})}
function mkTarget(i){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1.4,12),new THREE.MeshLambertMaterial({color:0xcc3333}));b.position.y=.7;const h=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshLambertMaterial({color:0xffffff}));h.position.y=1.62;g.add(b,h);sc.add(g);
const bx=-15+i*6;Tg.push({isT:1,p:new V3(bx,0,-14-(i%2)*6),vy:0,r:.4,hp:60,team:-1,name:'Alvo',mesh:g,bx,ph:i,sp:.5+i*.12,k:0,d:0})}
function applyLoot(e,l){if(l.t=='w'){if(e.isP){give(l.i);msg('Pegou '+W[l.i].n,1500)}else{e.w=l.i;e.ammo=W[l.i].mag}}
else if(l.t=='a'){e.armor=Math.min(100,(e.armor||0)+50);if(e.isP)msg('Colete +50',1500)}else{e.hp=Math.min(100,e.hp+50);if(e.isP)msg('Kit médico +50',1500)}}
