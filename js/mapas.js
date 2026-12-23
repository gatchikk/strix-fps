/* Strix FPS — mapas do Tático: lista, peças comuns, mapa Telhados e caminho dos bots (o mapa Pátio está em patio.js) */
/* TMAP: n = nome, s = centro dos sites A e B.
   S.mapa é a escolha do jogador (SORT = sorteado); MAPA é o mapa da partida atual, escolhido em start() ou pelo anfitrião. */
const TMAP=[{n:'Pátio',s:[[-30,-19.5],[29,-15.5]]},{n:'Telhados',s:[[-27,-20],[28,-12]]}],SORT=TMAP.length;
let MAPA=0,SITES=TMAP[0].s,NAV=null;
const mapaDe=v=>v==SORT?R()*TMAP.length|0:TMAP[v]?v|0:0;

/* ---------- peças: caixas juntadas numa malha só, para o celular desenhar o mapa em poucas chamadas ---------- */
/* cada peça é [x, y do centro, z, largura, altura, profundidade, cor, giro, afina, inclinação x, inclinação z]; afina = [kx,kz] encolhe o topo (0 = ponta), para telhado e morro */
function junta(l,basic,ex=0){const p=[],n=[],c=[],ix=[],m=new THREE.Matrix4(),e=new THREE.Euler(),v=new V3(),col=new THREE.Color();
for(const q of l){const g=new THREE.BoxGeometry(q[3]+ex,q[4]+ex,q[5]+ex),a=g.attributes,b=p.length/3;if(q[8]){for(let i=0;i<a.position.count;i++)if(a.position.getY(i)>0)a.position.setXYZ(i,a.position.getX(i)*q[8][0],a.position.getY(i),a.position.getZ(i)*q[8][1]);g.computeVertexNormals()}shg(g);m.makeRotationFromEuler(e.set(q[9]||0,q[7]||0,q[10]||0,'YXZ'));col.set(q[6]);
for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(m);p.push(v.x+q[0],v.y+q[1],v.z+q[2]);v.fromBufferAttribute(a.normal,i).applyMatrix4(m);n.push(v.x,v.y,v.z);const s=basic?1:a.color.getX(i);c.push(col.r*s,col.g*s,col.b*s)}
for(const i of g.index.array)ix.push(i+b)}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);return g}
function telaTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.anisotropy=Math.min(4,rd.capabilities.getMaxAnisotropy());return t}
/* pinturas no chão ou na parede: círculo do site, setas e desenhos do index.html */
const plac=(t,x,y,z,w,h,ry,chao,lamb)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE[lamb?'MeshLambertMaterial':'MeshBasicMaterial']({map:t,transparent:true,depthWrite:false}));m.position.set(x,y,z);if(chao)m.rotation.x=-Math.PI/2;else m.rotation.y=ry;sc.add(m);return m},
alvo=(l,c)=>telaTex(512,512,g=>{g.strokeStyle=c;g.lineWidth=20;g.beginPath();g.arc(256,256,244,0,7);g.stroke();g.globalAlpha=.16;g.fillStyle=c;g.fill();g.globalAlpha=.95;g.fillStyle=c;g.font='700 300px "Chakra Petch",Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(l,256,274)}),
seta=(l,c,e)=>telaTex(256,128,g=>{g.fillStyle=c;g.font='700 116px "Chakra Petch",Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(l,e?176:80,70);g.translate(e?70:186,64);if(e)g.scale(-1,1);g.fillRect(-46,-11,52,22);g.beginPath();g.moveTo(2,-36);g.lineTo(46,0);g.lineTo(2,36);g.fill()});
const sim=(g,id,x,y,s)=>document.querySelectorAll('#'+id+' path').forEach(p=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=p.getAttribute('fill')||'#f3eee6';g.fill(new Path2D(p.getAttribute('d')));g.restore()});
/* céu em degradê (h horizonte, z alto) e o disco da lua ou do sol, na direção d */
function ceuGrad(h0,z0,e){const R0=300,sg=new THREE.SphereGeometry(R0,18,12),a=sg.attributes.position,cl=[],z=new THREE.Color(z0),h=new THREE.Color(h0),t=new THREE.Color();for(let i=0;i<a.count;i++){t.copy(h).lerp(z,Math.pow(Math.max(0,a.getY(i)/R0),e));cl.push(t.r,t.g,t.b)}sg.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));
SKY=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));SKY.renderOrder=-4;SKY.frustumCulled=false;sc.add(SKY)}
function astro(d,s,o,t,k){const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:o,fog:false,depthWrite:false}));m.position.set(...d).normalize().multiplyScalar(k);m.lookAt(0,0,0);m.renderOrder=-2;SKY.add(m)}

