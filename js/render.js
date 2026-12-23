/* Strix FPS — Three.js, céu, partículas, construção dos mapas */
/* ---------- three ---------- */
const rd=new THREE.WebGLRenderer({antialias:true});rd.setPixelRatio(Math.min(devicePixelRatio,1.5));rd.setSize(innerWidth,innerHeight);document.body.prepend(rd.domElement);
const cam=new THREE.PerspectiveCamera(85,innerWidth/innerHeight,.1,400),OM=new THREE.MeshBasicMaterial({color:0,side:THREE.BackSide});
addEventListener('resize',()=>{rd.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();setU();if(TOUCH&&G&&!G.over&&locked&&innerHeight>innerWidth)unlockPtr()});
let BLD=[],SCN=[],Chests=[],Items=[],CP=[],TOUCH=false,GPon=0,GPt=0,wk='',U=1,Mk=[],LZ=null,OL=[],FX=[],RBM=[],fc=0,fa=0,Sm=[],Cl=[],sc,G,P,M,Cs=[],Bots=[],Tg=[],Loot=[],Tr=[],H=[],vm,yaw=0,pitch=0,ads=0,locked=0,Mf=0,Mp=0,Mr=0,lt=0,mt=0;const K={};
/* ---------- visual: sombreamento em bloco, céu, partículas ---------- */
let SKY=null,SUN=null,CLD=[],PT=[];const ZV=new THREE.Vector3(),PG=new THREE.BoxGeometry(1,1,1),TG=new THREE.BoxGeometry(1,1,1);
function shg(g){const p=g.attributes.position,n=g.attributes.normal,h=g.parameters.height,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const ny=n.getY(i),f=ny>.5?1:ny<-.5?.5:.72+.24*((p.getY(i)+h/2)/h);c[i*3]=c[i*3+1]=c[i*3+2]=f}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g}
const LM=c=>new THREE.MeshLambertMaterial({color:c,vertexColors:true});
function ckTex(a,b){const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.fillStyle=a;x.fillRect(0,0,64,64);x.fillStyle=b;x.fillRect(0,0,32,32);x.fillRect(32,32,32,32);x.fillStyle='rgba(0,0,0,.05)';x.fillRect(0,0,64,1);x.fillRect(0,32,64,1);x.fillRect(0,0,1,64);x.fillRect(32,0,1,64);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(M/4,M/4);t.anisotropy=Math.min(4,rd.capabilities.getMaxAnisotropy());return t}
function mkSky(){const R0=300,sg=new THREE.SphereGeometry(R0,18,12),pa=sg.attributes.position,cl=new Float32Array(pa.count*3),zc=new THREE.Color(0x3f8fe6),hc=new THREE.Color(0xd9eefb),t=new THREE.Color();
for(let i=0;i<pa.count;i++){const y=pa.getY(i)/R0;t.copy(hc).lerp(zc,Math.pow(Math.max(0,y),.55));cl[i*3]=t.r;cl[i*3+1]=t.g;cl[i*3+2]=t.b}sg.setAttribute('color',new THREE.BufferAttribute(cl,3));
SKY=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));SKY.renderOrder=-2;SKY.frustumCulled=false;sc.add(SKY);
const sun=new THREE.Mesh(new THREE.BoxGeometry(30,30,4),new THREE.MeshBasicMaterial({color:0xfff7c8,fog:false,depthWrite:false}));sun.position.set(.45,.62,.3).normalize().multiplyScalar(R0*.93);sun.lookAt(0,0,0);SKY.add(sun);
const ha=new THREE.Mesh(new THREE.BoxGeometry(58,58,3),new THREE.MeshBasicMaterial({color:0xfff2b0,fog:false,transparent:true,opacity:.22,depthWrite:false}));ha.position.copy(sun.position).multiplyScalar(1.01);ha.quaternion.copy(sun.quaternion);SKY.add(ha);
nuvens()}
function nuvens(){CLD=[];for(let i=0;i<12;i++){const g=new THREE.Group(),n=3+(R()*3|0);for(let k=0;k<n;k++){const bw=12+R()*14,bh=3.5+R()*3,bd=8+R()*7,px=(k-n/2)*9+R()*4,pz=(R()-.5)*8,py=R()*2.5,b=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));b.position.set(px,py+.9,pz);const b2=new THREE.Mesh(new THREE.BoxGeometry(bw,bh*.45,bd),new THREE.MeshBasicMaterial({color:0xc9dbef,fog:false}));b2.position.set(px,py-bh*.5+.4,pz);g.add(b,b2)}
const a=R()*6.283,r=70+R()*160;g.position.set(Math.cos(a)*r,75+R()*45,Math.sin(a)*r);g.userData.v=1.2+R()*2;sc.add(g);CLD.push(g)}}
function cloudTick(dt){for(const g of CLD){g.position.x+=g.userData.v*dt;if(g.position.x>250)g.position.x=-250}}
function visTick(){if(SKY)SKY.position.copy(cam.position);if(SUN){const q=cam.parent?cam.position:ZV;SUN.target.position.set(q.x,0,q.z);const o=SUN.userData.o||[30,60,20];SUN.position.set(q.x+o[0],o[1],q.z+o[2])}}
function part(p,v,s,c,t,g,gr){if(cam.position.distanceToSquared(p)>6400)return;const m=new THREE.Mesh(PG,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:1,depthWrite:false}));m.position.copy(p);m.scale.setScalar(s);sc.add(m);PT.push({m,v:v.clone(),t,t0:t,g:g||0,s,gr:gr||0});if(PT.length>170){const o=PT.shift();sc.remove(o.m);o.m.material.dispose()}}
function ptTick(dt){for(let i=PT.length-1;i>=0;i--){const q=PT[i];q.t-=dt;if(q.t<=0){sc.remove(q.m);q.m.material.dispose();PT.splice(i,1);continue}q.v.y-=q.g*dt;q.m.position.addScaledVector(q.v,dt);const k=q.t/q.t0;q.m.material.opacity=Math.min(1,k*1.8);q.m.scale.setScalar(q.s*(1+q.gr*(1-k)));q.m.rotation.x+=dt*6;q.m.rotation.y+=dt*5}}
const RV=(a,b)=>new THREE.Vector3((R()-.5)*a,R()*b,(R()-.5)*a);
function spark(p,n,c,k){for(let i=0;i<k;i++){const v=RV(3,2).addScaledVector(n,2+R()*3.5);part(p,v,.04+R()*.05,c,.3+R()*.3,14,0)}}
function dust(p,n){part(p,n.clone().multiplyScalar(1.2).add(new THREE.Vector3(0,.8,0)),.22,0xd8d3c4,.55,-.5,2.4)}
function mflash(p){part(p,ZV,.3,0xffe08a,.06,0,.9)}
function boomFX(p,r){const rg=new THREE.Mesh(new THREE.RingGeometry(.7,1,30),new THREE.MeshBasicMaterial({color:0xffd58a,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));rg.rotation.x=-Math.PI/2;rg.position.set(p.x,Math.max(.12,p.y*0+.12),p.z);sc.add(rg);FX.push({m:rg,t:.9,sz:r*.9});
for(let i=0;i<16;i++){const v=new THREE.Vector3((R()-.5)*2,.4+R(),(R()-.5)*2).normalize().multiplyScalar(5+R()*(r*.6));part(p,v,.2+R()*.3,R()<.5?0xffa030:0xff5a20,.8+R()*.5,16,0)}
for(let i=0;i<7;i++){const v=new THREE.Vector3((R()-.5)*3,1.2+R()*2,(R()-.5)*3);part(p,v,.9+R()*.7,R()<.5?0x5a5f6b:0x8a909c,1.3+R()*.8,-.4,2.4)}}
function deathFX(e){const c=e.mesh&&e.mesh.col!=null?e.mesh.col:0xcccccc,cs=[c,c,0xf0c8a0,0x2d3447];for(let i=0;i<12;i++){const q=e.p.clone();q.y+=.3+R()*1.3;part(q,new THREE.Vector3((R()-.5)*6,2+R()*5,(R()-.5)*6),.12+R()*.14,cs[i%4],.9+R()*.4,16,0)}}
function box(x,z,w,d,h,c){const m=new THREE.Mesh(shg(new THREE.BoxGeometry(w,h,d)),LM(c));m.position.set(x,h/2,z);sc.add(m);{const o=new THREE.Mesh(new THREE.BoxGeometry(w+.14,h+.14,d+.14),OM);o.position.copy(m.position);o.visible=!!S.ol;sc.add(o);OL.push(o)}Cs.push({a:x-w/2,b:x+w/2,c:z-d/2,d:z+d/2,h})}
function house(x,z){const c=0xb9a58a;box(x,z-4,10,.6,3.5,c);box(x-5,z,.6,8,3.5,c);box(x+5,z,.6,8,3.5,c);box(x-3.1,z+4,3.8,.6,3.5,c);box(x+3.1,z+4,3.8,.6,3.5,c);H.push([x,z]);BLD.push({x,z,hw:4.4,hd:3.4,sx:x,sz:z+2.3,ox:x,oz:z+6.6})}
function hill(x,z){for(let k=0;k<5;k++)box(x,z,34-k*6,34-k*6,.45*(k+1),new THREE.Color().setHSL(.28-k*.02,.4,.33+k*.04))}
function building(x,z){const c=0x8a93a6,h=10;box(x,z-7,18,.8,h,c);box(x-5.375,z+7,7.25,.8,h,c);box(x+5.375,z+7,7.25,.8,h,c);box(x-9,z-4.375,.8,5.25,h,c);box(x-9,z+4.375,.8,5.25,h,c);box(x+9,z,.8,14,h,c);box(x+1,z-3,.8,8,h,c);box(x-5,z+3,2,2,1,0x6b4423);box(x+5,z+3,2,2,1,0x6b4423);
const r=new THREE.Mesh(new THREE.BoxGeometry(18.6,.6,14.6),new THREE.MeshLambertMaterial({color:0x4d5464}));r.position.set(x,h+.3,z);sc.add(r);H.push([x-4,z],[x+5,z+1],[x-4,z-2]);BLD.push({x,z,hw:8.4,hd:6.4,sx:x,sz:z+4.5,ox:x,oz:z+10.5})}
function rp(mg=1){for(let i=0;i<40;i++){const x=(R()*2-1)*(M-mg-4),z=(R()*2-1)*(M-mg-4);if(!Cs.some(c=>x>c.a-mg&&x<c.b+mg&&z>c.c-mg&&z<c.d+mg))return new V3(x,0,z)}return new V3(0,0,0)}
/* luz principal com sombra; acompanha a câmera em visTick (userData.o = de onde ela vem) */
function solSombra(L){SUN=null;rd.shadowMap.enabled=!!S.fx;if(S.fx){rd.shadowMap.type=THREE.PCFSoftShadowMap;L.castShadow=true;const sh=L.shadow,sk=sh.camera;sh.mapSize.set(1024,1024);sk.left=sk.bottom=-38;sk.right=sk.top=38;sk.near=1;sk.far=180;sh.bias=-.0006;sc.add(L.target);SUN=L}}
function build(){OL=[];PT=[];CLD=[];SKY=null;sc=new THREE.Scene();sc.background=new THREE.Color(0xd9eefb);Cs=[];H=[];BLD=[];SCN=[];const m=S.mode;M=m=='br'?(S.brv=='classic'?140:180):m=='tac'?42:26;NAV=null;/* à noite os soldados ganham um pouco de luz própria, para o inimigo não sumir no escuro */for(const k in SLD.mat)SLD.mat[k].emissive.setHex(m=='tac'&&MAPA==1?0x2b2b33:0);if(m=='tac'){SITES=TMAP[MAPA].s;MAPA==1?buildTelhados():buildPatio();navMake();return}
sc.fog=new THREE.Fog(0xd9eefb,45,m=='br'?290:135);sc.add(new THREE.HemisphereLight(0xeaf5ff,0x7d8f6e,.92));const L=new THREE.DirectionalLight(0xfff1d9,.6);L.position.set(30,60,20);sc.add(L);solSombra(L);mkSky();
const f=new THREE.Mesh(new THREE.PlaneGeometry(2*M,2*M),new THREE.MeshLambertMaterial({map:ckTex(m=='br'?'#559a40':'#7886a2',m=='br'?'#4c8f3a':'#6c7a96')}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;sc.add(f);
box(0,-M-1,2*M+4,2,8,0xa9b5cc);box(0,M+1,2*M+4,2,8,0xa9b5cc);box(-M-1,0,2,2*M,8,0xa9b5cc);box(M+1,0,2,2*M,8,0xa9b5cc);
if(m=='br')buildBR()
else[[0,0,4,4,3],[-12,-8,6,2,2.2],[12,-8,6,2,2.2],[-12,8,6,2,2.2],[12,8,6,2,2.2],[0,-16,10,2,3],[9,14,2,8,2.5],[-20,0,2,10,3],[20,0,2,10,3]].forEach(a=>box(a[0],a[1],a[2],a[3],a[4],a[4]<2?0xd9a066:a[4]>=4?0xb7c2d6:0xc6cfde));shadowAll()}
function shadowAll(){if(!S.fx)return;sc.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshLambertMaterial){const t=o.geometry.type;o.receiveShadow=true;o.castShadow=!(t=='PlaneGeometry'||t=='CircleGeometry'||t=='RingGeometry')}})}
