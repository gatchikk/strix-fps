/* Strix FPS — cena 3D atrás do menu: telhado à noite, lua, o soldado do jogador e a coruja */
/* LB = cena atual (null durante a partida). O soldado usa a cor do seletor e a última arma vista no inventário, com a skin equipada. */
let LB=null;
const LBT=Math.tan(15*Math.PI/180),LBM={x:0,y:0},LBS=matchMedia('(prefers-reduced-motion: reduce)');
addEventListener('pointermove',e=>{LBM.x=e.clientX/innerWidth*2-1;LBM.y=e.clientY/innerHeight*2-1});
/* arma do lobby: a escolhida no inventário, senão a primeira com skin, senão a AK-47 */
const lobbyGun=()=>IVW&&GUNS.includes(IVW)?IVW:GUNS.find(i=>INV.eq[i])||3;
/* pinta de outra cor só a parte azul da farda */
function lobbyMat(){const m=SLD.mat.azul.clone(),u={value:new THREE.Color()};m.onBeforeCompile=s=>{s.uniforms.uF=u;s.fragmentShader='uniform vec3 uF;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 tC=texture2D(map,vUv);float az=smoothstep(.06,.2,tC.b-max(tC.r,tC.g*.9));diffuseColor.rgb*=mix(tC.rgb,uF*(.12+tC.b*.95),az);')};m.uF=u;return m}
function lobbyFig(){if(LB.e){sc.remove(LB.e.mesh)}const q=Bots;Bots=[];mkBot('',2,0,0,lobbyGun());const e=Bots[0];Bots=q;e.sks=null;e.mesh.rotation.y=-.5;LB.e=e;LB.s3=!!SLD.ok;LB.m=null;
if(SLD.ok){LB.m=lobbyMat();for(const o of[e.mesh.rig.hi,e.mesh.rig.lo])o.material=LB.m}}
function lobbyOwl(){const g=new THREE.Group(),hd=new THREE.Group(),b=(p,w,h,d,x,y,z,c,basic)=>{const o=new THREE.Mesh(shg(new THREE.BoxGeometry(w,h,d)),basic?new THREE.MeshBasicMaterial({color:c}):LM(c));o.position.set(x,y,z);o.castShadow=!!S.fx&&!basic;p.add(o);return o};
const BR=0xff5a3c,ES=0xb8351f,OS=0xf3eee6;
b(g,.3,.32,.26,0,.24,0,BR);b(g,.2,.2,.03,0,.22,.135,OS);b(g,.06,.28,.24,-.17,.23,-.01,ES);b(g,.06,.28,.24,.17,.23,-.01,ES);b(g,.16,.2,.05,0,.1,-.15,ES);
for(const x of[-.08,.08])b(g,.08,.08,.12,x,.04,.06,0xffb347);
hd.position.y=.4;g.add(hd);b(hd,.38,.28,.3,0,.14,0,BR);b(hd,.32,.2,.03,0,.13,.155,OS);for(const x of[-1,1]){const a=b(hd,.09,.13,.1,x*.15,.31,.03,ES);a.rotation.z=-x*.25;const w=b(hd,.16,.045,.05,x*.085,.235,.17,ES);w.rotation.z=x*.32}
const ey=[-1,1].map(x=>{const o=new THREE.Group();o.position.set(x*.085,.15,.172);b(o,.11,.11,.02,0,0,0,0xffc93c,1);b(o,.05,.07,.02,0,0,.008,0x0b1020,1);hd.add(o);return o});b(hd,.05,.08,.07,0,.07,.18,0xffb347);
g.hd=hd;g.ey=ey;return g}
function lobbyTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return new THREE.CanvasTexture(c)}
const luaTex=()=>lobbyTex(512,512,c=>{c.fillStyle='#f6e7cf';c.beginPath();c.arc(256,256,252,0,7);c.fill();c.clip();c.fillStyle='#e3cdb0';[[150,150,62],[330,120,34],[380,250,72],[210,330,46],[110,300,28],[320,410,54],[250,215,22]].forEach(q=>{c.beginPath();for(let i=0;i<8;i++)c.lineTo(q[0]+q[2]*Math.cos((i+.5)*Math.PI/4),q[1]+q[2]*Math.sin((i+.5)*Math.PI/4));c.fill()})});
function lobby(){for(const k in SLD.mat)SLD.mat[k].emissive.setHex(0);OL=[];PT=[];CLD=[];SKY=null;SUN=null;Cs=[];H=[];BLD=[];SCN=[];M=42;sc=new THREE.Scene();LB={t:0,n:0,ox:0,D:5.7,dy:0,fe:[]};
const NO=0x101a33;sc.background=new THREE.Color(NO);sc.fog=new THREE.Fog(NO,14,85);rd.shadowMap.enabled=!!S.fx;
sc.add(new THREE.HemisphereLight(0x8fa9dc,0x2a2430,.72));
const lz=(c,i,x,y,z)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);sc.add(l);return l},k=lz(0xffe6c8,.8,-3.5,5,6);lz(0xff6a3c,.85,5,2.5,-4);lz(0xa9c6ff,.6,-4,5,-6);
if(S.fx){rd.shadowMap.type=THREE.PCFSoftShadowMap;k.castShadow=true;const c=k.shadow.camera;k.shadow.mapSize.set(1024,1024);c.left=c.bottom=-4;c.right=c.top=4;c.near=.5;c.far=20;k.shadow.bias=-.0012}
/* lua */
const fl=(w,h,t,x,y,z,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,opacity:o||1}));m.position.set(x,y,z);sc.add(m);return m};
fl(64,64,lobbyTex(256,256,c=>{const g=c.createRadialGradient(128,128,40,128,128,128);g.addColorStop(0,'rgba(255,190,140,.5)');g.addColorStop(.35,'rgba(190,150,190,.16)');g.addColorStop(1,'rgba(16,26,51,0)');c.fillStyle=g;c.fillRect(0,0,256,256)}),0,7.5,-71);
LB.moon=fl(21,21,luaTex(),0,7.5,-70);
/* estrelas */
{const p=[];for(let i=0;i<160;i++)p.push((R()-.5)*130,2+R()*36,-72);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));sc.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xcfdcff,size:.22,fog:false,transparent:true,opacity:.7})))}
/* prédios: silhueta com janelas acesas */
const wn=[];for(let r=0;r<3;r++)for(let i=-7;i<=7;i++){const z=-17-r*13-R()*4,w=4+R()*4,h=(r?3:1)+R()*(2.5+r*2.2)-(Math.abs(i)<2?r*.9:0),x=i*(5+r*1.7)+R()*2,b=new THREE.Mesh(shg(new THREE.BoxGeometry(w,h+14,5)),LM([0x1c2948,0x223156,0x2a3b64][r]));b.position.set(x,(h-14)/2-1,z);sc.add(b);
for(let c=0;c<w-1.2;c+=.8)for(let l=0;l<h-.6;l+=.9)if(R()<.22)wn.push([x-w/2+.8+c,h-1.7-l,z+2.52,R()<.8?0xffb066:0xff7a4c])}
{const o=new THREE.InstancedMesh(PG,new THREE.MeshBasicMaterial(),wn.length),m=new THREE.Matrix4(),c=new THREE.Color();wn.forEach((q,i)=>{m.makeScale(.26,.38,.02).setPosition(q[0],q[1],q[2]);o.setMatrixAt(i,m);o.setColorAt(i,c.set(q[3]))});o.frustumCulled=false;sc.add(o)}
/* telhado, mureta e caixotes */
const bx=(x,y,z,w,h,d,c,ry)=>{const o=new THREE.Mesh(shg(new THREE.BoxGeometry(w,h,d)),LM(c));o.position.set(x,y+h/2,z);o.rotation.y=ry||0;o.castShadow=o.receiveShadow=!!S.fx;sc.add(o);return o};
const f=new THREE.Mesh(new THREE.PlaneGeometry(40,14),new THREE.MeshLambertMaterial({map:ckTex('#36446a','#303d61')}));f.material.map.repeat.set(20,7);f.rotation.x=-Math.PI/2;f.position.z=3;f.receiveShadow=!!S.fx;sc.add(f);
bx(0,0,-3.6,40,.55,.4,0x4c5b84);bx(0,.55,-3.6,40,.1,.55,0x64759f);
bx(1.2,0,-.55,.95,.62,.8,0xb0713c,-.22);bx(1.2,.62,-.55,.99,.06,.84,0x8a5529,-.22);bx(2.3,0,-1.7,1.1,.9,1,0x6b7a3a,.3);bx(-2,0,-2.3,1.4,.75,.8,0x56658f,.15);
LB.ow=lobbyOwl();LB.ow.position.set(1.12,.68,-.45);LB.ow.rotation.y=-.3;LB.ow.scale.setScalar(1.15);sc.add(LB.ow);
/* penas caindo */
if(!LBS.matches)for(let i=0;i<9;i++){const m=new THREE.Mesh(PG,new THREE.MeshBasicMaterial({color:i%3?0xf3eee6:0xff5a3c}));m.scale.set(.05,.008,.15);const o={m,x:(R()-.5)*5,y:R()*3.6,z:-2.4+R()*2.6,v:.16+R()*.14,p:R()*6};sc.add(m);LB.fe.push(o)}
lobbyFig();cam.far=400}
/* centro livre entre as colunas do menu, em pixels a partir do meio da tela */
function lobbyGap(){const a=document.querySelector('#menu .modes'),b=document.querySelector('#menu .prof');if(!a||!a.offsetParent)return;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();LB.wide=q.left>p.right+80;LB.ox=LB.wide?(p.right+q.left)/2-innerWidth/2:0;
/* vão estreito: afasta a câmera para caber soldado e coruja; a placa do nome fica embaixo do soldado */
const g=LB.wide?q.left-p.right:innerWidth;LB.D=LB.wide?Math.max(5.7,2.4*innerHeight/g/(2*LBT)):Math.max(9.5,2.6*innerHeight/g/(2*LBT));LB.dy=LB.wide?0:-.16*2*LBT*LB.D;document.documentElement.style.setProperty('--px',-(.32*innerHeight/(2*LBT*LB.D)).toFixed(1)+'px')}
function lobbyTick(t){if(!LB)return;const dt=Math.min(.05,(t-(LB.lt||t))/1000),still=LBS.matches;LB.lt=t;LB.t+=dt;if(LB.n++%20==0)lobbyGap();
if(SLD.ok&&!LB.s3)lobbyFig();const e=LB.e,g=e.mesh,T0=LB.t;e.w=lobbyGun();cam.fov=30;
const D=LB.D,hw=LBT*D*2/innerHeight,ox=-LB.ox*hw,mx=still?0:LBM.x,my=still?0:LBM.y;LB.cx=(LB.cx||0)+(mx-(LB.cx||0))*Math.min(1,dt*3);LB.cy=(LB.cy||0)+(my-(LB.cy||0))*Math.min(1,dt*3);
cam.position.set(ox+.32+LB.cx*.22,1.15+LB.dy-LB.cy*.1,D);cam.lookAt(ox+.32,.82+LB.dy,0);cam.updateProjectionMatrix();
hAnim(e,Math.max(dt,.001));const r=g.rig;if(!still){const br=Math.sin(T0*1.7);r.pl.rotation.x+=br*.0025;r.pl.rotation.y=Math.sin(T0*.6)*.05}
/* arma: malha boa e cor da skin */
if(g.g3){const a=ARM[e.w];if(g.g3.geometry!=a.geo.hi)g.g3.geometry=a.geo.hi;const si=INV.eq[e.w]||0,sk=SKN[si]||SKN[0],c=g.g3.material.color;if(sk.an=='rb')c.setHSL((T0*.25)%1,.9,.55);else c.setHex(si?sk.c:a.c||SKN[0].c)}
if(LB.m)LB.m.uF.value.set(BC[S.body]||BC[0]);
/* a coruja acompanha o ponteiro e pisca */
const o=LB.ow,k=Math.min(1,dt*6),look=still?0:mx*.75+Math.sin(T0*.35)*.25;o.hd.rotation.y+=(look-o.hd.rotation.y)*k;o.hd.rotation.x+=((still?0:my*.3)-o.hd.rotation.x)*k;const bl=T0%4.3<.13&&!still?.1:1;o.ey.forEach(q=>q.scale.y=bl);
for(const q of LB.fe){q.y-=q.v*dt;if(q.y<0){q.y=3.4;q.x=(R()-.5)*5}q.m.position.set(q.x+Math.sin(T0*.9+q.p)*.25,q.y,q.z);q.m.rotation.set(Math.sin(T0*1.1+q.p)*.6,q.p+T0*.3,Math.cos(T0*.9+q.p)*.7)}}