/* ---------- Telhados: cobertura de prédio à noite, a mesma cidade do menu ---------- */
function buildTelhados(){const CEU=0x1b2950,PA=0x5d6c96,PB=0x76628a,CAP=0x93a3cc,PISO=0x66708c,MAD=0xb87a45,MET=0x8794ab,VER=0x6d8a63;
sc.background=new THREE.Color(CEU);sc.fog=new THREE.Fog(CEU,48,175);
sc.add(new THREE.HemisphereLight(0xc4d0f5,0x625a72,1.02));
const L=new THREE.DirectionalLight(0xdfe8ff,.55);L.userData.o=[22,50,-34];L.position.set(22,50,-34);sc.add(L);solSombra(L);
const vis=[],luz=[],poca=[];
/* v: só enfeite. cx: enfeite com colisão, sempre do chão até h. fl marca piso de andar em cima (rampa e plataforma) no minimapa */
const v=(x,y,z,w,h,d,c,ry)=>vis.push([x,y,z,w,h,d,c,ry]),lz=(x,y,z,w,h,d,c,ry)=>luz.push([x,y,z,w,h,d,c,ry]),
cs=(x,z,w,d,h,fl)=>Cs.push({a:x-w/2,b:x+w/2,c:z-d/2,d:z+d/2,h,fl}),
cx=(x,z,w,d,h,c,fl)=>{v(x,h/2,z,w,h,d,c);cs(x,z,w,d,h,fl)},
pl=(x,y,z,r,c)=>poca.push([x,y,z,r,c]),
/* parede com rodapé escuro e tampa clara */
par=(x,z,w,d,h,c)=>{cx(x,z,w,d,h,c);v(x,h+.11,z,w+.3,.22,d+.3,CAP);v(x,.16,z,w+.12,.32,d+.12,0x39456a)},
/* escada de n degraus de 0,225 m que sobe até a borda (x,z) vindo da direção (dx,dz) */
esc=(x,z,w,dx,dz,n)=>{for(let i=1;i<=n;i++){const k=(i-.5)*.5,h=.225*(n+1-i);cx(x+dx*k,z+dz*k,dx?.5:w,dz?.5:w,h,i%2?PISO:0x7a86a6,1)}},
/* caixote, ar-condicionado; b = altura do piso embaixo */
caixa=(x,z,w,d,h,b=0)=>{cx(x,z,w,d,b+h,MAD);v(x,b+h-.06,z,w+.1,.16,d+.1,0x8a5529);v(x,b+.08,z,w+.1,.16,d+.1,0x8a5529);for(const s of[-1,1])v(x+s*(w/2-.07),b+h/2,z,.18,h-.05,d+.08,0x9a6236)},
ar=(x,z,w,d,h,b=0)=>{cx(x,z,w,d,b+h,MET);v(x,b+h+.05,z,w*.72,.1,d*.72,0x2b3348);v(x,b+h+.11,z,w*.6,.04,.12,0xb9c4d8);v(x,b+h+.11,z,.12,.04,d*.6,0xb9c4d8);for(let i=0;i<3;i++)v(x,b+h*(.28+i*.2),z,w+.05,.06,d+.05,0x5d6a82)},
/* porta com luz em cima, na face virada para (nx,nz) */
porta=(x,z,nx,nz,c)=>{const a=nx?.12:1.5,b=nx?1.5:.12;v(x+nx*.05,1.15,z+nz*.05,a,2.3,b,0x2d3754);v(x+nx*.07,1.1,z+nz*.07,nx?.12:1.2,2.05,nx?1.2:.12,0x8f3b2c);lz(x+nx*.14,2.6,z+nz*.14,nx?.16:.8,.14,nx?.8:.16,c);pl(x+nx*1.8,.03,z+nz*1.8,3.6,c)};
/* piso */
const tp=telaTex(512,512,g=>{g.fillStyle='#565f76';g.fillRect(0,0,512,512);for(let i=0;i<4;i++)for(let k=0;k<4;k++){g.fillStyle=['#5a637b','#525b71','#5e6780','#565f76'][(i*3+k*5+(i*k))%4];g.fillRect(i*128+2,k*128+2,124,124)}
for(let i=0;i<900;i++){g.fillStyle=R()<.5?'rgba(20,26,44,.16)':'rgba(190,200,225,.12)';const r=1+R()*3;g.fillRect(R()*512,R()*512,r,r)}g.fillStyle='rgba(24,30,50,.55)';for(let i=0;i<=4;i++){g.fillRect(i*128-2,0,3,512);g.fillRect(0,i*128-2,512,3)}});tp.wrapS=tp.wrapT=THREE.RepeatWrapping;tp.repeat.set(M/4,M/4);
const f=new THREE.Mesh(new THREE.PlaneGeometry(2*M,2*M),new THREE.MeshLambertMaterial({map:tp}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;sc.add(f);
/* mureta e tela de proteção em volta (colisão de 8 m, ninguém cai) */
[[0,-1],[0,1],[-1,0],[1,0]].forEach(([x,z])=>{cs(x*(M+1),z*(M+1),x?2:2*M+4,z?2:2*M+4,8);v(x*(M+.4),.6,z*(M+.4),x?.8:2*M+1.6,1.2,z?.8:2*M+1.6,PA);v(x*(M+.4),1.26,z*(M+.4),x?1:2*M+1.8,.14,z?1:2*M+1.8,CAP);v(x*(M+.4),4.7,z*(M+.4),x?.1:2*M+.8,.1,z?.1:2*M+.8,MET);
for(let i=-6;i<=6;i++)v(x?x*(M+.4):i*7,3,z?z*(M+.4):i*7,.12,3.4,.12,MET)});
{const t=telaTex(64,64,c=>{c.strokeStyle='rgba(190,205,235,.75)';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(64,64);c.moveTo(64,0);c.lineTo(0,64);c.stroke()});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2*M/.9,4);const mt=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false});
for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2*M,3.4),mt),a=i*Math.PI/2;m.position.set(Math.sin(a)*(M+.05),3,Math.cos(a)*(M+.05));m.rotation.y=a;sc.add(m)}}

