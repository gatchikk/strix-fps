/* Strix FPS — feedback de dano, abates e entidades */
/* ---------- feedback ---------- */
function msg(t,ms=2500){$('msg').textContent=t;clearTimeout(msg.i);msg.i=setTimeout(()=>$('msg').textContent='',ms)}
function kfd(a,b,h){const d=document.createElement('div');d.innerHTML=`<span style="color:${a===P?BC[S.body]:'#fff'}">${a?tagH(a.tag)+esc(a.name):'Zona'}</span> ${ico(h?'skull':'arrow')} ${tagH(b.tag)}${esc(b.name)}`;$('kf').prepend(d);setTimeout(()=>d.remove(),5000)}
function hm(h){if(G&&G.st&&!W[P.cur].melee&&!W[P.cur].util)G.st.hi++;const e=$('hmk');e.style.opacity=1;e.style.color=h?'#f33':'#fff';setTimeout(()=>e.style.opacity=0,130);h?SFX.head():SFX.hit()}
function dmg(e,n,by,head){if(e.dead||G.over||(ONL.on&&ONL.role=='guest'))return;if(G.mode=='br'&&by&&!by.isP&&!e.isP&&!e.gl)n*=brBB();if(by&&by!==e&&by.team&&by.team==e.team)return;if(head)n*=2.5;
if(e.sh>0){const a=Math.min(e.sh,n);e.sh-=a;n-=a}if(e.armor>0&&n>0){const a=Math.min(e.armor,n*.5);e.armor-=a;n-=a*.5}if(by===P&&!e.isP&&G.st)G.st.dm+=Math.max(0,Math.min(n,e.hp));e.hp-=n;if(by===P&&!e.isP)hm(head);if(ONL.on&&ONL.role=='host'){if(e.rem)sendTo(e.conn,{t:'hp',hp:Math.max(0,e.hp),ar:e.armor});if(by&&by.rem&&by!==e)sendTo(by.conn,{t:'hit',h:head?1:0})}
if(e.isP){vib(30);$('dm').style.opacity=.7;setTimeout(()=>$('dm').style.opacity=0,200)}if(e.hp<=0)kill(e,by,head)}
function kill(e,by,h){if(e.gl){gulagKill(e,by);return}if(ONL.on){if(ONL.role=='host')onlSend({t:'ev',k:'kill',a:eid(by),b:eid(e),hd:h?1:0});if(e===P)ONL.iDied=1;else ONL.rDied=1}e.dead=1;e.d++;const fb=!G.fb&&by&&by!==e&&!e.isT&&G.mode!='train';if(fb)G.fb=1;if(by&&by!==e)by.k++;if(by===P&&e!==P)killNote(e,h,fb);if(by===P&&e!==P&&G.st){const s=G.st;s.kw[P.cur]=(s.kw[P.cur]||0)+1;if(h)s.hk++;const dd=P.p.distanceTo(e.p);s.far=Math.max(s.far,dd);if(dd>35)s.nf=(s.nf||0)+1}kfd(by,e,h);if(e.mesh){e.mesh.visible=false;if(!e.isP)deathFX(e)}if(G.mode=='br')dropDeath(e);
if(by===P&&(G.mode=='tac'||G.mode=='duel'))P.money=Math.min(16000,P.money+(G.mode=='duel'?1500:300));if(e.isP&&G.mode=='duel')P.money+=1000;
if(e.isP){SFX.boom();deathNote(by);if(G.mode=='train')setTimeout(()=>{P.dead=0;P.hp=100},1500)}
if(e.isT)setTimeout(()=>{if(G&&!G.over){e.dead=0;e.hp=60;e.mesh.visible=true}},1500);
if(G.mode=='duel'){const b=Bots[0],T=ONL.on?ONL.target:5;if(ONL.on){if(ONL.role=='host'&&(P.k>=T||b.k>=T)){const w=P.k>=T;onlSend({t:'end',w:w?'h':'g'});endGame(w?'VITÓRIA!':'DERROTA','Placar '+P.k+' x '+b.k)}}else if(P.k>=T||b.k>=T)endGame(P.k>=T?'VITÓRIA!':'DERROTA','Placar '+P.k+' x '+b.k)}}
/* ---------- entidades ---------- */
function mkBot(name,team,x,z,w){const g=new THREE.Group(),c=team==1?0xd5503a:team==2?0x3a7bd5:new THREE.Color().setHSL(R(),.6,.5),cc=new THREE.Color(c),cd=cc.clone().multiplyScalar(.6),cl=cc.clone().lerp(new THREE.Color(0xffffff),.4),sk=0xf0c8a0;g.col=cc.getHex();
const pt=(par,sx,sy,sz,px,py,pz,col)=>{const o=new THREE.Mesh(shg(new THREE.BoxGeometry(sx,sy,sz)),LM(col));o.position.set(px,py,pz);par.add(o);const l=new THREE.Mesh(new THREE.BoxGeometry(sx+.08,sy+.08,sz+.08),OM);l.position.copy(o.position);l.visible=!!S.ol;par.add(l);OL.push(l);if(S.fx)o.castShadow=true;return o};
if(SLD.ok)g.rig=soldado(g,team,pt);else{
/* esqueleto simples p/ animação: bd (corpo inteiro, desce ao agachar) > pl (quadril, inclina o tronco) + coxas > joelhos */
const bd=new THREE.Group(),pl=new THREE.Group();g.add(bd);pl.position.y=.56;bd.add(pl);
leg=px=>{const q=new THREE.Group();q.position.set(px,.56,0);bd.add(q);pt(q,.22,.3,.24,0,-.14,0,0x2d3447);const kn=new THREE.Group();kn.position.y=-.28;q.add(kn);pt(kn,.21,.28,.23,0,-.14,0,0x2d3447);pt(kn,.24,.12,.31,0,-.22,.03,0x1c2030);q.kn=kn;return q},
arm=(px,rx,ry)=>{const q=new THREE.Group();q.position.set(px,.74,0);q.rotation.order='YXZ';q.rotation.set(rx,ry,0);pl.add(q);pt(q,.15,.4,.16,0,-.2,0,c);pt(q,.14,.2,.15,0,-.5,0,sk);return q};
const l1=leg(-.14),l2=leg(.14);
pt(pl,.58,.1,.34,0,.06,0,0x1c2030);pt(pl,.56,.72,.32,0,.44,0,c);pt(pl,.34,.3,.05,0,.54,.18,cl);pt(pl,.36,.44,.14,0,.46,-.23,cd);
pt(pl,.14,.08,.14,0,.85,0,sk);pt(pl,.36,.36,.36,0,1.04,0,sk);pt(pl,.3,.09,.05,0,1.07,.19,0x1b2433);pt(pl,.42,.13,.42,0,1.27,0,c);pt(pl,.42,.2,.1,0,1.14,-.21,c);
const ra=arm(.37,-1.3,-.12),la=arm(-.37,-1.2,.55);
const gn=new THREE.Group(),kn=new THREE.Group();pl.add(gn);ra.add(kn);kn.visible=false;g.gun=gn;g.knf=kn;pt(gn,.1,.14,.5,.2,.54,.5,0x20242c);pt(gn,.05,.05,.34,.2,.57,.88,0x111418);pt(gn,.07,.2,.09,.2,.4,.46,0x111418);pt(kn,.06,.22,.1,0,-.6,0,0x20242c);pt(kn,.03,.36,.07,0,-.88,0,0xc8ccd4);
g.rig={bd,pl,l1,l2,ra,la,sp:0,ph:0,at:0}}
if(!S.fx){const sh=new THREE.Mesh(new THREE.CircleGeometry(.5,12),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.25,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.03;g.add(sh)}
g.position.set(x,0,z);sc.add(g);
Bots.push({sks:skinBot(),p:new V3(x,0,z),vy:0,r:.4,hp:100,armor:0,sh:0,kit:0,shd:0,oc:0,use:0,team,name,k:0,d:0,mesh:g,w,ammo:W[w].mag,rl:0,cd:0,tt:0,react:0,aimT:0,sd:1,st2:0,cr:0,yaw:0,tg:null,wp:null,last:new V3(x,0,z),sc:0,stk:0,seen:0,heal:0,vis:1,stT:0,lw:1e9,sv:[0,0]})}
/* animação dos personagens: andar, correr, agachar, pular e golpe de faca */
function hAnim(e,dt){const g=e&&e.mesh;if(!g||!g.rig||!g.visible||e.dead)return;const r=g.rig,k=Math.min(1,dt*14),id=1/Math.max(dt,.001);
if(r.lo)sldLod(g,r);if(!r.lp)r.lp=e.p.clone();let hs=Math.hypot(e.p.x-r.lp.x,e.p.z-r.lp.z)*id;const vy=(e.p.y-r.lp.y)*id;r.lp.copy(e.p);if(hs>20)hs=0;
r.sp+=(Math.min(hs,9)-r.sp)*Math.min(1,dt*10);if(e.rem){r.at=Math.abs(vy)>1.2&&Math.abs(vy)<40?.15:r.at-dt}
const air=e.rem?r.at>0:!!e.air||e.gr===0,cr=!!e.cr&&!air,wi=e.rem?e.wv:e.w,mel=!!(W[wi]&&W[wi].melee),mv=air?0:Math.min(1,r.sp/2),run=r.sp>5.2&&!cr;
gunModel(g,wi,e.sks&&e.sks[wi]||0);if(g.g3&&g.g3.material.__an)skinAn(g.g3.material,G&&G.time||0);g.gun.visible=!mel&&!g.g3;g.knf.visible=mel&&!g.g3;r.ph+=dt*r.sp*(cr?2.6:1.9);const s=Math.sin(r.ph),cs=Math.cos(r.ph),am=(cr?.35:run?.85:.55)*mv,kb=(run?1.4:.8)*mv;
let t1=s*am,t2=-s*am,k1=kb*Math.max(0,-cs),k2=kb*Math.max(0,cs),dr=-Math.abs(cs)*(run?.06:.03)*mv,ln=run?.22:.05*mv;
if(cr){t1-=.9;t2-=.9;k1+=1.8;k2+=1.8;dr=-.21;ln=.3}if(air){t1=-.95;t2=-.3;k1=1.4;k2=.7;dr=0;ln=.12}
if(r.hk)dr*=r.hk;const sz=r.sz||0,L=(o,p,v)=>o[p]+=(v-o[p])*k;L(r.l1.rotation,'x',t1);L(r.l2.rotation,'x',t2);L(r.l1.kn.rotation,'x',k1);L(r.l2.kn.rotation,'x',k2);L(r.bd.position,'y',dr);L(r.pl.rotation,'x',ln);
let ax,ay=0,az=0,bx2,by2,tw=0;if(mel){ax=air?-1.6:-.75+s*.3*mv;ay=-.1;bx2=air?-2:-s*.7*mv;by2=.1}else{ax=-1.3+(run?Math.sin(r.ph*2)*.06:0);ay=-.12;bx2=-1.2;by2=.55}
/* soldado 3D tem cotovelo: braço mais baixo e antebraço dobrado para a frente */
if(r.ra.el){if(!mel){ax+=.75;bx2+=.55;ay-=.3;by2+=.3}L(r.ra.el.rotation,'x',mel?-.35:-1);L(r.la.el.rotation,'x',mel?-.35:-.85)}
const mt=(G&&G.time||0)-(e.mt==null?-9:e.mt);let rz=0,lz=0;if(mel&&mt>=0&&mt<.35){const u=mt/.35,f=(a,b,t)=>a+(b-a)*t*t*(3-2*t);if(u<.3){const t=u/.3;ax=f(ax,-1.05,t);rz=f(0,-.2,t);tw=f(0,.3,t)}else if(u<.5){const t=(u-.3)/.2;ax=f(-1.05,-1.62,t);rz=f(-.2,.3,t);tw=f(.3,-.3,t);lz=f(0,.15,t)}else{const t=(u-.5)/.5;ax=f(-1.62,ax,t);rz=f(.3,0,t);tw=f(-.3,0,t);lz=f(.15,0,t)}r.ra.rotation.set(ax,ay,0);r.ra.position.z=rz+sz;r.pl.rotation.x+=lz}else{L(r.ra.rotation,'x',ax);L(r.ra.rotation,'y',ay);L(r.ra.rotation,'z',az);L(r.ra.position,'z',sz)}
L(r.la.rotation,'x',bx2);L(r.la.rotation,'y',by2);L(r.pl.rotation,'y',tw)}
function animAll(dt){if(!G)return;for(const b of Bots)hAnim(b,dt);if(G.gb)hAnim(G.gb,dt)}
function swing(e){e.mt=G.time||0;if(ONL.on)onlSend(ONL.mode=='tac'?{t:'sw',id:eid(e)}:{t:'sw'})}
function mkTarget(i){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1.4,12),new THREE.MeshLambertMaterial({color:0xcc3333}));b.position.y=.7;const h=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshLambertMaterial({color:0xffffff}));h.position.y=1.62;g.add(b,h);sc.add(g);
const bx=-15+i*6;Tg.push({isT:1,p:new V3(bx,0,-14-(i%2)*6),vy:0,r:.4,hp:60,team:-1,name:'Alvo',mesh:g,bx,ph:i,sp:.5+i*.12,k:0,d:0})}
function applyLoot(e,l){if(l.t=='w'){if(e.isP){give(l.i);msg('Pegou '+W[l.i].n,1500)}else{e.w=l.i;e.ammo=W[l.i].mag}}
else if(l.t=='a'){e.armor=Math.min(100,(e.armor||0)+50);if(e.isP)msg('Colete +50',1500)}else{e.hp=Math.min(100,e.hp+50);if(e.isP)msg('Kit médico +50',1500)}}
/* ---------- avisos de abate e de morte ---------- */
const KN=['','ABATE','ABATE DUPLO','ABATE TRIPLO','ABATE QUÁDRUPLO'];
function killNote(e,h,first){const n=performance.now();P.kc=n-(P.lk||0)<4000?(P.kc||0)+1:1;P.lk=n;const k=P.kc,el=$('kn');
const big=first?'PRIMEIRO ABATE':(KN[k]||'MASSACRE ×'+k),sub=[];if(first&&k>1)sub.push(KN[k]||'×'+k);if(h)sub.push('Na cabeça');sub.push(esc(e.name||'Alvo'));
el.innerHTML='<b></b><small></small>';el.firstChild.textContent=big;el.lastChild.textContent=sub.join(' · ');el.className='';void el.offsetWidth;el.className='on'+(first||k>1?' gold':'');clearTimeout(killNote.t);killNote.t=setTimeout(()=>el.className='',1700);
const f=first?660:740+Math.min(k,5)*90;tn(f,.11,'sine',.22,1);setTimeout(()=>tn(f*1.5,.16,'sine',.2,1),70);if(first||k>1)setTimeout(()=>tn(f*2,.2,'sine',.16,1),150)}
function deathNote(by){if(!by||by===P){msg('Você foi eliminado',4000);return}const wi=by.rem&&by.wv!=null?by.wv:by.isP?null:by.w,wn=wi!=null&&W[wi]?W[wi].n:'',d=Math.round(by.p.distanceTo(P.p));
msg('Morto por '+esc(by.name)+(wn?' · '+wn:'')+' · '+d+' m'+(!(ONL.on&&ONL.role=='guest')&&by.hp>0?' · ele ficou com '+Math.ceil(by.hp)+' de vida':''),4500)}
/* ---------- espectador (Tático): segue um colega vivo depois que você morre ---------- */
const SPEC={t:null,f:new V3(0,0,1),cp:null,eh:0};
function specList(){return Bots.filter(b=>!b.dead&&b.team==P.team&&b.team)}
function specTick(dt){const el=$('spec');if(!G||G.mode!='tac'||!P.dead||G.over){if(SPEC.t){SPEC.t=null;SPEC.cp=null;el.style.display='none';$('cr').style.visibility=''}return 0}
const l=specList();if(!l.length){if(SPEC.t){SPEC.t=null;el.style.display='none';$('cr').style.visibility=''}return 0}
const sw=!!(K[KB.fire]||K[KB.jump]||V.fire||V.jump),edge=sw&&!SPEC.eh;SPEC.eh=sw;
if(!SPEC.t||SPEC.t.dead||!l.includes(SPEC.t)||edge){const i=SPEC.t&&l.includes(SPEC.t)?l.indexOf(SPEC.t):-1;SPEC.t=l[(i+1)%l.length];SPEC.cp=null}
const t=SPEC.t;
/* direção do colega: bot local usa o yaw; jogador remoto usa a direção em que anda */
if(!t.rem)SPEC.f.set(Math.sin(t.yaw),0,Math.cos(t.yaw));else{if(!SPEC.lp)SPEC.lp=t.p.clone();const mv=t.p.clone().sub(SPEC.lp).setY(0);if(mv.length()>.02)SPEC.f.lerp(mv.normalize(),Math.min(1,dt*4)).normalize();SPEC.lp.copy(t.p)}
const head=new V3(t.p.x,t.p.y+1.7,t.p.z),back=SPEC.f.clone().multiplyScalar(-1).add(new V3(0,.35,0)).normalize(),dist=Math.max(.8,Math.min(3.6,wall(head,back,3.6)-.3)),want=head.clone().addScaledVector(back,dist);
if(!SPEC.cp)SPEC.cp=want.clone();else SPEC.cp.lerp(want,Math.min(1,dt*6));cam.position.copy(SPEC.cp);cam.lookAt(head.x+SPEC.f.x*4,head.y-.2,head.z+SPEC.f.z*4);
el.style.display='block';$('cr').style.visibility='hidden';setH(el,ico('eye')+' Assistindo '+esc(t.name)+' · '+ico('heart')+' '+Math.max(0,Math.ceil(t.hp))+(l.length>1?' · '+(TOUCH?'toque em atirar':'clique ou '+kn(KB.jump))+' troca':''));return 1}
