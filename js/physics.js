/* Strix FPS — física e raios */
/* ---------- física e raios ---------- */
function mv(e,dx,dz,dt){e.p.x+=dx;e.p.z+=dz;let gr=0;e.hit=0;
for(const c of Cs){if(e.p.x>c.a-e.r&&e.p.x<c.b+e.r&&e.p.z>c.c-e.r&&e.p.z<c.d+e.r){if(e.p.y>=c.h-.5){gr=Math.max(gr,c.h);continue}
const l=e.p.x-(c.a-e.r),r=c.b+e.r-e.p.x,t=e.p.z-(c.c-e.r),b=c.d+e.r-e.p.z,m=Math.min(l,r,t,b);
if(m==l)e.p.x=c.a-e.r;else if(m==r)e.p.x=c.b+e.r;else if(m==t)e.p.z=c.c-e.r;else e.p.z=c.d+e.r;e.hit=1}}
e.vy-=22*dt;e.p.y+=e.vy*dt;if(e.p.y<=gr){e.p.y=gr;e.vy=0;e.gr=1}else e.gr=0}
function rbx(o,d,x0,x1,y0,y1,z0,z1){let t0=0,t1=1e9;const a=[o.x,o.y,o.z],b=[d.x,d.y,d.z],lo=[x0,y0,z0],hi=[x1,y1,z1];
for(let i=0;i<3;i++){if(Math.abs(b[i])<1e-8){if(a[i]<lo[i]||a[i]>hi[i])return 1e9}else{let u=(lo[i]-a[i])/b[i],v=(hi[i]-a[i])/b[i];if(u>v){const q=u;u=v;v=q}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return 1e9}}return t0}
function wall(o,d,max){let t=max;for(const c of Cs){const h=rbx(o,d,c.a,c.b,0,c.h,c.c,c.d);if(h<t)t=h}return t}
function rsph(o,d,c,r){const x=c.x-o.x,y=c.y-o.y,z=c.z-o.z,b=x*d.x+y*d.y+z*d.z;if(b<0)return 1e9;const q=x*x+y*y+z*z-b*b;if(q>r*r)return 1e9;return b-Math.sqrt(r*r-q)}
const ents=()=>G&&G.gb?[P,...Bots,...Tg,G.gb]:[P,...Bots,...Tg];
function shoot(o,d,max,ign,um){let res={t:max,w:0};for(const c of Cs){const h=rbx(o,d,c.a,c.b,0,c.h,c.c,c.d);if(h<res.t)res={t:h,w:1,c}}
if(d.y<-1e-6){const ft=-o.y/d.y;if(ft>0&&ft<res.t)res={t:ft,w:2}}
for(const e of ents()){if(e===ign||e.dead||e.ghost)continue;
const hh=e.cr?1.2:1.62,h=rsph(o,d,new V3(e.p.x,e.p.y+hh,e.p.z),.22);if(h<res.t)res={t:h,e,head:1};
const b=rbx(o,d,e.p.x-.35,e.p.x+.35,e.p.y,e.p.y+(e.cr?1.1:1.4),e.p.z-.35,e.p.z+.35);if(b<res.t)res={t:b,e,head:0}}
if(um)for(const s of Sm){const h=rsph(o,d,s.p,.4);if(h<res.t)res={t:h,u:s}}return res}
function los(o,d,L){if(wall(o,d,L)<L-.1)return 0;for(const c of Cl){const ce=new V3(c.p.x,1.5,c.p.z);if(o.distanceTo(ce)<c.r||rsph(o,d,ce,c.r)<L)return 0}return 1}
function throwUtil(k){const p=cam.localToWorld(new V3(.2,-.1,-.6)),v=fwd().multiplyScalar(15).add(new V3(0,4,0));if(ONL.on)onlSend({t:'ut',id:ONL.me,k,p:[p.x,p.y,p.z],v:[v.x,v.y,v.z]});mkUt(k,p,v,P)}
function mkUt(k,p,v,by){const m=arma({s:7,f:14,b:15,x:29}[k],'lo',0xffffff)||new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshLambertMaterial({color:{s:0x888888,f:0x3d5a2f,b:0xdddddd,x:0x22d3ee}[k]}));if(m.material.map)m.scale.setScalar(1.7);m.position.copy(p);sc.add(m);Sm.push({m,p,v,t:{s:1.6,f:1.8,b:1.3,x:1.2}[k],k,by});tn(300,.1,'square',.1)}
function hitUtil(s,d,dm){const sp=Math.min(40,14+dm*.3);s.v.addScaledVector(d,sp);s.v.y=Math.max(s.v.y,0)+6;const L=s.v.length();if(L>46)s.v.multiplyScalar(46/L);
s.t=Math.min(s.t+.4,2.6);tn(700,.06,'square',.1);const f=new THREE.Mesh(new THREE.SphereGeometry(.35,8,6),new THREE.MeshBasicMaterial({color:0xfff2a0,transparent:true,opacity:.9}));f.position.copy(s.p);sc.add(f);FX.push({m:f,t:.15,sz:1.4})}
function fragBoom(p,s){SFX.boom('gren',Math.max(.3,1-Math.hypot(P.p.x-p.x,P.p.z-p.z)/70));boomFX(p,12);const e=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshBasicMaterial({color:0xff9a30,transparent:true,opacity:.8}));e.position.copy(p);sc.add(e);FX.push({m:e,t:.9,sz:7});const o=p.clone().setY(Math.max(p.y,.3)+.3);
for(const x of [P,...Bots,...Tg]){if(x.dead)continue;const c=new V3(x.p.x,x.p.y+1,x.p.z),L=c.distanceTo(o);if(L>8)continue;if(wall(o,c.clone().sub(o).normalize(),L)<L-.2)continue;dmg(x,Math.round(130*(1-L/8)),s.by,0)}}
function flashPop(p){ns(.4,.5,3000);tn(1800,.15,'square',.2);const o=p.clone().setY(Math.max(p.y,.3)+.3);
for(const b of Bots){if(b.dead)continue;const c=new V3(b.p.x,b.p.y+1.3,b.p.z),L=c.distanceTo(o);if(L>30)continue;const d=c.clone().sub(o).normalize();if(los(o,d,L))b.blind=2+(1-L/30)*3}
if(!P.dead){const c=cam.position,L=c.distanceTo(o);if(L<35){const d=c.clone().sub(o).normalize();if(los(o,d,L)){const v=d.clone().multiplyScalar(-1),f=fwd(),dp=Math.max(-1,Math.min(1,f.x*v.x+f.y*v.y+f.z*v.z));G.fl=Math.max(G.fl||0,.6+Math.max(0,(dp+.35)/1.35)*(1-L/35)*3.2);tn(3200,1.5,'sine',.15,1)}}}}
function give(i){const w=W[i],st=w.util||w.cons;if(!st&&i){W.forEach((x,j)=>{if(j!=i&&P.o[j]&&x.slot==w.slot){P.o[j]=0;P.up[j]=null}})}
if(st){const c=P.o[i]?P.am[i].m:0;P.am[i]={m:Math.min(w.max,c+1),r:0}}else{P.am[i]={m:mg(i),r:w.res};P.cur=i}P.o[i]=1;P.rl=0}
const selS=k=>{const i=W.findIndex((w,j)=>P.o[j]&&w.slot==k);if(i>=0)sel(i)},fallback=()=>{const i=[3,2,1].map(k=>W.findIndex((w,j)=>P.o[j]&&w.slot==k)).find(j=>j>=0);P.cur=i>=0?i:0};
function popSmoke(p){const g=new THREE.Group();for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(2+R(),10,8),new THREE.MeshBasicMaterial({color:0xcfd4da,transparent:true,opacity:.92}));m.position.set((R()-.5)*3.5,1+R()*2,(R()-.5)*3.5);g.add(m)}g.position.set(p.x,0,p.z);sc.add(g);Cl.push({p:new V3(p.x,0,p.z),r:4,t:16,g});ns(.6,.3,500)}
function smokeTick(dt){for(let i=Sm.length-1;i>=0;i--){const s=Sm[i];s.t-=dt;s.v.y-=20*dt;const n=s.p.clone().addScaledVector(s.v,dt);
if(n.y<.15){n.y=.15;s.v.set(0,0,0)}else for(const c of Cs)if(n.x>c.a&&n.x<c.b&&n.z>c.c&&n.z<c.d&&n.y<c.h){if(s.p.y>=c.h){n.y=c.h;s.v.set(0,0,0)}else{n.copy(s.p);s.v.x*=-.3;s.v.z*=-.3}break}
s.p.copy(n);s.m.position.copy(n);if(s.v.lengthSq()>1){s.m.rotation.x-=dt*9;s.m.rotation.z+=dt*4}if(s.t<=0){sc.remove(s.m);Sm.splice(i,1);({s:popSmoke,f:fragBoom,b:flashPop,x:scanPop})[s.k](s.p,s)}}
for(let i=Cl.length-1;i>=0;i--){const c=Cl[i];c.t-=dt;if(c.t<3)c.g.children.forEach(m=>m.material.opacity=.92*Math.max(0,c.t/3));if(c.t<=0){sc.remove(c.g);Cl.splice(i,1)}}}
function sprd(w){if(w.mvs==null)return 0;const u=P.up[P.cur]||{},mf=!P.gr?2.5:P.moving?((K[KB.run]||V.run)?1.6:1):0;let sp=w.bs*(ads?.8:1)+w.mvs*mf*(P.cr?.6:1)*(ads?.6:1);if(u.l)sp*=.7;if(w.zoom&&!ads)sp+=.04;return sp}
function rpath(m,d,bn){const pts=[m];let oo=cam.position.clone(),od=d.clone();for(let k=0;k<=bn;k++){const h=shoot(oo,od,k?60:80,P),e=oo.clone().addScaledVector(od,Math.min(h.t,80));pts.push(e);if(h.e||!h.w||k==bn)break;const n=nrm(h,oo,od),dp=od.x*n.x+od.y*n.y+od.z*n.z;od.set(od.x-2*dp*n.x,od.y-2*dp*n.y,od.z-2*dp*n.z).normalize();oo=e.clone().addScaledVector(n,.05)}return pts}
function nrm(h,o,d){if(h.w==2)return new V3(0,1,0);const c=h.c,p=o.clone().addScaledVector(d,h.t),q=[[Math.abs(p.x-c.a),-1,0,0],[Math.abs(p.x-c.b),1,0,0],[Math.abs(p.z-c.c),0,0,-1],[Math.abs(p.z-c.d),0,0,1],[Math.abs(p.y-c.h),0,1,0]];q.sort((a,b)=>a[0]-b[0]);return new V3(q[0][1],q[0][2],q[0][3])}
function mark(p,n){const m=new THREE.Mesh(new THREE.PlaneGeometry(.14,.14),new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));m.position.copy(p).addScaledVector(n,.015);m.lookAt(p.clone().add(n));sc.add(m);Mk.push({m,t:25});if(Mk.length>110){const o=Mk.shift();sc.remove(o.m)}}
function marksTick(dt){for(let i=Mk.length-1;i>=0;i--){const k=Mk[i];k.t-=dt;if(k.t<3)k.m.material.opacity=.85*Math.max(0,k.t/3);if(k.t<=0){sc.remove(k.m);Mk.splice(i,1)}}}
function bullet(o,d,dm,by,st,rico){let oo=o.clone(),od=d.clone();if(by!==P)mflash(st);for(let k=0;k<=rico;k++){const h=shoot(oo,od,k?80:200,by,by===P),e=oo.clone().addScaledVector(od,Math.min(h.t,200));tracer(k?oo:st,e,k?0xff9955:by===P?0xffee88:0xff8855);
if(h.u){hitUtil(h.u,od,dm);return}if(h.e){spark(e,od.clone().negate(),h.e.isT?0xffffff:0xff5a4a,h.e.isT?3:5);if(!h.e.isT||by===P)dmg(h.e,dm,by,h.head);return}if(!h.w)return;const n=nrm(h,oo,od);mark(e,n);spark(e,n,0xffe6a0,5);dust(e,n);const dp=od.x*n.x+od.y*n.y+od.z*n.z;od.set(od.x-2*dp*n.x,od.y-2*dp*n.y,od.z-2*dp*n.z).normalize();oo=e.clone().addScaledVector(n,.05);dm*=.6}}
function tracer(a,b,c=0xffee88){const d=b.clone().sub(a),L=d.length();if(L<.5)return;const l=new THREE.Mesh(TG,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));l.position.copy(a).addScaledVector(d,.5);l.scale.set(.03,.03,L);l.lookAt(b);sc.add(l);Tr.push({l,t:.08})}