/* casas de máquinas e paredes altas */
par(-16,14,14,20,5,PA);par(17,16,16,14,5,PB);par(-12,-15,4,18,5,PA);par(0,-20,10,4,5,PB);par(0,29,14,2.5,3.4,PA);
par(-36,14,12,1.5,4.4,PB);par(-26,3,6,1.5,4.4,PB);par(37,18,10,1.5,4.4,PA);par(29,-33,7,1.5,3.4,PA);
/* meio: passarela com três escadas */
cx(0,3,8,22,1.35,0x4d5877,1);v(0,1.36,3,7.4,.06,21.4,PISO);for(const s of[-1,1])lz(s*4.02,1.2,3,.06,.08,22,0xff6a45);
esc(0,14,6,0,1,5);esc(0,-8,6,0,-1,5);esc(4,-3,4,1,0,5);
cx(0,3,1.6,4,4.7,PB);v(0,4.8,3,2,.2,4.4,CAP);ar(2,-4.6,2.2,2,1.3,1.35);caixa(-2.6,9.6,2,1.4,1.2,1.35);caixa(-2.8,-2.5,1.6,1.6,1.2,1.35);
/* site A: heliponto elevado */
cx(-27,-20,18,18,.9,0x4d5877,1);v(-27,.91,-20,17.6,.06,17.6,PISO);
esc(-27,-11,8,0,1,3);esc(-18,-17,6,1,0,3);esc(-27,-29,6,0,-1,3);
ar(-32.5,-25.5,3,2,1.3,.9);caixa(-21.5,-15,2,2,1.25,.9);caixa(-22.5,-26.6,3,1.2,1.2,.9);cx(-33.4,-14.4,2.4,2.4,3.6,VER);v(-33.4,3.7,-14.4,2.7,.2,2.7,CAP);
/* site B: pátio murado com a caixa-d'água */
par(18.5,0,5,.8,4.2,PB);par(31,0,10,.8,4.2,PB);par(16,-20.5,.8,7,4.2,PB);par(16,-5.5,.8,11,4.2,PB);par(19.5,-24,7,.8,4.2,PB);par(35,-24,14,.8,4.2,PB);
caixa(24,-17.2,3.6,1.6,1.4);ar(33,-7,2,3.4,1.4);caixa(34.5,-19,3,3,2.6);caixa(21.6,-6,2,2,1.4);
for(const a of[-1,1])for(const b of[-1,1])cx(38+a*1.7,-12+b*1.7,.45,.45,6,0x4a556f);v(38,6.2,-12,5,.4,5,0x4a556f);v(38,8.4,-12,4.4,4,4.4,0x9a5a40);v(38,8.4,-12,4.5,.25,4.5,0x5d3526);v(38,7.2,-12,4.5,.25,4.5,0x5d3526);v(38,9.7,-12,4.5,.25,4.5,0x5d3526);v(38,10.6,-12,3.2,.5,3.2,0x5d3526);lz(38,11.1,-12,.3,.4,.3,0xff4030);
/* caixotes e máquinas nas rotas */
caixa(-38,23,3,3,1.4);caixa(-37.5,-2,3,2,1.4);ar(-30.5,-4,2.2,2.2,1.4);caixa(-16.5,-1.5,2.4,2.4,1.4);caixa(29.5,27,3,2,1.4);caixa(38,6,2.4,2.4,1.4);ar(20,5,3,2.2,1.4);caixa(9.5,-13,2.4,2.4,1.4);ar(12,-31,3,3,1.4);caixa(-20,-35,2.4,2.4,1.4);caixa(-38,-34,3,2,1.4);
/* no alto das casas: caixa-d'água, dutos, antenas */
for(const a of[-1,1])for(const b of[-1,1])v(-19+a,6,10+b,.25,2,.25,0x4a556f);v(-19,8.2,10,3,2.6,3,0x9a5a40);v(-19,9.6,10,2.2,.4,2.2,0x5d3526);v(-13,5.7,19,3,1.4,2,MET);v(21,5.8,18,3,1.6,3,MET);v(13,5.4,13,1,.9,5,MET);
for(const q of[[-11,7],[23,12],[-12,-21]]){v(q[0],8,q[1],.12,6,.12,MET);v(q[0],9.6,q[1],1.6,.08,.08,MET);v(q[0],8.8,q[1],1.1,.08,.08,MET);lz(q[0],11.1,q[1],.22,.22,.22,0xff4030)}
/* portas, janelas acesas e postes de luz */
const Q=0xffb066,AZ=0x5aa8ff,LJ=0xff9a2e;
porta(-23,18,-1,0,Q);porta(-9,20,1,0,Q);porta(9,12,-1,0,Q);porta(25,13,1,0,AZ);porta(-10,-12,1,0,Q);porta(0,-22,0,-1,Q);porta(-20,24,0,1,LJ);porta(21,23,0,1,AZ);
for(const q of[[-12.5,24.03,0],[-15,24.03,0],[13,23.03,0],[-14.03,-10,1],[-14.03,-20,1],[-9.97,-20,1],[13,8.97,0],[20,8.97,0],[-18,3.97,0],[-13,3.97,0]]){lz(q[0],3.4,q[1],q[2]?.08:1.3,.9,q[2]?1.3:.08,Q);v(q[0],2.9,q[1],q[2]?.2:1.6,.12,q[2]?1.6:.2,CAP)}
const poste=(x,z,b,c)=>{v(x,b+2.1,z,.14,4.2,.14,0x39456a);v(x,b+4.2,z,.7,.16,.7,0x39456a);lz(x,b+4.06,z,.5,.12,.5,c);pl(x,b+.05,z,5.5,c)};
poste(-35.4,-28.4,.9,LJ);poste(-18.6,-11.6,.9,LJ);poste(-35.4,-11.6,.9,LJ);poste(-18.6,-28.4,.9,LJ);
for(const q of[[16.8,-23.2],[41,-23.2],[16.8,-.8],[41,-.8]])poste(q[0],q[1],0,AZ);
poste(-41,32,0,Q);poste(41,32,0,Q);poste(-41,-40,0,Q);poste(41,-40,0,Q);poste(-24,-1,0,Q);
for(const q of[[-3.2,16.6],[3.2,16.6],[-3.2,-10.6],[3.2,-10.6]])pl(q[0],.04,q[1],3.2,0xff6a45);
/* varal de luzinhas por cima do meio */
for(const z of[7,17])for(let i=0;i<=16;i++){const u=i/16,y=5-Math.sin(u*Math.PI)*.9;lz(-9+18*u,y,z+(z==17?u*4:3*u),.14,.18,.14,i%3?0xffd9a0:0xff6a45)}

