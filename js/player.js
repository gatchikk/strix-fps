/* Strix FPS — jogador */
/* ---------- jogador ---------- */
const fwd=()=>cam.getWorldDirection(new V3());
/* inspeção da arma (tecla F / botão da lupa): só a animação em 1ª pessoa; atirar, mirar, recarregar ou trocar de arma cancela */
const INSK={g:[[0,0,0,0,0,0,0],[.17,-.1,.04,.05,.12,.8,-.3],[.4,-.12,.05,.05,.17,.95,-.36],[.6,-.09,.02,0,.62,.42,.22],[.78,-.085,.02,0,.66,.3,.32],[1,0,0,0,0,0,0]],
m:[[0,0,0,0,0,0,0],[.16,-.1,.04,.02,-.1,.5,-.35],[.36,-.12,.05,.02,-.05,.65,-.45],[.45,-.11,.015,.03,-.05,.35,-.2],[.52,-.11,.06,.02,0,.3,-.15],[.7,-.11,.05,.02,0,.3,-.15],[.76,-.1,.015,.03,-.05,.25,-.1],[.86,-.05,.02,.01,0,.1,-.05],[1,0,0,0,0,0,0]],
u:[[0,0,0,0,0,0,0],[.2,-.08,.02,.04,.08,.35,0],[.3,-.09,-.01,.04,.08,.4,0],[.38,-.09,.035,.04,.08,.4,0],[.64,-.09,.03,.04,.08,.35,0],[.7,-.08,0,.04,.05,.3,0],[1,0,0,0,0,0,0]]},
/* arremesso para o alto (só o item sai da mão): início, fim, altura, voltas */
INST={m:[.49,.74,.17,1],u:[.35,.68,.2,1]};
/* colunas: tempo, posição e rotação da mão+arma (vm). insCv liga os pontos numa curva sem parar em cada um */
function insCv(k,u,j){let i=1;while(i<k.length-1&&k[i][0]<u)i++;const a=k[i-1],b=k[i],h=b[0]-a[0],t=(u-a[0])/h,s=n=>(k[n+1][j]-k[n][j])/(k[n+1][0]-k[n][0]),m=n=>{if(n<1||n>k.length-2)return 0;const p=s(n-1),q=s(n);return p*q<=0?0:2*p*q/(p+q)},T=t*t,C=T*t;
return(2*C-3*T+1)*a[j]+(C-2*T+t)*h*m(i-1)+(3*T-2*C)*b[j]+(C-T)*h*m(i)}
function inspect(){if(!G||!P||P.dead||P.air||P.rl>0||G.over||!W[P.cur])return;const t=G.time||0;if(P.ins!=null&&t-P.ins<.5)return;P.ins=t;P.iw=P.cur;tn(520,.035,'square',.05);setTimeout(()=>{if(P.ins==t)tn(340,.03,'square',.04)},700)}
function insAnim(w,ads){if(P.ins==null)return;const gi=vm.guns[P.iw];gi.position.y=0;gi.rotation.x=0;const D=w.melee?1.8:w.cat=='util'||w.cat=='cons'?1.6:2.6,u=((G.time||0)-P.ins)/D;
if(u<0||u>=1||ads||P.rl>0||P.dead||P.cur!=P.iw||K[KB.fire]||V.fire){P.ins=null;return}
const c=w.melee?'m':w.cat=='util'||w.cat=='cons'?'u':'g',o=[1,2,3,4,5,6].map(j=>insCv(INSK[c],u,j)),q=INST[c]?Math.max(0,Math.min(1,(u-INST[c][0])/(INST[c][1]-INST[c][0]))):0;
vm.position.x+=o[0];vm.position.y+=o[1];vm.position.z+=o[2];P.ox=o[0];P.oy=o[1];vm.rotation.x+=o[3];vm.rotation.y+=o[4];vm.rotation.z+=o[5];P.orr=[o[3],o[4],o[5]];if(q){gi.position.y=INST[c][2]*4*q*(1-q);gi.rotation.x=q<1?INST[c][3]*6.283*q:0}}
function reload(){const w=W[P.cur],a=P.am[P.cur];if(w.melee||P.rl>0||a.m>=mg(P.cur)||a.r<=0)return;P.rl=w.zoom?2.5:1.6;SFX.reload()}
function pUpdate(dt){const w=W[P.cur],a=P.am[P.cur];Mf=(K[KB.fire]||V.fire)?1:0;Mr=(K[KB.aim]||V.aim)?1:0;P.cr=(K[KB.crouch]||V.cr||(KB.crouch=='KeyC'&&K.ControlLeft))?1:0;P.eye+=((P.dead?.4:P.cr?1.15:1.65)-P.eye)*Math.min(1,dt*12);
/* faca na mão: anda e corre 20% mais rápido (não vale no paraquedas) */const fk=w.melee&&!P.air?1.2:1;
ads=Mr&&!P.rl&&!w.melee&&!w.util&&!P.dead?1:0;const sp=((K[KB.run]||V.run)&&!P.cr&&!ads?6.5:4.2)*(P.cr?.55:1)*(ads?.7:1)*(P.use>0?.6:1)*fk;
const f=(K[KB.fwd]?1:0)-(K[KB.back]?1:0)+V.jy,s=(K[KB.right]?1:0)-(K[KB.left]?1:0)+V.jx;let dx=0,dz=0;P.moving=!!(f||s);
if(!(G.freeze>0)&&!P.dead){const l=Math.max(1,Math.hypot(f,s));dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)/l*sp*dt;dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)/l*sp*dt;if((K[KB.jump]||V.jump)&&P.gr)P.vy=7.5}
else P.moving=false;if(P.air)airP(dt,dx,dz);else mv(P,dx,dz,dt);
if(G.mode=='tac'){const bo=G.bomb,can=P.team==1&&!P.dead&&!(G.freeze>0)&&!(G.rdone>0)&&!bo.on&&P.gr&&inSite(P.p)>=0,cdf=P.team==2&&!P.dead&&bo.on&&!(G.rdone>0)&&P.p.distanceTo(bo.p)<2.5;
if(can){if((K[KB.act]||V.act)&&!P.moving){G.plp=(G.plp||0)+dt;$('pb').textContent='Plantando... '+Math.min(100,G.plp/3.5*100|0)+'%';if(G.plp>=3.5){if(ONL.on&&ONL.role=='guest')onlSend({t:'plant',p:[P.p.x,P.p.y,P.p.z]});else plantBomb(P.p,P);P.money+=300;G.plp=0;$('pb').textContent=''}}else{G.plp=0;$('pb').textContent='Segure '+kn(KB.act)+' parado para plantar a bomba'}}else if(cdf){if((K[KB.act]||V.act)&&!P.moving){G.dfp=(G.dfp||0)+dt;$('pb').textContent='Desarmando... '+Math.min(100,G.dfp/5*100|0)+'%';if(G.dfp>=5){G.dfp=0;$('pb').textContent='';if(ONL.on&&ONL.role=='guest')onlSend({t:'defuse'});else bo.dz=1}}else{G.dfp=0;$('pb').textContent='Segure '+kn(KB.act)+' parado para desarmar a bomba'}}else if(G.plp||G.dfp||$('pb').textContent){G.plp=0;G.dfp=0;$('pb').textContent=''}}
if(P.moving&&P.gr&&!P.cr){P.sd+=dt*fk;if(P.sd>((K[KB.run]||V.run)?.28:.42)){P.sd=0;SFX.step()}}
if(P.rl>0){P.rl-=dt;if(P.rl<=0){const n=Math.min(mg(P.cur)-a.m,a.r);a.m+=n;a.r-=n}}
P.cd-=dt;
if(w.cons){const full=w.cons=='h'?P.hp>=100:P.sh>=100;if(Mf&&!P.dead&&!P.air&&!full&&!(G.freeze>0)){P.use=(P.use||0)+dt;$('pb').textContent='Usando '+w.n+'... '+Math.min(100,P.use*100|0)+'%';if(P.use>=1){P.use=0;if(w.cons=='h')P.hp=Math.min(100,P.hp+50);else P.sh=Math.min(100,P.sh+50);tn(700,.15,'sine',.2);a.m--;if(a.m<=0){P.o[P.cur]=0;fallback()}$('pb').textContent=''}}else{if(P.use)$('pb').textContent='';P.use=0}}
if(Mf&&!w.cons&&!P.dead&&!P.air&&!(G.freeze>0)&&P.cd<=0&&P.rl<=0&&(w.auto||Mp)){
if(w.melee){P.cd=w.rate;P.kick=1;SFX.step();swing(P);const h=shoot(cam.position,fwd(),2.6,P);if(h.e){if(ONL.on&&ONL.role=='guest'){const ti=eid(h.e);if(ti)onlSend({t:'mel',id:ONL.me,tg:ti})}else dmg(h.e,w.dmg,P,0)}}
else if(w.util){P.cd=1;a.m--;throwUtil(w.util);if(a.m<=0){P.o[P.cur]=0;fallback()}}
else if(a.m<=0){P.cd=.3;tn(200,.05,'square',.1);reload()}
else{a.m--;P.cd=w.rate;const spr=sprd(w),up=P.up[P.cur]||{};
const o=cam.position.clone(),mz=cam.localToWorld(new V3(.2,-.15,-1)),dl=[];
for(let i=0;i<(w.pel||1);i++){const d=fwd();d.add(new V3(R()-.5,R()-.5,R()-.5).multiplyScalar(2*spr)).normalize();if(ONL.on)dl.push([d.x,d.y,d.z]);bullet(o,d,w.dmg,P,mz,up.r?(w.bn||1):0)}if(ONL.on)onlShot(o,mz,dl,P.cur,up.r?(w.bn||1):0);
pitch+=w.rec;P.rc+=w.rec;yaw+=(R()-.5)*w.rec*.9;P.kick=1;P.mf=.05;if(G.st)G.st.sh+=(w.pel||1);SFX.shot(w);vib(8)}}
Mp=0;const dr=Math.min(P.rc,dt*.12);pitch-=dr;P.rc-=dr;
pitch=Math.max(-1.5,Math.min(1.5,pitch));cam.position.set(P.p.x,P.p.y+P.eye,P.p.z);cam.rotation.set(pitch,yaw,0,'YXZ');specTick(dt);cam.updateMatrixWorld();if(G.mode=='br'&&sc.fog){sc.fog.near=P.air?250:40;sc.fog.far=P.air?1100:260}
{const u=P.up[P.cur],on=!!(u&&u.l&&!P.dead&&!P.air&&w.mvs!=null),bn=u&&u.r?(w.bn||1):0;LZ.l.visible=LZ.d.visible=on;LZ.l2.visible=false;
if(on){const pts=rpath(cam.localToWorld(new V3(.2,-.15,-.9)),fwd(),bn);LZ.l.geometry.dispose();LZ.l.geometry=new THREE.BufferGeometry().setFromPoints(pts.slice(0,2));LZ.d.position.copy(pts[pts.length-1]);
if(pts.length>2){LZ.l2.visible=true;LZ.l2.geometry.dispose();LZ.l2.geometry=new THREE.BufferGeometry().setFromPoints(pts.slice(1))}}}
if(S.aa&&(TOUCH||GPon)){const ah=shoot(cam.position,fwd(),80,P);P.aa=!!(ah.e&&!(P.team&&ah.e.team==P.team))}else P.aa=false;
$('cr').style.transform='translate(-50%,-50%) scale('+(1+sprd(w)*9).toFixed(2)+')';
const tf=ads?(w.zoom?S.fov/w.zoom:S.fov*.8):S.fov;cam.fov+=(tf-cam.fov)*Math.min(1,dt*14);cam.updateProjectionMatrix();
const sn=ads&&w.zoom;$('scope').style.display=sn?'block':'none';vm.visible=!sn&&!P.dead&&!P.air;
if(RBM.length){const tt=G.time||0;RBM.forEach(m=>{const a=m.__an;if(a=='rb')m.color.setHSL((tt*.25)%1,.9,.55);else if(a=='fire')m.color.setHSL(.02+.05*(Math.sin(tt*7)*.5+.5),1,.5);else m.color.setHSL(.4+.12*Math.sin(tt*1.5),.9,.55)})}P.kick=Math.max(0,P.kick-dt*8);P.mf-=dt;vm.mf.visible=P.mf>0;if(vm.mf.visible){vm.mf.rotation.z=(G.time||0)*97;vm.mf.scale.setScalar(.75+(((G.time||0)*131)%1)*.6)}
/* balanço da arma em 1ª pessoa: andar, correr, agachar, pular e golpe de faca */
if(P.ox||P.oy){vm.position.x-=P.ox;vm.position.y-=P.oy;P.ox=P.oy=0}if(P.orr){vm.rotation.x-=P.orr[0];vm.rotation.y-=P.orr[1];vm.rotation.z-=P.orr[2];P.orr=null}const rn=!!(K[KB.run]||V.run)&&P.moving&&P.gr&&!P.cr&&!ads&&!P.rl&&!P.dead,wk=P.moving&&P.gr&&!P.dead?1:0;P.bb=(P.bb||0)+((wk?(rn?1.8:1)*(P.cr?.6:1)*(ads?.25:1):0)-(P.bb||0))*Math.min(1,dt*8);P.bp=(P.bp||0)+dt*(rn?13:P.cr?6:9)*wk;
const jy=P.gr?0:Math.max(-.035,Math.min(.035,-P.vy*.005)),tx=(ads?0:.22)+Math.sin(P.bp)*.012*P.bb,ty=(ads?ARM[P.cur]&&ARM[P.cur].geo&&ARM[P.cur].ay||-.14:-.2)-Math.abs(Math.cos(P.bp))*.012*P.bb+jy-(P.cr&&!ads?.015:0);vm.position.x+=(tx-vm.position.x)*Math.min(1,dt*14);vm.position.y+=(ty-vm.position.y)*Math.min(1,dt*14);vm.position.z=-.45+(w.melee?0:P.kick*.07);
vm.rotation.x+=((P.rl>0?ARM[P.cur]&&ARM[P.cur].geo&&ARM[P.cur].rl||-.9:rn?-.12:0)-vm.rotation.x)*Math.min(1,dt*10);vm.rotation.y+=((rn?.55:0)-vm.rotation.y)*Math.min(1,dt*10);vm.rotation.z+=((rn?.25:P.cr&&!ads?.08:0)-vm.rotation.z)*Math.min(1,dt*10);
{const mt=(G.time||0)-(P.mt==null?-9:P.mt);if(w.melee&&mt>=0&&mt<.35){const u=mt/.35,f=(a,b,t)=>a+(b-a)*t*t*(3-2*t);let z,x,y,rx;if(u<.3){const t=u/.3;z=f(0,.09,t);x=f(0,.03,t);y=f(0,-.03,t);rx=f(0,.18,t)}else if(u<.5){const t=(u-.3)/.2;z=f(.09,-.34,t);x=f(.03,-.1,t);y=f(-.03,.05,t);rx=f(.18,vm.arm.b3?-.5:-.05,t)}else{const t=(u-.5)/.5;z=f(-.34,0,t);x=f(-.1,0,t);y=f(.05,0,t);rx=f(vm.arm.b3?-.5:-.05,0,t)}vm.position.z=-.45+z;vm.position.x+=x;vm.position.y+=y;P.ox=x;P.oy=y;vm.rotation.set(rx,0,0);if(P.ins!=null){vm.guns[P.iw].position.y=0;vm.guns[P.iw].rotation.x=0;P.ins=null}}else insAnim(w,ads)}
vm.guns.forEach((g,i)=>g.visible=i==P.cur);if(vm.arm.b3&&vm.arm.hi!==P.cur)handPose(vm.arm,P.cur);vm.mf.position.set(0,vm.guns[P.cur].my||.02,vm.guns[P.cur].mz)}
function bx(g,w,h,d,x,y,z,c,sk,rx){const m=LM(c),o=new THREE.Mesh(shg(new THREE.BoxGeometry(w,h,d)),m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;g.add(o);if(sk)g.sk.push(m);const ln=new THREE.Mesh(new THREE.BoxGeometry(w+.014,h+.014,d+.014),OM);ln.position.copy(o.position);ln.rotation.copy(o.rotation);ln.visible=!!S.ol;g.add(ln);OL.push(ln)}
function mkGun(i){const g=new THREE.Group(),B=(...a)=>bx(g,...a);g.sk=[];
const a3=arma(i,'hi',0xffffff);if(a3){a3.position.set(...ARM[i].p);if(ARM[i].r)a3.rotation.set(...ARM[i].r);g.add(a3);g.sk.push(a3.material);const mu=ARM[i].m||[.02,-.3];g.my=mu[0];g.mz=mu[1]}else{
if(i==0){B(.02,.07,.4,0,.02,-.25,0xdddddd);B(.04,.05,.16,0,0,0,0,1);g.mz=-.5}
if(i==1){B(.07,.08,.3,0,.04,-.1,0,1);B(.025,.025,.08,0,.04,-.3,0x111111);B(.06,.16,.07,0,-.07,.04,0x222222,0,.2);g.mz=-.35}
if(i==2){B(.08,.1,.45,0,0,-.1,0,1);B(.05,.22,.07,0,-.15,-.05,0x222222);B(.05,.12,.06,0,-.1,.12,0x222222);B(.03,.03,.15,0,.01,-.4,0x111111);g.mz=-.5}
if(i==3){B(.08,.1,.5,0,0,-.1,0,1);B(.09,.07,.3,0,-.01,-.5,0x6b4423);B(.03,.03,.25,0,.02,-.77,0x111111);B(.05,.24,.08,0,-.17,-.22,0x222222,0,.35);B(.06,.12,.3,0,-.02,.3,0x6b4423);g.mz=-.9}
if(i==4){B(.08,.11,.55,0,0,-.1,0,1);B(.04,.05,.22,0,.09,-.1,0x111111);B(.085,.085,.3,0,0,-.5,0x222222);B(.025,.025,.2,0,.01,-.72,0x111111);B(.05,.2,.07,0,-.15,-.1,0x111111);B(.06,.1,.25,0,-.02,.3,0x222222);g.mz=-.85}
if(i==5){B(.07,.09,.7,0,0,-.1,0,1);B(.025,.025,.6,0,.01,-.8,0x111111);B(.055,.06,.32,0,.11,-.15,0x111111);B(.06,.06,.03,0,.11,-.33,0x66ccff);B(.07,.12,.35,0,-.03,.38,0,1);g.mz=-1.1}
if(i==6){B(.04,.04,.7,0,.03,-.45,0x222222);B(.04,.04,.6,0,-.02,-.4,0x222222);B(.075,.06,.16,0,-.02,-.4,0x6b4423);B(.07,.09,.3,0,0,0,0,1);B(.06,.11,.3,0,-.03,.3,0x6b4423);g.mz=-.85}
if(i==7){B(.07,.07,.16,0,0,-.1,0x777777);B(.045,.03,.05,0,.05,-.1,0x333333);g.mz=-.3}
if(i==8){B(.08,.09,.34,0,.04,-.12,0,1);B(.03,.03,.1,0,.045,-.34,0x111111);B(.065,.17,.08,0,-.08,.05,0x222222,0,.2);g.mz=-.42}
if(i==9){B(.09,.1,.4,0,0,-.1,0,1);B(.05,.2,.06,0,-.14,-.2,0x222222);B(.04,.1,.05,0,-.08,-.32,0x222222);B(.03,.03,.18,0,.01,-.42,0x111111);B(.05,.12,.06,0,-.1,.12,0x222222);g.mz=-.52}
if(i==10){B(.09,.12,.6,0,0,0,0,1);B(.04,.06,.25,0,.1,-.05,0x111111);B(.05,.18,.07,0,-.13,.1,0x222222);B(.025,.025,.2,0,.02,-.38,0x111111);B(.05,.12,.06,0,-.1,.2,0x222222);g.mz=-.5}
if(i==11){B(.1,.13,.65,0,0,-.1,0,1);B(.12,.14,.16,0,-.14,-.05,0x3a3f2a);B(.035,.035,.35,0,.02,-.6,0x111111);B(.02,.1,.02,-.03,-.1,-.7,0x111111);B(.06,.12,.3,0,-.02,.35,0x222222);B(.04,.05,.2,0,.1,-.1,0x111111);g.mz=-.82}
if(i==12){B(.06,.09,.7,0,0,-.1,0,1);B(.025,.025,.5,0,.01,-.75,0x111111);B(.05,.055,.22,0,.1,-.12,0x111111);B(.05,.1,.35,0,-.03,.38,0x6b4423);B(.05,.16,.07,0,-.12,0,0x222222);g.mz=-1}
if(i==13){B(.09,.11,.5,0,0,-.1,0,1);B(.045,.045,.5,0,.03,-.55,0x222222);B(.1,.1,.1,0,-.1,-.05,0x222222);B(.06,.1,.28,0,-.02,.32,0x6b4423);g.mz=-.82}
if(i==14){B(.1,.12,.1,0,0,-.1,0x3d5a2f);B(.02,.04,.1,.05,.07,-.1,0x888888);g.mz=-.3}
if(i==15){B(.06,.06,.18,0,0,-.1,0xcccccc);B(.04,.03,.04,0,.05,-.1,0x333333);g.mz=-.3}
if(i==16){B(.14,.1,.2,0,0,-.12,0xffffff);B(.08,.02,.02,0,.052,-.12,0xdd2222);B(.02,.02,.08,0,.052,-.12,0xdd2222);g.mz=-.3}
if(i==17){B(.12,.04,.2,0,0,-.12,0x3399ff);B(.08,.06,.1,0,.03,-.12,0x66ccff);g.mz=-.3}
if(i==18){B(.07,.08,.28,0,.04,-.1,0,1);B(.06,.15,.07,0,-.07,.04,0x222222,0,.15);g.mz=-.3}
if(i==19){B(.07,.09,.3,0,.04,-.1,0,1);B(.1,.1,.1,0,.03,-.05,0x555555);B(.03,.03,.3,0,.04,-.35,0x222222);B(.06,.15,.07,0,-.07,.05,0x4a2f1a,0,.2);g.mz=-.52}
if(i==20){B(.08,.09,.34,0,0,-.08,0,1);B(.04,.2,.05,0,-.14,-.12,0x222222);B(.04,.04,.18,0,.02,-.3,0x111111);B(.04,.05,.2,0,0,.18,0x222222);g.mz=-.42}
if(i==21){B(.08,.11,.55,0,0,-.1,0,1);B(.05,.06,.3,0,-.01,-.55,0x333333);B(.03,.03,.2,0,.02,-.8,0x111111);B(.04,.05,.2,0,.09,-.1,0x111111);B(.05,.2,.07,0,-.15,-.12,0x222222);B(.06,.1,.28,0,-.02,.32,0x333333);g.mz=-.9}
if(i==22){B(.09,.12,.6,0,0,0,0,1);B(.045,.06,.2,0,.1,-.05,0x111111);B(.03,.03,.22,0,.02,-.4,0x111111);B(.05,.2,.07,0,-.14,.08,0x222222);g.mz=-.55}
if(i==23){B(.12,.12,.4,0,0,0,0,1);B(.03,.03,.5,-.04,-.03,-.45,0x222222);B(.03,.03,.5,.04,-.03,-.45,0x222222);B(.03,.03,.5,0,.04,-.45,0x222222);B(.16,.16,.06,0,0,-.2,0x333333);B(.1,.12,.12,0,-.16,.1,0x3a3f2a);g.mz=-.75}
if(i==24){B(.08,.1,.75,0,0,-.1,0,1);B(.035,.035,.65,0,.01,-.85,0x111111);B(.07,.07,.1,0,.01,-1.2,0x222222);B(.06,.065,.35,0,.12,-.12,0x111111);B(.07,.12,.35,0,-.03,.4,0,1);g.mz=-1.28}
if(i==25){B(.09,.12,.6,0,0,-.1,0,1);B(.03,.03,.3,0,.02,-.7,0xff2a2a);B(.1,.04,.5,0,.09,-.1,0x330000);B(.05,.2,.07,0,-.15,-.15,0xaa1111);B(.06,.1,.3,0,-.02,.32,0x330000);g.mz=-.9}
if(i==26){B(.09,.1,.4,0,0,-.1,0,1);B(.05,.22,.06,0,-.15,-.1,0xaa1111);B(.03,.03,.2,0,.01,-.4,0xff2a2a);B(.05,.12,.06,0,-.1,.12,0x330000);g.mz=-.55}
if(i==27){B(.07,.1,.8,0,0,-.1,0,1);B(.03,.03,.7,0,.01,-.9,0xff2a2a);B(.06,.07,.4,0,.12,-.12,0x330000);B(.07,.12,.35,0,-.03,.42,0x330000);g.mz=-1.3}
if(i==28){B(.09,.11,.5,0,0,-.1,0,1);B(.05,.05,.55,0,.04,-.55,0xaa1111);B(.05,.05,.55,0,-.04,-.55,0x330000);B(.06,.1,.3,0,-.02,.32,0x330000);g.mz=-.9}
if(i==29){B(.1,.06,.16,0,0,-.1,0x22d3ee);B(.04,.12,.04,0,.08,-.1,0x222222);g.mz=-.3}}
const sk=SKN[INV.eq[i]||0];g.sk.forEach(m=>{m.color.setHex(a3&&sk==SKN[0]&&ARM[i].c||sk.c);if(sk.r>=2){m.emissive.setHex(sk.c);m.emissiveIntensity=sk.r>=4?.7:.3}});if(sk.an)g.sk.forEach(m=>{m.__an=sk.an;RBM.push(m)});return g}
function setup(){RBM=[];while(cam.children.length)cam.remove(cam.children[0]);const grp=new THREE.Group();grp.guns=W.map((w,i)=>{const g=mkGun(i);grp.add(g);return g});
const mf=new THREE.Group(),fm=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});for(let k=0;k<3;k++){const q=new THREE.Mesh(new THREE.PlaneGeometry(.2,.028),fm(0xffb030));q.rotation.z=k*1.047;mf.add(q)}const fc2=new THREE.Mesh(new THREE.PlaneGeometry(.07,.07),fm(0xfff4b0));mf.add(fc2);const fl=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.2),fm(0xffc850));fl.position.z=-.1;mf.add(fl);grp.add(mf);grp.mf=mf;const am=new THREE.Group(),ab=(w,h,d,x,y,z,c,rx)=>{const o=new THREE.Mesh(shg(new THREE.BoxGeometry(w,h,d)),LM(c));o.position.set(x,y,z);o.rotation.x=rx;am.add(o)};ab(.1,.1,.6,.05,-.24,.42,0x3a4f78,.42);ab(.075,.075,.12,.02,-.14,.12,0x2b3140,.2);const b3=arma('br','hi',0xffffff);if(b3){while(am.children.length)am.remove(am.children[0]);am.add(b3);am.b3=1;/* manga até o cotovelo, para o braço não acabar no ar no golpe de faca */const mg3=new THREE.Mesh(new THREE.CylinderGeometry(.1,.074,.5,14,1),new THREE.MeshLambertMaterial({color:0x2c608e}));mg3.position.set(0,.29,.49);mg3.rotation.x=1.104;am.add(mg3)}grp.add(am);grp.arm=am;grp.position.set(.22,-.2,-.45);cam.add(grp);vm=grp;sc.add(cam);LZ={l:new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(),new V3(0,0,-1)]),new THREE.LineBasicMaterial({color:0xff2020})),d:new THREE.Mesh(new THREE.SphereGeometry(.05,6,6),new THREE.MeshBasicMaterial({color:0xff2020}))};LZ.l.visible=LZ.d.visible=false;sc.add(LZ.l);sc.add(LZ.d);LZ.l2=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(),new V3(0,0,-1)]),new THREE.LineBasicMaterial({color:0xffa030}));LZ.l2.visible=false;sc.add(LZ.l2);Mf=0;Mr=0}
