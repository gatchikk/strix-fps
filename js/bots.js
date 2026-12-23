/* Strix FPS — IA dos bots */
/* ---------- IA dos bots ---------- */
function steer(b,mx,mz){const o=new V3(b.p.x,b.p.y+.5,b.p.z),fr=(x,z)=>wall(o,new V3(x,0,z),1.8)>=1.8;if(fr(mx,mz))return[mx,mz];
for(const a of [.7,-.7,1.4,-1.4,2.3]){const c=Math.cos(a),n=Math.sin(a),x=mx*c-mz*n,z=mx*n+mz*c;if(fr(x,z))return[x,z]}return[mx,mz]}
function pick(b){if(NAV)return navSnap(pick0(b));if(b.gl)return new V3(GX+(R()-.5)*30,0,GZ+(R()-.5)*30);let p;for(let i=0;i<6;i++){p=pick0(b);p.x=Math.max(-M+3,Math.min(M-3,p.x));p.z=Math.max(-M+3,Math.min(M-3,p.z));if(!Cs.some(c=>p.x>c.a-.8&&p.x<c.b+.8&&p.z>c.c-.8&&p.z<c.d+.8)&&!hzIn(p.x,p.z))break}return p}
function pick0(b){if(G.mode=='tac'&&G.bomb.on){const bo=G.bomb,k=b.team==2?3:16;return new V3(bo.p.x+(R()-.5)*k,0,bo.p.z+(R()-.5)*k)}if(G.mode=='tac'&&R()<(NAV?.9:.7)){if(R()<(b.team==1?(NAV?.85:.65):(NAV?.6:.4))){/* com grade de caminho o ataque vai junto para um site (G.sa) e cada defensor guarda o seu (b.ds) */const q=SITES[NAV?b.team==1?G.sa:b.ds:R()<.5?0:1],k=NAV&&b.team==2?16:8;return new V3(q[0]+(R()-.5)*k,0,q[1]+(R()-.5)*k)}let best=null,bd=1e9;for(const e of [P,...Bots]){if(e.dead||e.team==b.team)continue;const d=b.p.distanceTo(e.p);if(d<bd){bd=d;best=e}}if(best)return new V3(best.p.x+(R()-.5)*10,0,best.p.z+(R()-.5)*10)}if(G.mode=='br'&&!b.gl&&brAlive()<=4){let best=null,bd=1e9;for(const e of [P,...Bots]){if(e===b||e.dead||e.gl||e.air)continue;const d=b.p.distanceTo(e.p);if(d<bd){bd=d;best=e}}if(best)return new V3(best.p.x+(R()-.5)*16,0,best.p.z+(R()-.5)*16)}
if(G.mode=='br'){const z=G.z,lim=(z.t>ZS[z.s].w-8?Math.min(z.r,ZS[z.s].r):z.r)-8;if(Math.hypot(b.p.x,b.p.z)>lim)return new V3((R()-.5)*20,0,(R()-.5)*20);
if(R()<.9){let best=null,bd=120;for(const c of Chests)if(!c.open&&!c.nb){const d=b.p.distanceTo(c.p);if(d<bd&&Math.hypot(c.p.x,c.p.z)<lim){bd=d;best=c}}if(best)return new V3(best.p.x+(R()-.5)*1.2,0,best.p.z+1.3)}
if(R()<.5){let best=null,bd=45;for(const it of Items){if(it.dead)continue;const w=W[it.i];if(it.k=='w'&&(w.util||!(w.price>W[b.w].price)))continue;if(it.k=='a')continue;const d=b.p.distanceTo(it.p);if(d<bd){bd=d;best=it}}if(best)return best.p.clone().setY(0)}}
if(R()<.6&&Cs.length>5){const c=Cs[R()*(Cs.length-(G.gn||0))|0];return new V3(c.a-1.5+R()*(c.b-c.a+3),0,c.c-1.5+R()*(c.d-c.c+3))}return rp()}
function botAI(b,dt){if(b.rem)return;if(b.dead)return;if(b.air){airTick(b,dt);return}const sk=S.diff,big=G.mode=='br';b.cd-=dt;b.tt-=dt;if(b.blind>0){b.blind-=dt;b.tg=null;b.seen=0;b.tt=.2}
let zf=0;if(big&&!b.gl){const z=G.z,dc=Math.hypot(b.p.x,b.p.z),lim=(z.t>ZS[z.s].w-8?Math.min(z.r,ZS[z.s].r):z.r)-5;zf=dc>lim?1:0}
let hzv=null;if(big&&G.hz&&!b.gl)for(const h of G.hz){if(h.t<h.warn-3)continue;if(Math.hypot(b.p.x-h.x,b.p.z-h.z)<h.r+5){hzv=h;break}}
if(b.tt<=0){b.tt=.25+R()*.1;let best=null,bd=1e9;const o=new V3(b.p.x,b.p.y+1.6,b.p.z);
for(const e of [P,...Bots]){if(e===b||e.dead||e.ghost||(b.team&&e.team==b.team))continue;const d=b.p.distanceTo(e.p)*(e===b.tg?.6:1);if(d>(big?(W[b.w].price>0?50:28)*brSee(e):G.mode=='tac'?75:55)||d>=bd||(big&&b.lt!=null&&(G.time||0)-b.lt<8&&d>9))continue;
const t=new V3(e.p.x,e.p.y+1.3,e.p.z),dir=t.clone().sub(o),L=dir.length();dir.normalize();if(los(o,dir,L)){best=e;bd=d}}
if(best){if(b.tg!==best){b.react=(.45+R()*.35)/sk;b.aimT=0}b.tg=best;b.seen=2}else{b.seen-=.25;if(b.seen<=0)b.tg=null}}
const w=W[b.w];if(b.rl>0){b.rl-=dt;if(b.rl<=0)b.ammo=w.mag}else if(b.ammo<=0)b.rl=2;
const low=b.hp<35||b.rl>0;let mx=0,mz=0,sp=3.2,nv=null;
if(b.tg&&!b.tg.dead){const t=b.tg,dx=t.p.x-b.p.x,dz=t.p.z-b.p.z,d=Math.hypot(dx,dz)||1,nx=dx/d,nz=dz/d;b.yaw=Math.atan2(dx,dz);b.pl=0;b.df=0;b.bz=0;
b.st2-=dt;if(b.st2<=0){b.sd=R()<.5?1:-1;b.st2=.5+R();b.cr=R()<.25&&!low?1:0}
if(b.hp<35){mx=-nx;mz=-nz;sp=4.2;b.cr=0}else{const f=d>25?.8:d<8?-.6:0;mx=-nz*b.sd+nx*f;mz=nx*b.sd+nz*f}
if(zf){let tx=0,tz=0;const q=bldOf(b.p);if(q){const t=exitT(b,q);tx=t[0];tz=t[1]}const ddx=tx-b.p.x,ddz=tz-b.p.z,dc=Math.hypot(ddx,ddz)||1;mx=ddx/dc;mz=ddz/dc;sp=4.4;b.cr=0}
b.react-=dt;
if(b.react<=0&&b.cd<=0&&b.rl<=0&&d<(big?(W[b.w].price>0?38:22):60)){b.cd=w.rate*(1.5+R())/Math.min(sk,1.3);b.ammo--;if(w.melee)swing(b);const err=Math.max(.012,.1-b.aimT*.02)/sk,o=new V3(b.p.x,b.p.y+1.6,b.p.z),tg=new V3(t.p.x,t.p.y+1.3,t.p.z);
for(let i=0;i<(w.pel||1);i++){const dir=tg.clone().sub(o).normalize();dir.x+=(R()-.5)*2*err;dir.y+=(R()-.5)*2*err;dir.z+=(R()-.5)*2*err;dir.normalize();
bullet(o,dir,w.dmg*(big?.55:.7),b,o,0);if(ONL.on)(b.dl=b.dl||[]).push([dir.x,dir.y,dir.z])}if(ONL.on&&b.dl){onlSend({t:'shot',id:b.nid,o:[o.x,o.y,o.z],m:[o.x,o.y,o.z],d:b.dl,w:b.w,r:0});b.dl=null}
b.aimT+=.4;const dp=b.p.distanceTo(P.p);if(dp<50)SFX.shot(w,.35*(1-dp/50))}}
else{if(G.mode!='br'&&b.hp<60&&b.seen<=0){b.heal+=dt;if(b.heal>2.5){b.hp=Math.min(100,b.hp+35);b.heal=0}}
if(zf&&(!b.zt||b.zt<=0)){b.wp=new V3((R()-.5)*30,0,(R()-.5)*30);b.zt=1;b.lw=1e9}b.zt=(b.zt||0)-dt;
if(!b.wp||b.p.distanceTo(b.wp)<2||b.stk>=2){b.wp=pick(b);b.stk=0;b.lw=1e9}
if(G.mode=='br'){const q=bldOf(b.p);if(q){const inw=b.wp&&Math.abs(b.wp.x-q.x)<q.hw&&Math.abs(b.wp.z-q.z)<q.hd;if(!inw){const t=exitT(b,q);b.wp=new V3(t[0],0,t[1]);b.lw=1e9;b.stk=0}}else b.ex=null}
if(NAV)nv=navIr(b,dt);const to=nv||b.wp,dx=to.x-b.p.x,dz=to.z-b.p.z,d=Math.hypot(dx,dz)||1;mx=dx/d;mz=dz/d;b.yaw=Math.atan2(dx,dz);b.cr=0;
let bz=0;const bo=G.bomb;if(G.mode=='tac'&&bo){
if(b.team==1&&!bo.on&&inSite(b.p)>=0){b.pl=(b.pl||0)+dt;bz=1;if(b.pl>3.5){plantBomb(b.p,b);b.pl=0}}else b.pl=0;
if(b.team==2&&bo.on){if(b.p.distanceTo(bo.p)<2.5){b.df=(b.df||0)+dt;bz=1}else{b.df=0;b.wp=bo.p}}else b.df=0}
if(G.mode=='br'&&!zf){let ch=null,cd=2.3;for(const c of Chests)if(!c.open&&Math.abs(c.p.y-b.p.y)<3){const d=Math.hypot(c.p.x-b.p.x,c.p.z-b.p.z);if(d<cd){cd=d;ch=c}}if(ch){ch.pr+=dt;ch.act=1;bz=1}
else if(b.seen<=0&&((b.hp<55&&b.kit>0)||(b.sh<50&&b.shd>0&&b.hp>=30))){b.use+=dt;bz=1;if(b.use>=1){b.use=0;if(b.hp<55&&b.kit>0){b.kit--;b.hp=Math.min(100,b.hp+50)}else{b.shd--;b.sh=Math.min(100,b.sh+50)}}}else b.use=0}
if(zf)sp=4.4;
b.bz=bz;if(bz){mx=0;mz=0}}
if(hzv){const ax=b.p.x-hzv.x,az=b.p.z-hzv.z,al=Math.hypot(ax,az)||1;mx=ax/al;mz=az/al;sp=4.8;b.cr=0;b.bz=0}
b.sc+=dt;if(b.sc>.5){const dw=nv?b.nd:b.wp?b.p.distanceTo(b.wp):0;if(!b.bz&&(b.p.distanceTo(b.last)<.3||(!b.tg&&b.lw-dw<.35))){b.stk++;b.sd*=-1;if(b.gr)b.vy=7}else b.stk=0;b.last.copy(b.p);b.lw=dw;b.sc=0}
const L2=Math.hypot(mx,mz);if(L2){mx/=L2;mz/=L2;b.stT-=dt;if(nv){b.sv=[mx,mz];b.stT=0}else if(b.stT<=0){b.stT=.15;b.sv=steer(b,mx,mz)}const k=sp*dt*(b.cr?.55:1);mv(b,b.sv[0]*k,b.sv[1]*k,dt)}else mv(b,0,0,dt);
b.mesh.position.copy(b.p);b.mesh.rotation.y=b.yaw}