/* malhas finais */
const geo=junta(vis),mp=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true}));sc.add(mp);sc.add(new THREE.Mesh(junta(luz,1),new THREE.MeshBasicMaterial({vertexColors:true})));
{const o=new THREE.Mesh(junta(vis,1,.14),OM);o.visible=!!S.ol;sc.add(o);OL.push(o)}
/* poças de luz no chão: um quadrado por lâmpada, somado à cor do piso */
{const p=[],u=[],c=[],ix=[],k=new THREE.Color();poca.forEach((q,i)=>{k.set(q[4]);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(s=>{p.push(q[0]+s[0]*q[3],q[1]+.01+i*.0006,q[2]+s[1]*q[3]);u.push((s[0]+1)/2,(s[1]+1)/2);c.push(k.r,k.g,k.b)});const b=i*4;ix.push(b,b+2,b+1,b,b+3,b+2)});
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);
const t=telaTex(64,64,x=>{const r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64)});
sc.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,vertexColors:true,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})))}
/* pinturas: heliponto, site B, setas e letreiro */
const cA='#ff9a2e',cB='#4ab0ff';plac(alvo('A',cA),-27,.96,-20,14,14,0,1);plac(alvo('B',cB),28,.02,-12,14,14,0,1);label('A',-27,-20);label('B',28,-12);
plac(seta('A',cA,1),-16.2,2.1,24.09,3.4,1.7,0);plac(seta('B',cB,0),16.6,2.1,23.09,3.4,1.7,0);
plac(seta('A',cA,0),-12,2.4,-24.09,3.2,1.6,Math.PI);plac(seta('B',cB,1),19.5,2.4,-24.49,3.2,1.6,Math.PI);plac(seta('A',cA,1),-3.4,2.6,-17.91,2.8,1.4,0);plac(seta('B',cB,0),3.4,2.6,-17.91,2.8,1.4,0);
const let3=telaTex(512,128,g=>{sim(g,'i-strix',8,8,1.75);sim(g,'i-marca',146,16,1.02)});
v(-8.9,3.55,11,.1,2.3,8.2,0x18213c);plac(let3,-8.82,3.55,11,7.6,1.9,Math.PI/2);
/* céu: degradê, lua do menu, estrelas e a cidade em volta */
ceuGrad(CEU,0x0b1230,.6);
{const p=[];for(let i=0;i<260;i++){const b=R()*6.283,y=.12+R()*.85,r=Math.sqrt(1-y*y);p.push(Math.cos(b)*r*290,y*290,Math.sin(b)*r*290)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const st=new THREE.Points(g,new THREE.PointsMaterial({color:0xcfdcff,size:1.3,fog:false,transparent:true,opacity:.75,depthWrite:false}));st.renderOrder=-3;SKY.add(st);
const LD=[.42,.36,-.83];
astro(LD,150,.8,telaTex(128,128,c=>{const q=c.createRadialGradient(64,64,20,64,64,64);q.addColorStop(0,'rgba(255,200,150,.55)');q.addColorStop(1,'rgba(40,60,110,0)');c.fillStyle=q;c.fillRect(0,0,128,128)}),281);astro(LD,52,1,luaTex(),280)}
{const b=[],w=[];for(let r=0;r<3;r++){const n=[22,26,30][r],D=[66,92,124][r];for(let i=0;i<n;i++){const a=(i+R()*.5)/n*6.283,x=Math.cos(a)*(D+R()*10),z=Math.sin(a)*(D+R()*10),W0=9+R()*8,al=[-4,3,10][r]+R()*[9,17,26][r],ry=-a+Math.PI/2,cs0=Math.cos(ry),sn=Math.sin(ry);b.push([x,(al-45)/2,z,W0,al+45,W0,[0x2c3c6b,0x35477c,0x3e5290][r],ry]);
/* janelas só na face virada para o mapa */
const nx=-Math.cos(a),nz=-Math.sin(a);for(let u=-W0/2+1;u<W0/2-.6;u+=1.7)for(let y=al-1.6;y>al-26&&y>-14;y-=2)if(R()<.26)w.push([x+nx*(W0/2+.06)+cs0*u,y,z+nz*(W0/2+.06)-sn*u,.75,1,.12,R()<.78?0xffb066:R()<.5?0xff7a4c:0x8fc0ff,ry])}}
sc.add(new THREE.Mesh(junta(b),new THREE.MeshLambertMaterial({vertexColors:true})));sc.add(new THREE.Mesh(junta(w,1),new THREE.MeshBasicMaterial({vertexColors:true})))}
/* a coruja acesa no prédio da frente, ponto de referência do lado da defesa */
{const t=telaTex(256,256,g=>sim(g,'i-strix',0,0,4)),m=plac(t,0,17,-58,15,15,0);m.material.fog=false;const x=new THREE.Mesh(shg(new THREE.BoxGeometry(24,72,10)),LM(0x2c3c6b));x.position.set(0,-9,-63.2);sc.add(x)}
shadowAll();mp.castShadow=!!S.fx}

