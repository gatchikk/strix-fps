/* Strix FPS — mapa Pátio: praça de cidade antiga num dia de festa. Igreja no A, feira no B e chafariz no meio */
function buildPatio(){const CEU=0xffe3bd,BR=0xf8efdd,PED=0xd9c6a5,PED2=0xc3ab86,TEL=0xc05a38,TEL2=0x9c3d22,MAD=0xa9683a,MAD2=0x7a4524,VER=0x3f8f4a;
sc.background=new THREE.Color(CEU);sc.fog=new THREE.Fog(CEU,70,230);
sc.add(new THREE.HemisphereLight(0xfff6ea,0xc4b2a6,.94));
const L=new THREE.DirectionalLight(0xffdca6,.5);L.userData.o=[34,46,24];L.position.set(34,46,24);sc.add(L);solSombra(L);
const vis=[],luz=[];
/* v: só enfeite. cs: só colisão. cx: os dois, sempre do chão até h. e = extras de junta(): afinar o topo e inclinar */
const v=(x,y,z,w,h,d,c,ry,...e)=>vis.push([x,y,z,w,h,d,c,ry,...e]),lz=(x,y,z,w,h,d,c,ry)=>luz.push([x,y,z,w,h,d,c,ry]),
cs=(x,z,w,d,h,fl)=>Cs.push({a:x-w/2,b:x+w/2,c:z-d/2,d:z+d/2,h,fl}),
cx=(x,z,w,d,h,c,fl)=>{v(x,h/2,z,w,h,d,c);cs(x,z,w,d,h,fl)},
/* peça colada na face (nx,nz) de um bloco, a u metros do centro da face */
fa=(x,z,w,d,nx,nz,u,y,lw,lh,t,c)=>v(x+(nx?nx*w/2:u),y,z+(nz?nz*d/2:u),nx?t*2:lw,lh,nx?lw:t*2,c),
/* escada de n degraus de 0,225 m que sobe até a borda (x,z) vindo da direção (dx,dz) */
esc=(x,z,w,dx,dz,n)=>{for(let i=1;i<=n;i++){const k=(i-.5)*.5;cx(x+dx*k,z+dz*k,dx?.5:w,dz?.5:w,.225*(n+1-i),i%2?PED2:PED,1)}},
/* telhado de quatro águas com beiral */
telhado=(x,z,w,d,y,r)=>{v(x,y+.1,z,w+1.1,.2,d+1.1,TEL2);v(x,y+.2+r/2,z,w+1,r,d+1,TEL,0,w>d?[(w-d)/(w+1),0]:[0,(d-w)/(d+1)]);v(x,y+.2+r,z,Math.max(.3,w-d),.18,Math.max(.3,d-w),0xe07a4c)},
/* casarão: parede c, barrado e janelas b. fs = faces com porta e janela; col 0 = sem colisão (casas da borda) */
casa=(x,z,w,d,h,c,b,fs,col=1)=>{if(col)cs(x,z,w,d,h);v(x,h/2,z,w,h,d,c);v(x,.45,z,w+.12,.9,d+.12,b);v(x,.96,z,w+.18,.12,d+.18,BR);v(x,h-.18,z,w+.36,.36,d+.36,BR);
for(const a of[-1,1])for(const e of[-1,1])v(x+a*(w/2-.17),h/2,z+e*(d/2-.17),.5,h,.5,BR);telhado(x,z,w,d,h,Math.min(w,d)*.2);
for(const[nx,nz,lisa]of fs){const l=nx?d:w,n=Math.max(1,(l-1)/2.9|0),p=(l-1)/n,an=h>5.6;if(an)fa(x,z,w,d,nx,nz,0,3.35,l,.16,.1,BR);
for(let i=0;i<n;i++){const u=(i-(n-1)/2)*p,q=(y,lw,lh,t,k)=>fa(x,z,w,d,nx,nz,u,y,lw,lh,t,k);
if(!lisa){if(i==n>>1){q(1.3,1.75,2.6,.09,BR);q(1.22,1.4,2.44,.12,b);q(1.22,.07,2.4,.15,0x3a2a22)}else{q(2,1.5,1.75,.09,BR);q(2,1.2,1.45,.12,b);q(2,.5,1.3,.14,0x2c4250);q(1.12,1.7,.12,.2,BR)}}
if(an){q(4.65,1.5,1.85,.09,BR);q(4.65,1.2,1.55,.12,b);q(4.65,.5,1.4,.14,0x2c4250);if((i+n)%2){q(3.72,1.9,.12,.42,BR);q(4.2,1.9,.07,.4,0x2e3338);q(3.95,1.9,.05,.4,0x2e3338)}}}}},
muro=(x,z,w,d,h,c=BR)=>{cx(x,z,w,d,h,c);v(x,.4,z,w+.1,.8,d+.1,0xe0a23c);v(x,h+.14,z,w+.36,.28,d+.36,TEL)},
/* mureta de pedra sobre um piso de altura b */
mureta=(x,z,w,d,b=0)=>{cx(x,z,w,d,b+.95,BR);v(x,b+.95,z,w+.16,.14,d+.16,PED);for(let u=-(w>d?w:d)/2+.5;u<(w>d?w:d)/2;u+=.9)v(x+(w>d?u:0),b+.48,z+(w>d?0:u),w>d?.3:w+.06,.55,w>d?d+.06:.3,PED2)},
caixa=(x,z,w,d,h,b=0)=>{cx(x,z,w,d,b+h,MAD);for(const y of[b+.08,b+h-.06])v(x,y,z,w+.1,.16,d+.1,MAD2);for(const s of[-1,1])v(x+s*(w/2-.07),b+h/2,z,.18,h-.05,d+.08,0x8f5530)},
frutas=(x,y,z,w,d,c)=>{v(x,y+.12,z,w,.24,d,MAD2);for(let i=0;i<6;i++)v(x+((i%3)-1)*w*.29,y+.27,z+((i/3|0)-.5)*d*.45,.24,.22,.24,c,i*.7)},
/* barraca de feira: a bancada protege, o toldo é só enfeite */
barraca=(x,z,gira,c)=>{const w=gira?1.5:3.4,d=gira?3.4:1.5;cx(x,z,w,d,1.05,MAD);v(x,1.05,z,w+.14,.1,d+.14,MAD2);v(x,.55,z,w+.06,.5,d+.06,c);
for(let i=0;i<3;i++){const u=(i-1)*1.08;frutas(x+(gira?0:u),1.1,z+(gira?u:0),.92,.92,[0xffb52e,0xe5402f,0x6fb43a,0xff7a2e,0xf6dc4a][(i+Math.abs(x*3+z|0))%5])}
for(const a of[-1,1])for(const e of[-1,1])v(x+a*(w/2+.2),1.4,z+e*(d/2+.2),.1,2.8,.1,BR);
for(let i=0;i<6;i++){const u=(i-2.5)*.68;for(const s of[-1,1])v(x+(gira?s*.62:u),2.98,z+(gira?u:s*.62),.68,.07,1.36,i%2?BR:c,gira?Math.PI/2:0,0,gira?s*.35:s*.35)}},
/* perua antiga, frente para -z */
kombi=(x,z,c)=>{cs(x,z,1.95,4.5,2);v(x,.72,z,1.95,.8,4.5,c);v(x,1.18,z,2,.12,4.54,BR);v(x,1.55,z,1.93,.75,4.4,BR,0,[.88,.93]);v(x,1.98,z,1.62,.12,3.9,c);v(x,.38,z,1.8,.2,4.6,0x3b3f45);
for(const a of[-1,1])for(const e of[-1.35,1.35]){v(x+a*.86,.36,z+e,.3,.72,.72,0x23262b);v(x+a*.99,.36,z+e,.08,.32,.32,BR)}
for(let i=0;i<3;i++)for(const a of[-1,1])v(x+a*.93,1.55,z-1.3+i*1.3,.08,.46,1.02,0x2c4250);for(const a of[-1,1]){v(x,1.55,z+a*2.14,1.5,.46,.08,0x2c4250);lz(x+a*.62,.86,z-2.27,.3,.3,.06,0xfff0b8);v(x+a*.7,.86,z+2.27,.2,.32,.06,0xd23a2a)}},
canteiro=(x,z,w,d)=>{cx(x,z,w,d,.8,PED);v(x,.8,z,w+.16,.12,d+.16,PED2);v(x,1,z,w-.3,.4,d-.3,VER,0,[.9,.9]);for(let i=0;i<w*d*1.3;i++)v(x+(R()-.5)*(w-.6),1.25,z+(R()-.5)*(d-.6),.18,.18,.18,[0xff5a3c,0xffc93c,0xf59ac0,BR][i%4],R()*3)},
palmeira=(x,z,h)=>{cs(x,z,.6,.6,h);for(let i=0;i<5;i++)v(x,h*(i+.5)/5,z,.56-i*.05,h/5,.56-i*.05,i%2?0xb39a74:0xa38a66,0,[.88,.88]);v(x,h+.3,z,.45,.9,.45,0x5d9a3e);
for(let i=0;i<9;i++){const a=i*.698+x,c=Math.cos(a),s=Math.sin(a),g=i%2?0x4f9a3c:0x3d8434;v(x+c*.95,h+.95,z-s*.95,1.9,.1,.55,g,a,0,0,.32);v(x+c*2.5,h+.88,z-s*2.5,1.6,.09,.5,g,a,0,0,-.45);v(x+c*3.55,h+.2,z-s*3.55,1,.08,.34,g,a,0,0,-.95)}},
/* ipê-amarelo; a copa fica acima de 3,3 m para não esconder ninguém */
ipe=(x,z)=>{canteiro(x,z,2.4,2.4);cs(x,z,.6,.6,4);v(x,2,z,.5,4,.5,0x6b4a35,0,[.7,.7]);for(let i=0;i<9;i++){const a=i*.8,r=i<7?1.5:.4;v(x+Math.cos(a)*r,4.3+(i%3)*.55+(i>6?.9:0),z+Math.sin(a)*r,1.9,1.5,1.9,[0xffc41f,0xffd23f,0xf5ae12][i%3],a)}},
lampiao=(x,z,b=0)=>{v(x,b+1.7,z,.14,3.4,.14,0x24332e);v(x,b+.2,z,.4,.4,.4,0x24332e);lz(x,b+3.6,z,.34,.44,.34,0xffe9a8);v(x,b+3.95,z,.6,.3,.6,0x24332e,0,[.2,.2])},
/* mesa de bar com guarda-sol */
mesa=(x,z,c)=>{cx(x,z,1.3,1.3,.9,BR);v(x,.9,z,1.5,.08,1.5,MAD);v(x,1.9,z,.08,2.2,.08,0x8a8f96);v(x,3,z,3,.6,3,c,.4,[0,0]);for(let i=0;i<4;i++){const a=i*1.571+.4;v(x+Math.cos(a)*1.25,.3,z+Math.sin(a)*1.25,.5,.6,.5,c,a)}},
/* arco sobre uma passagem ao longo de x (g=0) ou de z (g=1) */
arco=(x,z,l,g)=>{const p=(u,y,w,h,t,c,k)=>v(x+(g?0:u),y,z+(g?u:0),g?t:w,h,g?w:t,c,0,k);p(0,4.3,l+1,1.1,.9,0xf2b63c);p(0,3.72,l+.2,.16,1.1,BR);p(0,5,l+1.6,.3,1.3,TEL);for(const s of[-1,1]){p(s*(l/2-.3),3.45,.6,.5,.88,0xf2b63c);p(s*(l/2+.3),2,.7,4,1.05,BR)}p(0,5.6,1.6,.9,.9,0xf2b63c,g?[1,.4]:[.4,1])};

/* pisos */
const pedra=telaTex(512,512,g=>{g.fillStyle='#a98f70';g.fillRect(0,0,512,512);for(let r=0;r<16;r++)for(let i=-1;i<9;i++){const k=R();g.fillStyle=['#cdb794','#c4ac88','#d5c09f','#bfa782'][k*4|0];g.fillRect(i*64+(r%2?32:0)+2,r*32+2,60,28)}});
pedra.wrapS=pedra.wrapT=THREE.RepeatWrapping;pedra.repeat.set(M/3,M/3);
const f=new THREE.Mesh(new THREE.PlaneGeometry(2*M,2*M),new THREE.MeshLambertMaterial({map:pedra,color:0xeae4dc}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;sc.add(f);
/* calçada portuguesa em ondas na praça */
{const t=telaTex(256,256,g=>{g.fillStyle='#f1e8d6';g.fillRect(0,0,256,256);g.fillStyle='#5b5450';for(const y of[0,128]){g.beginPath();for(let x=0;x<=256;x+=8)g.lineTo(x,y+36+Math.sin(x/256*6.2832)*26);for(let x=256;x>=0;x-=8)g.lineTo(x,y+92+Math.sin(x/256*6.2832)*26);g.fill()}
g.fillStyle='rgba(150,130,105,.28)';for(let i=0;i<=16;i++){g.fillRect(i*16,0,1.5,256);g.fillRect(0,i*16,256,1.5)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,5);plac(t,1.5,.012,10,23,29,0,1,1).material.color.setHex(0xcfc6b8);v(1.5,.02,-4.6,23.4,.04,.4,PED2);v(1.5,.02,24.6,23.4,.04,.4,PED2)}

/* lajotas do adro e do calçadão elevado */
for(const[x,y,z,w,d]of[[-30,.685,-20,24,22],[37.5,1.36,4,9,14]]){const t=pedra.clone();t.needsUpdate=true;t.repeat.set(w/9,d/9);plac(t,x,y,z,w-.3,d-.3,0,1,1).material.color.setHex(0xe2dcd4)}

/* casas em volta da praça (a colisão da borda é uma parede só, de 8 m) */
[[0,-1],[0,1],[-1,0],[1,0]].forEach(([x,z])=>cs(x*(M+1),z*(M+1),x?2:2*M+4,z?2:2*M+4,8));
const CO=[[0xf2b63c,0x2f7d5b],[0xf6ead2,0x2f6fa8],[0xe57a55,0x7a3b2a],[0x86c5a4,0x2d6a5a],[0xf4a9a0,0x9a4350],[0x9fc9de,0x2f5f96],[0xf7d774,0xb0552e]];
[[0,-1],[0,1],[-1,0],[1,0]].forEach(([x,z],k)=>{for(let i=0;i<6;i++){const u=-35+i*14,q=CO[(i*3+k*2)%7],h=[6.6,5.2,7.4,6,7.8,5.4][(i+k*2)%6],w=13.9;casa(x?x*(M+3):u,z?z*(M+3):u,x?6:w,z?6:w,h,q[0],q[1],[[-x,-z]],0)}});

/* casarões que formam as ruas */
casa(-19,23.5,14,9,6.4,...CO[3],[[1,0],[-1,0],[0,1],[0,-1]]);
casa(-18,9.5,16,11,6.4,...CO[0],[[1,0,1],[-1,0],[0,1],[0,-1]]);
casa(-39,8.5,6,11,5,...CO[4],[[1,0],[0,1],[0,-1]]);
casa(20,20,14,14,6.6,...CO[2],[[1,0],[-1,0],[0,1],[0,-1]]);
casa(16.5,8,7,10,5,...CO[1],[[1,0],[-1,0],[0,-1]]);
casa(-11,-14.5,5,7,5,...CO[6],[[1,0],[-1,0],[0,1],[0,-1]]);
casa(.8,-20,11,7,6.4,...CO[5],[[1,0],[-1,0],[0,1],[0,-1]]);
casa(14,-20,6,6,5.2,...CO[3],[[1,0],[-1,0],[0,1],[0,-1]]);
casa(36.5,-35.5,11,13,5.2,...CO[2],[[-1,0],[0,1]]);

/* praça: chafariz, jardins e arcada */
for(const[w,d]of[[7.2,3.2],[3.2,7.2],[5.6,5.6]])cs(1,8,w,d,.9);
for(const a of[0,Math.PI/4]){v(1,.4,8,5.6,.8,5.6,PED,a);v(1,.86,8,5.75,.14,5.75,BR,a);v(1,.945,8,4.9,.03,4.9,0x4fb8cf,a);v(1,.955,8,3.2,.03,3.2,0x86d8e4,a)}
cx(1,8,1.3,1.3,2.5,PED);v(1,2.6,8,3,.35,3,PED2,Math.PI/4);v(1,2.6,8,3,.35,3,PED2);v(1,2.8,8,2.5,.06,2.5,0x86d8e4);v(1,3.4,8,.6,1.4,.6,PED,0,[.5,.5]);
for(let i=0;i<8;i++){const a=i*Math.PI/4;v(1+Math.cos(a)*1.75,1.85,8+Math.sin(a)*1.75,.12,1.8,.12,0xd9f5fa,a)}
/* a coruja no alto do chafariz */
v(1,4.4,8,.7,.75,.6,0xff5a3c);v(1,4.95,8,.85,.6,.7,0xff5a3c);for(const s of[-1,1]){v(1+s*.32,5.35,8,.2,.3,.2,0xb8351f,0,[0,0]);for(const e of[-1,1]){v(1+s*.2,4.98,8+e*.36,.26,.26,.04,0xffc93c);v(1+s*.2,4.98,8+e*.385,.12,.16,.03,0x0b1020)}}for(const e of[-1,1])v(1,4.82,8+e*.4,.12,.16,.1,0xffb347);
canteiro(0,27.5,9,2.2);cx(0,27.5,8,.8,2.3,0x3a7d3f);v(0,2.35,27.5,8.1,.2,.9,0x4f9a4a);
ipe(-6,17);ipe(9,-1);ipe(-22,-2.5);canteiro(-6.5,.5,3.4,1.8);
for(let i=0;i<6;i++){const x=-6.8+i*3.35;cx(x,-9,.95,.95,3.5,BR);v(x,.3,-9,1.2,.6,1.2,PED2);v(x,3.35,-9,1.25,.3,1.25,PED2);if(i<5)for(const s of[-1,1])v(x+1.675+s*.95,3.62,-9,.5,.4,.8,0xf2b63c)}
v(1.6,4.2,-9,18.3,.85,.95,0xf2b63c);v(1.6,4.75,-9,18.8,.24,1.5,TEL2);v(1.6,5.05,-9,18.7,.45,1.4,TEL,0,[1,0]);
/* portal da praça para a igreja */
muro(-12,-9,.8,4,4);muro(-12,1.5,.8,5,4);arco(-12,-4,6,1);

/* site A: adro elevado da igreja */
const HA=.675;cx(-30,-20,24,22,HA,PED,1);
esc(-30,-9,12,0,1,3);esc(-18,-22,7,1,0,3);esc(-20.5,-31,4,0,-1,3);
mureta(-39,-9.3,6,.5,HA);mureta(-21,-9.3,6,.5,HA);mureta(-18.3,-28.2,.5,5,HA);mureta(-18.3,-14,.5,9,HA);
cx(-34.5,-37,15,12,9,0xfaf4e6);cx(-24.9,-33,4.2,4,12,0xfaf4e6);
v(-34.5,.8,-37,15.2,1.6,12.2,0xe6b23f);v(-24.9,.8,-33,4.4,1.6,4.2,0xe6b23f);for(const x of[-41.6,-27.4])v(x,4.5,-31.1,.7,9,.7,0xe6b23f);for(const a of[-1,1])for(const e of[-1,1])v(-24.9+a*1.95,6,-33+e*1.85,.5,12,.5,0xe6b23f);
v(-34.5,9.1,-37,15.6,.4,12.6,0xe6b23f);v(-34.5,11.2,-37.4,15.4,3.8,12,TEL,0,[0,1]);v(-34.5,11.1,-31.2,14,3.8,.6,0xfaf4e6,0,[.12,1]);v(-34.5,13.6,-31.2,.25,2,.25,0xe6b23f);v(-34.5,13.9,-31.2,1,.25,.25,0xe6b23f);
v(-34.5,2.2,-30.95,4,4.4,.3,0xe6b23f);v(-34.5,2.2,-30.85,3.1,3.9,.3,0x2f7d5b);v(-34.5,2.2,-30.7,.1,3.9,.06,0x1f4d3a);v(-34.5,4.7,-30.95,4.4,.8,.3,0xe6b23f,0,[.3,1]);
for(const x of[-39.2,-29.8]){v(x,6.2,-30.96,1.7,2.4,.2,0xe6b23f);v(x,6.2,-30.88,1.2,1.9,.2,0x3f7fb0)}for(const a of[0,Math.PI/4])v(-34.5,7.2,-30.96,1.5,1.5,.2,0x3f7fb0,0,0,0,a);
v(-24.9,12.1,-33,5,.4,4.8,0xe6b23f);v(-24.9,14,-33,4.4,3.6,4.2,TEL,0,[0,0]);for(const e of[-1,1]){v(-24.9,9.9,-33+e*2.02,1.7,2.4,.12,0x3b3327);v(-24.9+e*2.12,9.9,-33,.12,2.4,1.6,0x3b3327);v(-24.9,9.8,-33+e*2.1,.9,.9,.12,0xd9a032,0,[.55,1])}
cx(-24.5,-16,2.6,2.6,HA+.5,PED2);cx(-24.5,-16,1.7,1.7,HA+1.5,PED);v(-24.5,HA+3,-16,.4,3.2,.4,BR);v(-24.5,HA+3.7,-16,1.7,.4,.4,BR);
caixa(-35.5,-15,2.2,2.2,1.3,HA);caixa(-39.3,-26.6,2.6,2.6,2.5,HA);mureta(-29.5,-26.3,4,.7,HA);palmeira(-40.4,-12,8.5);palmeira(-20,-10.8,8.5);

/* site B: feira */
barraca(24,-20.5,0,0xe5533a);barraca(32.5,-22.5,0,0x2f8f6a);barraca(36,-14.5,1,0xf0a62a);barraca(23.6,-11.6,1,0x3f86c4);barraca(31,-9,0,0xe5533a);
kombi(39.6,-22.5,0xf0a62a);caixa(28.4,-20.6,1.2,1.2,1.05);caixa(39.8,-9,2.4,2.4,1.4);caixa(20.3,-25.6,1.6,1.6,1.3);
muro(18.7,-27.4,3.4,.8,4);muro(29,-27.4,4,.8,4);arco(23.7,-27.4,6.6,0);muro(22.2,-4.5,8.4,.8,3.6);mureta(18.2,-7,.5,4.2);

/* ladeira da direita: calçadão elevado que olha para a feira */
cx(37.5,4,9,14,1.35,PED2,1);esc(37.5,11,6,0,1,5);esc(37.5,-3,6,0,-1,5);mureta(33.3,-.5,.5,5,1.35);mureta(33.3,8.7,.5,4.6,1.35);caixa(40.3,3.6,2,2.4,1.25,1.35);v(35,1.7,10.6,2,.6,.5,VER);
/* ruas */
kombi(30.2,7.5,0xd8432f);kombi(-34.2,20.5,0x3f9a86);caixa(-28,1.5,2.4,2.4,1.4);caixa(-37.5,-2.5,3,2,1.4);caixa(-29,30.5,2.4,2.4,1.4);caixa(30,29.5,3,2,1.4);canteiro(39,20,2.6,2.6);palmeira(39,20,8);palmeira(-39,30,9);palmeira(-40,-5.5,8);palmeira(12,-14,7.5);palmeira(28.6,-1.6,7.5);
mesa(23.8,10,0xe5533a);mesa(24.2,5,0xf0a62a);mesa(9.6,20,0x2f8f6a);caixa(6.8,-13.6,2,2,1.3);caixa(-6.7,-29.5,2,2,1.4);canteiro(9.2,-31,3,1.8);
for(const q of[[-8.9,3.3],[11.8,2.2],[-9.6,21],[11.8,24],[-26.8,17],[28,16],[-16,-7.3],[17.6,-15.8],[32.6,-26],[-7,-31]])lampiao(...q);for(const q of[[-37,-10.4],[-18.9,-19.1]])lampiao(q[0],q[1],HA);

/* bandeirinhas de festa por cima da praça e das ruas */
const CB=[0xff5a3c,0xffc93c,0x3fa66b,0x4a9ad4,0xf59ac0,BR],varal=(x0,z0,x1,z1,y=5.4)=>{const l=Math.hypot(x1-x0,z1-z0),n=l/.62|0,a=-Math.atan2(z1-z0,x1-x0),p=u=>[x0+(x1-x0)*u,y-Math.sin(u*Math.PI)*l*.045,z0+(z1-z0)*u];
for(let i=0;i<n;i++){const q=p((i+.5)/n);v(q[0],q[1],q[2],l/n+.02,.03,.03,0x6b5a4a,a);v(q[0],q[1]-.23,q[2],.36,.44,.03,CB[i%6],a)}};
varal(-10,5,13,3.6,4.7);varal(-10,14.5,13,12.2,5.4);varal(-12,20,13,18.5,5.6);varal(-12,27,13,26,5.6);varal(-36,5,-26,6,4.8);varal(-36,13,-26,14,4.8);varal(27,14,42,15,5.4);varal(27,25,42,24,5.4);varal(17,-19,33,-29,4.9);varal(-8.5,-14,-4.7,-17,4.8);varal(20,-4.5,42,-6,4.6);

/* malhas finais: tudo numa só, para o celular desenhar em poucas chamadas */
const mp=new THREE.Mesh(junta(vis),new THREE.MeshLambertMaterial({vertexColors:true}));sc.add(mp);sc.add(new THREE.Mesh(junta(luz,1),new THREE.MeshBasicMaterial({vertexColors:true})));
{const o=new THREE.Mesh(junta(vis,1,.14),OM);o.visible=!!S.ol;sc.add(o);OL.push(o)}
/* pinturas: sites, setas e a marca */
const cA='#d9641a',cB='#1f6fc0',[a,b]=TMAP[0].s;plac(alvo('A',cA),a[0],HA+.05,a[1],14,14,0,1);plac(alvo('B',cB),b[0],.02,b[1],14,14,0,1);label('A',...a);label('B',...b);
const placa=(l,c,e,x,y,z,ry)=>{const s=Math.sin(ry),k=Math.cos(ry);const m=new THREE.Mesh(shg(new THREE.BoxGeometry(2.7,1.35,.12)),LM(BR));m.position.set(x+s*.2,y,z+k*.2);m.rotation.y=ry;sc.add(m);plac(seta(l,c,e),x+s*.28,y,z+k*.28,2.4,1.2,ry)};
placa('A',cA,1,-15.5,4.05,28,0);placa('B',cB,0,16.5,4.05,27,0);placa('A',cA,1,-11.6,2.6,1.2,Math.PI/2);placa('B',cB,0,14,3.9,-17,0);placa('A',cA,0,-11,3.9,-18,Math.PI);placa('B',cB,1,14,3.9,-23,Math.PI);placa('B',cB,0,21.5,2.4,-4.1,0);
{const t=telaTex(512,128,g=>{g.fillStyle='#24304f';g.fillRect(0,0,512,128);sim(g,'i-strix',8,8,1.75);sim(g,'i-marca',146,16,1.02)});plac(t,-9.86,2.15,9.5,7.6,1.9,Math.PI/2,0,1)}
/* céu de fim de tarde, sol redondo como a lua do Telhados e a cidade nos morros */
ceuGrad(CEU,0x3f9fdc,.5);const SD=[.62,.5,.44];
astro(SD,190,.75,telaTex(128,128,c=>{const q=c.createRadialGradient(64,64,16,64,64,64);q.addColorStop(0,'rgba(255,240,190,.9)');q.addColorStop(1,'rgba(255,225,160,0)');c.fillStyle=q;c.fillRect(0,0,128,128)}),281);
astro(SD,40,1,telaTex(256,256,c=>{c.fillStyle='#fff6cf';c.beginPath();c.arc(128,128,126,0,7);c.fill()}),280);nuvens();
{const m=[];for(let i=0;i<18;i++){const a=(i+R()*.5)/18*6.283,D=118+R()*34,h=20+R()*30,x=Math.cos(a)*D,z=Math.sin(a)*D,w=46+R()*26,ry=-a+Math.PI/2;m.push([x,h/2-4,z,w,h,w*.7,[0x5fa35a,0x74b064,0x4f9355][i%3],ry,[.45,.4]]);
for(let k=0;k<9;k++){const t=R()*.7,u=(R()-.5)*w*.55,r=D-w*.35*(1-t*.6)-.5,y=h*t-3,X=Math.cos(a)*r+Math.cos(ry)*u,Z=Math.sin(a)*r-Math.sin(ry)*u,q=CO[(i+k)%7][0];m.push([X,y+1.5,Z,4,5,4,q,ry],[X,y+4.7,Z,4.6,1.5,4.6,TEL,ry,[0,0]])}}
sc.add(new THREE.Mesh(junta(m),new THREE.MeshLambertMaterial({vertexColors:true})))}
shadowAll();mp.castShadow=!!S.fx}
