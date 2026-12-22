/* Strix FPS — Battle Royale: mapa, baús, itens, avião, scanner */
/* ---------- Battle Royale: mapa ---------- */
const AR=[['Vila',-40,30,42],['Base Militar',78,-70,34],['Porto',-90,92,36],['Lago',62,70,38],['Floresta',-75,-70,48],['Pico',112,0,28],['Fazenda',10,-100,34],['Torre',0,0,14],['Aeroporto',110,-130,50],['Deserto',-120,-125,44],['Mina Norte',30,-20,30],['Mina Oeste',-110,40,30]];
const areaName=(px=P.p.x,pz=P.p.z)=>{let b='Campo aberto',bd=1e9;for(const a of (S.brv=='classic'?AR.slice(0,8):AR)){const d=Math.hypot(px-a[1],pz-a[2]);if(d<a[3]&&d<bd){bd=d;b=a[0]}}return b};
let CPM=[],CPR=[];
const bldOf=p=>BLD.find(q=>Math.abs(p.x-q.x)<q.hw&&Math.abs(p.z-q.z)<q.hd);
function exitT(b,q){if(b.ex!==q&&Math.hypot(b.p.x-q.sx,b.p.z-q.sz)<1.4)b.ex=q;return b.ex===q?[q.ox,q.oz]:[q.sx,q.sz]}
function buildBRC(){CP=[];CPM=[];CPR=[];
const pl=(x,z,w,d,c,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({color:c}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);sc.add(m);return m},
disc=(x,z,r,c,y)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,36),new THREE.MeshLambertMaterial({color:c}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);sc.add(m)},
road=(x1,z1,x2,z2)=>{const dx=x2-x1,dz=z2-z1,m=pl((x1+x2)/2,(z1+z2)/2,Math.hypot(dx,dz),5,0x3a3d44,.03);m.rotation.z=Math.atan2(-dz,dx)},
tag=(t,x,z,y)=>{const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.font='bold 76px Arial';g.textAlign='center';g.lineWidth=10;g.strokeStyle='#000';g.strokeText(t,256,94);g.fillStyle='#fff';g.fillText(t,256,94);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));sp.scale.set(36,9,1);sp.position.set(x,y,z);sc.add(sp)},
tree=(x,z,s)=>{box(x,z,.8*s,.8*s,3*s,0x6b4a2b);const cr=new THREE.Mesh(new THREE.ConeGeometry(2.2*s,5.5*s,8),new THREE.MeshLambertMaterial({color:new THREE.Color().setHSL(.3+R()*.05,.5,.26+R()*.1)}));cr.position.set(x,3*s+2.2*s,z);sc.add(cr)},
mount=(x,z,base,n)=>{for(let k=0;k<n;k++){const w=base-k*base/(n+1);box(x,z,w,w,.45*(k+1),k<3?0x5a8a48:k<5?0x7b7466:0xf0f4f8)}};
disc(0,0,10,0x8a8f98,.02);[[-40,30],[78,-70],[-90,92],[10,-100],[62,70]].forEach(a=>road(0,0,a[0],a[1]));
box(0,0,1.6,1.6,34,0xa0a6b0);box(0,0,5,5,1,0x6f747c);tag('Torre',0,0,42);
for(let i=0;i<3;i++)for(let j=0;j<2;j++)house(-40+(i-1)*22,30+(j-.5)*22);building(-40,0);box(-10,30,6,6,22,0x9a8f7a);disc(-40,30,9,0xb9b2a0,.02);tag('Vila',-40,30,30);CP.push([-45,30],[-35,30]);
{const x=78,z=-70,c=0x6d6f66;box(x,z-22,44,1.2,4,c);box(x-14,z+22,16,1.2,4,c);box(x+14,z+22,16,1.2,4,c);box(x-22,z-14,1.2,16,4,c);box(x-22,z+14,1.2,16,4,c);box(x+22,z,1.2,44,4,c);
[[-22,-22],[22,-22],[-22,22],[22,22]].forEach(q=>box(x+q[0],z+q[1],5,5,10,0x55574f));building(x-6,z-8);box(x+12,z+10,3,3,1.5,0x6b5a3a);box(x+15,z+13,3,3,3,0x6b5a3a);box(x+12,z-12,6,6,5,0x8a2a2a);disc(x,z+10,6,0x7a6a4a,.02);tag('Base Militar',x,z,30);CP.push([x+8,z+16],[x-14,z+12],[x+14,z-4],[x-4,z+8])}
{const cs=[0xc0392b,0x2980b9,0xf1c40f,0x27ae60,0x8e44ad];for(let r=0;r<3;r++)for(let c=0;c<4;c++)if(R()<.8)box(-111+c*14,78+r*7,12,2.6,2.6,cs[R()*5|0]);building(-85,115);disc(-90,92,40,0x9a9588,.015);tag('Porto',-90,92,22);for(let i=0;i<5;i++)CP.push([-111+R()*42,81+R()*14])}
disc(62,70,38,0xd8c58a,.015);disc(62,70,30,0x2f7fd0,.025);pl(38,70,14,2.5,0x8a6a3a,.04);tag('Lago',62,70,16);
mount(112,0,50,7);tag('Pico',112,0,30);mount(-110,0,34,5);mount(0,118,34,5);
{const x=10,z=-100;building(x,z);box(x+26,z-6,5,5,11,0x9aa7b5);pl(x-35,z+24,30,18,0x9b7a30,.02);pl(x+30,z+26,26,16,0x6f9a3a,.02);for(let i=0;i<5;i++)box(x-20+R()*50,z+14+R()*8,1.6,1.6,1.4,0xc9a84a);tag('Fazenda',x,z,24);CP.push([x+18,z+10],[x-12,z+16],[x+22,z+4])}
for(let i=0;i<55;i++){const a=R()*6.283,r=Math.sqrt(R())*47,x=-75+Math.cos(a)*r,z=-70+Math.sin(a)*r;if(!Cs.some(c=>x>c.a-1.5&&x<c.b+1.5&&z>c.c-1.5&&z<c.d+1.5))tree(x,z,.9+R()*.5)}
tag('Floresta',-75,-70,22);
for(let i=0;i<14;i++){const a=R()*6.283,x=62+Math.cos(a)*(41+R()*5),z=70+Math.sin(a)*(41+R()*5);if(Math.abs(x)<M-4&&Math.abs(z)<M-4&&!Cs.some(c=>x>c.a-1.5&&x<c.b+1.5&&z>c.c-1.5&&z<c.d+1.5))tree(x,z,.8+R()*.5)}
for(let i=0;i<22;i++){const p=rp(4);tree(p.x,p.z,.8+R()*.6)}
for(let i=0;i<8;i++){const p=rp(8);house(p.x,p.z)}for(let i=0;i<30;i++){const p=rp(3);box(p.x,p.z,2+R()*3,2+R()*3,1.5+R()*2.5,0x777777)}}
function buildBR(){if(S.brv=='classic'){buildBRC();return}CP=[];CPM=[];CPR=[];
const pl=(x,z,w,d,c,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({color:c}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);sc.add(m);return m},
disc=(x,z,r,c,y)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,36),new THREE.MeshLambertMaterial({color:c}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);sc.add(m)},
road=(x1,z1,x2,z2)=>{const dx=x2-x1,dz=z2-z1,m=pl((x1+x2)/2,(z1+z2)/2,Math.hypot(dx,dz),5,0x3a3d44,.03);m.rotation.z=Math.atan2(-dz,dx)},
tag=(t,x,z,y)=>{const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.font='bold 76px Arial';g.textAlign='center';g.lineWidth=10;g.strokeStyle='#000';g.strokeText(t,256,94);g.fillStyle='#fff';g.fillText(t,256,94);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));sp.scale.set(36,9,1);sp.position.set(x,y,z);sc.add(sp)},
tree=(x,z,s)=>{box(x,z,.8*s,.8*s,3*s,0x6b4a2b);const cr=new THREE.Mesh(new THREE.ConeGeometry(2.2*s,5.5*s,8),new THREE.MeshLambertMaterial({color:new THREE.Color().setHSL(.3+R()*.05,.5,.26+R()*.1)}));cr.position.set(x,3*s+2.2*s,z);sc.add(cr)},
mount=(x,z,base,n)=>{for(let k=0;k<n;k++){const w=base-k*base/(n+1);box(x,z,w,w,.45*(k+1),k<3?0x5a8a48:k<5?0x7b7466:0xf0f4f8)}},
stairs=(x0,z0,dx,dz,n,wd,h0,dh)=>{for(let k=0;k<n;k++)box(x0+dx*k,z0+dz*k,dx?Math.abs(dx):wd,dz?Math.abs(dz):wd,h0+dh*(k+1),0x7b8088)},
tower=(x,z,H)=>{const n=Math.round(H),run=18/n;box(x,z,18,18,H,0x9aa0a8);stairs(x-9+run/2,z+10.2,run,0,n,2.4,0,.5);box(x+10.2,z+10.2,2.4,2.4,H/2,0x7b8088);stairs(x+10.2,z+9-run/2,0,-run,n,2.4,H/2,.5);box(x-5,z+4,2.4,2.4,H+1.3,0x6b5a3a);box(x+3,z-5,2.4,2.4,H+1.3,0x6b5a3a);box(x+6,z+6,.4,.4,H+7,0xaaaaaa);CPR.push([x-2,z-2,H])},
mine=(x,z)=>{const c=0x6b5a45,r=0x5a5248;box(x,z-14,54,10,3.5,c);box(x,z+14,54,10,3.5,c);box(x-20.5,z,13,18,3.5,c);box(x+20.5,z,13,18,3.5,c);
stairs(x-13.3,z,1.4,0,6,5,3.5,-.5);stairs(x+13.3,z,-1.4,0,6,5,3.5,-.5);stairs(x,z+27.4,0,-1.4,7,6,0,.5);
box(x+3,z-4,12,1,3.5,r);box(x-3,z+4,12,1,3.5,r);box(x-5,z-8,1.2,1.2,3.5,0x6b4a2b);box(x+6,z+8,1.2,1.2,3.5,0x6b4a2b);box(x-3,z-7,3,1.6,1.2,0x7a5a3a);box(x+3,z+7,3,1.6,1.2,0x7a5a3a);
pl(x,z-.6,26,.25,0x444444,.04);pl(x,z+.6,26,.25,0x444444,.04);tag('Mina',x,z,24);[[-9,-6],[9,-6],[-9,6],[9,6],[0,0]].forEach(q=>CPM.push([x+q[0],z+q[1]]))},
lamp=(x,z)=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.2,4.4,.2),new THREE.MeshLambertMaterial({color:0x555555}));p.position.set(x,2.2,z);const l=new THREE.Mesh(new THREE.BoxGeometry(.8,.2,.8),new THREE.MeshBasicMaterial({color:0xffe9a0}));l.position.set(x,4.5,z);sc.add(p);sc.add(l)},
lamps=(x1,z1,x2,z2,n)=>{const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);for(let i=1;i<=n;i++){const t=i/(n+1);lamp(x1+dx*t-dz/L*4,z1+dz*t+dx/L*4)}};
// minas (buracos com loot melhor) — antes das árvores
mine(30,-20);mine(-110,40);
disc(0,0,10,0x8a8f98,.02);[[-40,30],[78,-70],[-90,92],[10,-100],[62,70],[110,-130],[-120,-125]].forEach(a=>road(0,0,a[0],a[1]));
lamps(0,0,-40,30,6);lamps(0,0,78,-70,8);lamps(0,0,10,-100,8);lamps(0,0,-90,92,9);lamps(0,0,62,70,7);lamps(0,0,110,-130,10);
// Torre central
box(0,0,1.6,1.6,34,0xa0a6b0);box(0,0,5,5,1,0x6f747c);tag('Torre',0,0,42);
// Vila (com prédios altos que sobem)
for(let i=0;i<3;i++)for(let j=0;j<2;j++)house(-40+(i-1)*22,30+(j-.5)*22);building(-40,0);box(-10,30,6,6,22,0x9a8f7a);disc(-40,30,9,0xb9b2a0,.02);tag('Vila',-40,30,30);CP.push([-45,30],[-35,30]);
tower(-68,58,12);tower(-8,64,12);tower(-22,-48,12);
// Base militar
{const x=78,z=-70,c=0x6d6f66;box(x,z-22,44,1.2,4,c);box(x-14,z+22,16,1.2,4,c);box(x+14,z+22,16,1.2,4,c);box(x-22,z-14,1.2,16,4,c);box(x-22,z+14,1.2,16,4,c);box(x+22,z,1.2,44,4,c);
[[-22,-22],[22,-22],[-22,22],[22,22]].forEach(q=>box(x+q[0],z+q[1],5,5,10,0x55574f));building(x-6,z-8);box(x+12,z+10,3,3,1.5,0x6b5a3a);box(x+15,z+13,3,3,3,0x6b5a3a);box(x+12,z-12,6,6,5,0x8a2a2a);disc(x,z+10,6,0x7a6a4a,.02);tag('Base Militar',x,z,30);CP.push([x+8,z+16],[x-14,z+12],[x+14,z-4],[x-4,z+8])}
// Porto
{const cs=[0xc0392b,0x2980b9,0xf1c40f,0x27ae60,0x8e44ad];for(let r=0;r<3;r++)for(let c=0;c<4;c++)if(R()<.8)box(-111+c*14,78+r*7,12,2.6,2.6,cs[R()*5|0]);building(-85,115);tower(-52,98,12);disc(-90,92,40,0x9a9588,.015);tag('Porto',-90,92,22);for(let i=0;i<5;i++)CP.push([-111+R()*42,81+R()*14])}
// Lago
disc(62,70,38,0xd8c58a,.015);disc(62,70,30,0x2f7fd0,.025);pl(38,70,14,2.5,0x8a6a3a,.04);tag('Lago',62,70,16);
// Pico e colinas
mount(112,0,50,7);tag('Pico',112,0,30);mount(-110,0,34,5);mount(0,118,34,5);
// Fazenda
{const x=10,z=-100;building(x,z);box(x+26,z-6,5,5,11,0x9aa7b5);pl(x-35,z+24,30,18,0x9b7a30,.02);pl(x+30,z+26,26,16,0x6f9a3a,.02);for(let i=0;i<5;i++)box(x-20+R()*50,z+14+R()*8,1.6,1.6,1.4,0xc9a84a);tag('Fazenda',x,z,24);CP.push([x+18,z+10],[x-12,z+16],[x+22,z+4])}
// Aeroporto
{const x=110,z=-130;pl(x,z,110,12,0x2f3238,.03);for(let i=0;i<9;i++)pl(x-48+i*12,z,6,.6,0xffffff,.04);building(x-34,z-26);building(x,z-26);building(x+34,z-26);tower(x+48,z-62,12);box(x-20,z+14,6,6,2,0x6b6f78);box(x+22,z+16,10,3,1.6,0xc9a84a);tag('Aeroporto',x,z,30)}
// Deserto
{const x=-120,z=-125;disc(x,z,44,0xd9bf7e,.015);house(x-18,z-8);house(x+20,z-14);house(x-4,z+20);for(let i=0;i<18;i++){const a=R()*6.283,r=Math.sqrt(R())*40,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(!Cs.some(c=>px>c.a-1.5&&px<c.b+1.5&&pz>c.c-1.5&&pz<c.d+1.5))box(px,pz,.7,.7,2.4,0x3a7a3a)}disc(x+10,z+8,7,0x2f7fd0,.025);tag('Deserto',x,z,22)}
// Floresta e árvores
for(let i=0;i<60;i++){const a=R()*6.283,r=Math.sqrt(R())*47,x=-75+Math.cos(a)*r,z=-70+Math.sin(a)*r;if(!Cs.some(c=>x>c.a-1.5&&x<c.b+1.5&&z>c.c-1.5&&z<c.d+1.5))tree(x,z,.9+R()*.5)}
tag('Floresta',-75,-70,22);
for(let i=0;i<14;i++){const a=R()*6.283,x=62+Math.cos(a)*(41+R()*5),z=70+Math.sin(a)*(41+R()*5);if(Math.abs(x)<M-4&&Math.abs(z)<M-4&&!Cs.some(c=>x>c.a-1.5&&x<c.b+1.5&&z>c.c-1.5&&z<c.d+1.5))tree(x,z,.8+R()*.5)}
for(let i=0;i<34;i++){const p=rp(4);tree(p.x,p.z,.8+R()*.6)}
for(let i=0;i<10;i++){const p=rp(8);house(p.x,p.z)}for(let i=0;i<40;i++){const p=rp(3);box(p.x,p.z,2+R()*3,2+R()*3,1.5+R()*2.5,0x777777)}}
/* ---------- Battle Royale: raridades, baús e itens ---------- */
const RARN=['Comum','Incomum','Raro','Épico','Lendário','Mítico'],RARC=[0xffffff,0x6fdc6f,0x4aa3ff,0xc77dff,0xffc400,0xff2a2a],rar=i=>W[i].rar!=null?W[i].rar:(p=>p<1000?0:p<2000?1:p<3000?2:p<4500?3:4)(W[i].price),rcol=i=>RARC[rar(i)],iname=it=>it.k=='w'?W[it.i].n:it.k=='h'?'Kit Médico':it.k=='e'?'Escudo':'Munição';
function mkChest(x,z,y=0,o={}){const g=new THREE.Group(),inn=new THREE.Group(),lid=new THREE.Group(),wd=new THREE.MeshLambertMaterial({color:0x8b5a2b}),gd=new THREE.MeshLambertMaterial({color:0xd4a017}),
bm=(par,w,h,d,px,py,pz,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(px,py,pz);par.add(q)};
bm(inn,1.1,.5,.75,0,.25,0,wd);bm(inn,.1,.52,.78,-.32,.26,0,gd);bm(inn,.1,.52,.78,.32,.26,0,gd);
lid.position.set(0,.5,-.37);bm(lid,1.12,.22,.77,0,.11,.37,wd);bm(lid,1.0,.1,.7,0,.26,.37,wd);bm(lid,.1,.26,.8,-.32,.12,.37,gd);bm(lid,.1,.26,.8,.32,.12,.37,gd);inn.add(lid);bm(inn,.14,.16,.06,0,.47,.4,gd);
g.add(inn);g.position.set(x,y,z);g.rotation.y=R()*6.283;sc.add(g);Chests.push({p:new V3(x,y,z),g,inn,lid,pr:0,act:0,open:0,rare:!!o.rare,roof:!!o.roof,nb:!!o.rare})}
function spawnChests(){const pts=[];H.forEach(h=>pts.push([h[0]+(R()-.5)*4,h[1]+(R()-.5)*3]));CP.forEach(p=>pts.push(p));for(let i=0;i<(S.brv=='classic'?30:48);i++){const p=rp(3);pts.push([p.x,p.z])}pts.forEach(p=>mkChest(p[0],p[1]));CPM.forEach(p=>mkChest(p[0],p[1],0,{rare:1}));CPR.forEach(p=>mkChest(p[0],p[1],p[2],{rare:1,roof:1}))}
const LTN=[8,2,9,3,4,10,5,12,6,13,11,7,14,15,3,4,2,9,18,19,20,21,22,29,14,15],RW=[5,12,11,10,21,22,23,24,3,4,13,6],MY=[25,26,27,28];
function rollLoot(rare){const o=[];if(rare){o.push(['w',R()<.14?MY[R()*4|0]:RW[R()*RW.length|0]]);o.push(R()<.5?['h',16]:['e',17]);o.push(R()<.5?['e',17]:['w',[29,14,15,7][R()*4|0]]);if(R()<.4)o.push(['a',0])}
else{const n=2+(R()<.35?1:0);for(let k=0;k<n;k++){const r=R();o.push(r<.42?['w',LTN[R()*LTN.length|0]]:r<.68?['h',16]:r<.9?['e',17]:['a',0])}}return o}
function mkItemMesh(k,i){const g=new THREE.Group(),mt=(c,e,ei)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0,emissiveIntensity:ei||.4}),bm=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o};let c=0xffd24a,my=0;
if(k=='w'){c=rcol(i);my=rar(i)==5;const a3=arma(i,'lo',SKN[0].c);if(a3){a3.rotation.y=W[i].util||W[i].cons?0:Math.PI/2;a3.scale.setScalar(ARM[i].cs||2);g.add(a3)}else{const m=mt(c,c,my?.9:.4);bm(.9,.14,.26,0,0,0,m);bm(.22,.28,.2,-.28,-.15,0,m)}}
else if(k=='h'||k=='e'){c=k=='h'?0xff4455:0x44aaff;const j=k=='h'?16:17,a3=arma(j,'lo',0xffffff);if(a3){a3.scale.setScalar(ARM[j].cs);g.add(a3)}else if(k=='h'){bm(.5,.4,.4,0,0,0,mt(0xffffff,0x555555));bm(.34,.1,.06,0,0,.21,mt(0xdd2222,0xdd2222));bm(.1,.34,.06,0,0,.21,mt(0xdd2222,0xdd2222))}else bm(.42,.42,.18,0,0,0,mt(0x3399ff,0x3399ff)).rotation.z=.785}
else{bm(.5,.3,.34,0,0,0,mt(0x3a6b2a,0x1a3a10));bm(.52,.06,.36,0,.1,0,mt(0xffd24a,0xffd24a))}
bm(my?.12:.07,my?3.4:1.6,my?.12:.07,0,my?2:1.1,0,new THREE.MeshBasicMaterial({color:c}));return g}
function addItem(k,i,p,ttl,am){const g=mkItemMesh(k,i),y=(p.y||0)+.35;g.position.set(p.x,y,p.z);sc.add(g);Items.push({k,i,p:new V3(p.x,y,p.z),y0:y,g,ttl:ttl==null?null:ttl,am:am||null,ph:R()*6,dead:0})}
const removeItem=it=>{it.dead=1;sc.remove(it.g)};
function popChest(c){c.open=1;c.lid.rotation.x=-1.3;c.inn.rotation.z=0;c.inn.position.x=0;ns(.15,.3,1500);tn(500,.1,'square',.12);rollLoot(c.rare).forEach(([k,i])=>{const a=R()*6.283,r=1.3+R()*1.1;addItem(k,i,{x:c.p.x+Math.cos(a)*r,y:c.p.y,z:c.p.z+Math.sin(a)*r})})}
function chestsTick(dt){for(const c of Chests){if(c.open)continue;if(c.act)c.act=0;else c.pr=Math.max(0,c.pr-dt*2);if(c.pr>=2){popChest(c);continue}c.inn.rotation.z=c.pr>0?Math.sin((G.time||0)*45)*.08:0;c.inn.position.x=c.pr>0?Math.sin((G.time||0)*60)*.03:0}}
function dropW(j){const a=P.am[j];addItem('w',j,{x:P.p.x-Math.sin(yaw)*1.2,y:P.p.y,z:P.p.z-Math.cos(yaw)*1.2},10,{m:a.m,r:a.r});P.o[j]=0;P.up[j]=null}
function dropDeath(e){let i=-1;if(e.isP){i=W.findIndex((w,j)=>P.o[j]&&w.slot==3&&!w.util);if(i<0)i=W.findIndex((w,j)=>P.o[j]&&w.slot==2&&j>1)}else if(e.w>1)i=e.w;if(i>0)addItem('w',i,{x:e.p.x+(R()-.5),y:e.p.y,z:e.p.z+(R()-.5)},10,e.isP?{m:P.am[i].m,r:P.am[i].r}:null)}
function pickup(it){if(it.k=='w'){const w=W[it.i];if(P.o[it.i]&&!w.util){P.am[it.i].r+=w.res;msg('+ munição '+w.n,1500)}else{if(!w.util){const have=W.findIndex((x,j)=>P.o[j]&&x.slot==w.slot&&!(x.util||x.cons));if(have>=0)dropW(have)}give(it.i);if(it.am&&!w.util)P.am[it.i]={m:it.am.m,r:it.am.r};msg('Pegou '+w.n+' ('+RARN[rar(it.i)]+')',1800)}}
else if(it.k=='h'||it.k=='e'){const gi=it.k=='h'?16:17;give(gi);msg(W[gi].n+' (tecla '+kn(KB['s'+W[gi].slot])+', segure o tiro 1 s)',2500)}
else{W.forEach((w,i)=>{if(P.o[i]&&w.mag&&!w.util&&!w.cons)P.am[i].r=Math.min(w.res*2,P.am[i].r+w.res)});msg('Munição reposta',1500)}removeItem(it)}
function brInteract(dt){const e=!!(K[KB.act]||V.act),edge=e&&!G.eh;G.eh=e;let txt='';
if(P.air){if(!P.use)$('pb').textContent=P.air=='plane'?'Aperte '+kn(KB.jump)+' para saltar do avião':P.air=='fall'?'Olhe para baixo para mergulhar · '+kn(KB.jump)+' abre o paraquedas':'Paraquedas aberto — WASD para direcionar';return}
if(!P.dead){let ch=null,cd=2.4;for(const c of Chests)if(!c.open&&Math.abs(c.p.y-P.p.y)<3){const d=Math.hypot(c.p.x-P.p.x,c.p.z-P.p.z);if(d<cd){cd=d;ch=c}}
if(ch){if(e){ch.pr+=dt;ch.act=1;txt='Abrindo baú... '+Math.min(100,ch.pr/2*100|0)+'%'}else txt='Segure '+kn(KB.act)+' para abrir o baú'+(ch.rare?' (loot melhor!)':'')}
else{let it=null,id=2.4;for(const x of Items)if(!x.dead&&Math.abs(x.p.y-P.p.y)<3){const d=Math.hypot(x.p.x-P.p.x,x.p.z-P.p.z);if(d<id){id=d;it=x}}
if(it){const w=it.k=='w'?W[it.i]:null,have=w&&!w.util?W.findIndex((x,j)=>P.o[j]&&x.slot==w.slot&&j!=it.i&&!(x.util||x.cons)):-1,gi=it.k=='h'?16:it.k=='e'?17:(w&&w.util?it.i:-1),full=gi>=0&&P.o[gi]&&P.am[gi].m>=W[gi].max;
txt=full?iname(it)+' (cheio)':'['+kn(KB.act)+'] Pegar '+iname(it)+(w?' ('+RARN[rar(it.i)]+')':'')+(have>=0?' — troca por '+W[have].n:'');if(edge&&!full)pickup(it)}}}
if(!P.use)$('pb').textContent=txt}
function botTake(b,it){if(it.k=='w'){const w=W[it.i];if(w.util||!(w.price>W[b.w].price))return;b.w=it.i;b.ammo=w.mag;b.rl=0;removeItem(it)}else if(it.k=='h'){if(b.kit<3){b.kit++;removeItem(it)}}else if(it.k=='e'){if(b.shd<3){b.shd++;removeItem(it)}}}
function itemsTick(dt){for(const it of Items){if(it.dead)continue;it.g.position.y=it.y0+Math.sin((G.time||0)*3+it.ph)*.08;it.g.rotation.y+=dt*1.5;
if(it.ttl!=null){it.ttl-=dt;if(it.ttl<3)it.g.visible=Math.floor(it.ttl*6)%2==0;if(it.ttl<=0){removeItem(it);continue}}
for(const b of Bots){if(b.dead||b.air)continue;if(Math.abs(it.p.x-b.p.x)<1.6&&Math.abs(it.p.z-b.p.z)<1.6&&Math.abs(it.p.y-b.p.y)<3){botTake(b,it);if(it.dead)break}}}
if(Items.length>150||(G.time|0)%5==0&&Items.some(x=>x.dead))Items=Items.filter(x=>!x.dead)}
/* ---------- avião e paraquedas ---------- */
function startDrop(){const a=R()*6.283,dx=Math.cos(a),dz=Math.sin(a),lat=(R()-.5)*120,L=M+40,T=2*L/32;const pl=G.plane={x:-dx*L-dz*lat,z:-dz*L+dx*lat,dx,dz,y:320,t:0,T,done:0};
const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:0xd8dde6});[[24,3.5,4,0,0,0],[4,.6,26,2,0,0],[6,2,10,-10,0,0],[3,5,.6,-11,3,0]].forEach(q=>{const o=new THREE.Mesh(new THREE.BoxGeometry(q[0],q[1],q[2]),m);o.position.set(q[3],q[4],q[5]);g.add(o)});g.rotation.y=-Math.atan2(dz,dx);g.position.set(pl.x,320,pl.z);sc.add(g);pl.m=g;
P.air='plane';P.ghost=1;yaw=Math.atan2(-dx,-dz);pitch=-.25;P.p.set(pl.x,316,pl.z);Bots.forEach(b=>{b.air='plane';b.ghost=1;b.jt=1+R()*(T-3);b.mesh.visible=false})}
/* pouso: prefere baús onde ainda não tem bot indo, para espalhar os bots pelo mapa */
function pickLand(b){const rad=S.brv=='classic'?140:200,crowd=c=>Bots.filter(o=>o!==b&&o.land&&Math.hypot(o.land.x-c.p.x,o.land.z-c.p.z)<30).length;let l=Chests.filter(c=>!c.open&&!c.nb&&Math.hypot(c.p.x-b.p.x,c.p.z-b.p.z)<rad);if(l.length){const mn=Math.min(...l.map(crowd));l=l.filter(c=>crowd(c)==mn)}const best=l.length?l[R()*l.length|0]:null;return best?new V3(best.p.x+(R()-.5)*8,0,best.p.z+(R()-.5)*8):rp()}
function planeTick(dt){const pl=G.plane;if(!pl||pl.done)return;pl.t+=dt;pl.x+=pl.dx*32*dt;pl.z+=pl.dz*32*dt;pl.m.position.set(pl.x,pl.y,pl.z);const end=pl.t>=pl.T;
for(const b of Bots)if(b.air=='plane'&&(end||pl.t>=b.jt)){b.air='fall';b.p.set(pl.x+(R()-.5)*8,pl.y-4,pl.z+(R()-.5)*8);b.vy=0;b.mesh.visible=true;b.land=pickLand(b)}
if(end){if(P.air=='plane')jumpOut();pl.done=1;sc.remove(pl.m)}}
function jumpOut(){const pl=G.plane;P.air='fall';P.vy=0;if(pl)P.p.y=pl.y-6;msg('Mergulhe! Olhe para baixo para cair mais rápido',3000)}
function airTick(b,dt){if(b.air=='plane')return;const L=b.land||new V3(0,0,0),dx=L.x-b.p.x,dz=L.z-b.p.z,d=Math.hypot(dx,dz)||1;if(b.air=='fall'){b.vy=-45;if(b.p.y<60)b.air='chute'}else b.vy=-7;
const hs=b.air=='fall'?Math.min(26,d*.7+3):Math.min(10,d*.5+1);mv(b,dx/d*hs*dt,dz/d*hs*dt,dt);
if(!b.cm){b.cm=new THREE.Mesh(new THREE.SphereGeometry(2.4,10,6,0,6.283,0,1.57),new THREE.MeshLambertMaterial({color:0xff8844,side:THREE.DoubleSide}));b.cm.position.y=3.4;b.mesh.add(b.cm)}b.cm.visible=b.air=='chute';
b.mesh.position.copy(b.p);if(b.gr){b.air=0;b.ghost=0;b.cm.visible=false;b.lt=G.time||0}}
function airP(dt,dx,dz){const pl=G.plane,jp=!!(K[KB.jump]||V.jump),edge=jp&&!P.jh;P.jh=jp;P.ghost=1;
if(P.air=='plane'){if(pl&&!pl.done)P.p.set(pl.x,pl.y-4,pl.z);P.vy=0;P.gr=0;if(edge)jumpOut();return}
if(P.air=='fall'){const pt=Math.max(0,Math.min(1,-pitch/1.3)),hs=6+(1-pt)*24;P.vy=-(22+pt*30);mv(P,-Math.sin(yaw)*hs*dt,-Math.cos(yaw)*hs*dt,dt);if(!P.gr&&(edge||P.p.y<55)){P.air='chute';msg('Paraquedas aberto!',1500)}}
else{P.vy=-7;mv(P,dx*2.6,dz*2.6,dt)}
if(P.gr&&P.air){P.air=0;P.ghost=0;msg('Pousou!',1500)}}
/* ---------- scanner (enxerga através das paredes) ---------- */
function scanPop(p,s){const ring=new THREE.Mesh(new THREE.RingGeometry(.8,1,36),new THREE.MeshBasicMaterial({color:0x22d3ee,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false})),dev=new THREE.Mesh(new THREE.BoxGeometry(.4,.25,.4),new THREE.MeshBasicMaterial({color:0x22d3ee}));ring.rotation.x=-Math.PI/2;ring.position.set(p.x,.15,p.z);dev.position.set(p.x,.15,p.z);sc.add(ring);sc.add(dev);SCN.push({p:p.clone(),t:10,r:42,by:s.by,ring,dev});tn(900,.3,'sine',.2,1.3)}
function mkHl(b){b.hl=new THREE.Mesh(new THREE.BoxGeometry(.75,1.95,.55),new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.5,depthTest:false,depthWrite:false}));b.hl.renderOrder=999;sc.add(b.hl)}
function scanTick(dt){for(let i=SCN.length-1;i>=0;i--){const s=SCN[i];s.t-=dt;const k=((10-s.t)%1.6)/1.6;s.ring.scale.set(1+k*s.r,1+k*s.r,1);s.ring.material.opacity=.6*(1-k);
for(const e of Bots){if(e.dead||e.air||e===s.by||(s.by&&s.by.team&&e.team==s.by.team))continue;if(Math.hypot(e.p.x-s.p.x,e.p.z-s.p.z)<s.r)e.scan=.3}
if(s.t<=0){sc.remove(s.ring);sc.remove(s.dev);SCN.splice(i,1)}}
for(const b of Bots){if(b.scan>0){b.scan-=dt;if(!b.hl)mkHl(b);b.hl.visible=!b.dead;b.hl.position.set(b.p.x,b.p.y+.97,b.p.z)}else if(b.hl&&b.hl.visible)b.hl.visible=false}}
function mkLoot(){let p=H.length&&R()<.4?H[R()*H.length|0]:null,v=p?new V3(p[0]+(R()-.5)*7,.3,p[1]+(R()-.5)*5):rp();v.y=.3;const r=R(),t=r<.55?'w':r<.8?'a':'m',i=t=='w'?[8,2,9,3,4,10,5,12,6,13,11,7,14,15,3,4][R()*16|0]:0;
const m=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),new THREE.MeshLambertMaterial({color:t=='w'?(RC[i]||0xdddddd):t=='a'?0x00aaff:0xff3355,emissive:t=='w'?(RC[i]||0xdddddd):0x222222,emissiveIntensity:.3}));m.position.copy(v);sc.add(m);Loot.push({t,i,p:v,m,on:1})}