/* ---------- caminho dos bots: grade de 1 m com a altura do piso ---------- */
/* h = altura em que se pisa na célula, ok = dá para chegar nela a partir da base. Sobe até 0,5 m por passo (igual a mv) e desce de qualquer altura. */
function navMake(){const n=2*M,h=new Float32Array(n*n),ok=new Uint8Array(n*n);
for(const c of Cs)for(let z=Math.max(0,Math.ceil(c.c-.45+M-.5));z<n&&z+.5-M<c.d+.45;z++)for(let x=Math.max(0,Math.ceil(c.a-.45+M-.5));x<n&&x+.5-M<c.b+.45;x++)h[z*n+x]=Math.max(h[z*n+x],c.h);
NAV={n,h,ok,g:new Float32Array(n*n),pv:new Int32Array(n*n),av:0};const q=[navI(0,36)];ok[q[0]]=1;while(q.length){const i=q.pop();for(const j of navViz(i))if(!ok[j]){ok[j]=1;q.push(j)}}}
const navI=(x,z)=>{const n=NAV.n,c=v=>Math.max(0,Math.min(n-1,Math.floor(v+M)));return c(z)*n+c(x)},navP=i=>new V3(i%NAV.n+.5-M,0,(i/NAV.n|0)+.5-M);
function navViz(i){const{n,h}=NAV,x=i%n,z=i/n|0,o=[],up=h[i]+.5,t=(a,b)=>a>=0&&b>=0&&a<n&&b<n&&h[b*n+a]<=up,l=t(x-1,z),r=t(x+1,z),u=t(x,z-1),d=t(x,z+1);
if(l)o.push(i-1);if(r)o.push(i+1);if(u)o.push(i-n);if(d)o.push(i+n);if(l&&u&&t(x-1,z-1))o.push(i-n-1);if(r&&u&&t(x+1,z-1))o.push(i-n+1);if(l&&d&&t(x-1,z+1))o.push(i+n-1);if(r&&d&&t(x+1,z+1))o.push(i+n+1);return o}
/* ponto pisável mais perto */
function navSnap(p){const i=navI(p.x,p.z);if(NAV.ok[i])return p;let b=-1,bd=1e9;const n=NAV.n;for(let j=0;j<n*n;j++)if(NAV.ok[j]){const d=Math.hypot(j%n+.5-M-p.x,(j/n|0)+.5-M-p.z);if(d<bd){bd=d;b=j}}return navP(b)}
/* dá para andar em linha reta de a até b? Confere nas caixas de verdade, com raio um pouco menor que o do corpo (.4), para não travar encostado na parede */
const navAlt=(x,z)=>{let h=0;for(const c of Cs)if(c.h>h&&x>c.a-.39&&x<c.b+.39&&z>c.c-.39&&z<c.d+.39)h=c.h;return h};
function navReto(a,b){const L=Math.hypot(b.x-a.x,b.z-a.z),k=Math.ceil(L/.4);let h=a.y||0;for(let i=1;i<=k;i++){const q=navAlt(a.x+(b.x-a.x)*i/k,a.z+(b.z-a.z)*i/k);if(q>h+.5)return 0;h=q}return 1}
/* célula de partida: encostado numa parede, a célula do bot pode ser a da parede; usa a vizinha no mesmo nível */
function navDe(p){const i=navI(p.x,p.z),n=NAV.n,y=(p.y||0)+.5;if(NAV.ok[i]&&NAV.h[i]<=y)return i;let b=i,bd=1e9;for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++){const j=i+z*n+x;if(j<0||j>=n*n||!NAV.ok[j]||NAV.h[j]>y)continue;const q=navP(j),d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;b=j}}return b}
/* A*; rota = 0 esquerda, 1 meio, 2 direita: o lado que este bot evita na rodada, para o time não andar em fila */
function navRota(a,b,rota){const{n,g,pv}=NAV,s=navDe(a),e=navI(b.x,b.z),ex=e%n,ez=e/n|0,H=[],f=[];g.fill(1e9);g[s]=0;pv[s]=-1;
const put=(i,v)=>{let k=H.length;H.push(i);f.push(v);while(k){const p=k-1>>1;if(f[p]<=v)break;H[k]=H[p];f[k]=f[p];k=p}H[k]=i;f[k]=v},
pop=()=>{const r=H[0],i=H.pop(),v=f.pop(),m=H.length;if(m){let k=0;for(;;){let c=2*k+1;if(c>=m)break;if(c+1<m&&f[c+1]<f[c])c++;if(f[c]>=v)break;H[k]=H[c];f[k]=f[c];k=c}H[k]=i;f[k]=v}return r},
zona=x=>x<n/2-9?0:x>n/2+9?2:1,done=new Uint8Array(n*n);
put(s,0);while(H.length){const i=pop();if(i==e)break;if(done[i])continue;done[i]=1;for(const j of navViz(i)){const x=j%n,z=j/n|0,c=g[i]+(i%n!=x&&(i/n|0)!=z?1.414:1)*(zona(x)==rota?1.7:1);if(c<g[j]){g[j]=c;pv[j]=i;put(j,c+Math.hypot(x-ex,z-ez))}}}
if(g[e]>=1e9)return null;const o=[b.clone()];for(let i=e==s?-1:pv[e];i>=0;i=pv[i])o.push(navP(i));return o.reverse()}
/* para onde o bot anda agora: próximo ponto do caminho até b.wp. Refaz a rota quando o destino muda ou uma briga tira o bot do caminho. b.nd = metros que faltam */
function navIr(b,dt){b.nt=(b.nt||0)-dt;if(b.nw!==b.wp||!b.np){b.nw=b.wp;b.np=navRota(b.p,navSnap(b.wp),b.rota);b.nt=0;if(!b.np){b.np=[b.wp]}}
const l=b.np;if(b.nt<=0){b.nt=.15;let k=-1;for(let i=Math.min(l.length-1,12);i>=0;i--)if(navReto(b.p,l[i])){k=i;break}if(k>0)l.splice(0,k);else if(k<0&&(b.nr=(b.nr||0)+1)>2){b.nr=0;b.np=null;return b.nq||b.wp}if(k>=0)b.nr=0}
while(l.length>1&&Math.hypot(l[0].x-b.p.x,l[0].z-b.p.z)<.35)l.shift();
let d=0,a=b.p;for(const q of l){d+=Math.hypot(q.x-a.x,q.z-a.z);a=q}b.nd=d;return b.nq=l[0]}
