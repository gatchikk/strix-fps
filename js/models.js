/* Strix FPS — soldados 3D (Meshy): malha leve com pele, presa ao mesmo esqueleto das animações (hAnim) */
/* Se o arquivo não carregar, mkBot usa os bonecos de caixas. Conversão: tools/meshy_etapa1.py e meshy_etapa2.py */
const SLD={ok:0,geo:{},mat:{},ol:null},
/* articulações em metros; ordem igual à dos ossos no arquivo: pl, l1, k1, l2, k2, ra, re, la, le */
SJ=[[0,.7,0],[-.17,.7,0],[-.21,.36,.02],[.17,.7,0],[.21,.36,.02],[.29,1.26,-.09],[.36,.9,-.09],[-.29,1.26,-.09],[-.36,.9,-.09]],
SBI=SJ.map(j=>new THREE.Matrix4().makeTranslation(-j[0],-j[1],-j[2]));
async function loadSoldados(){const buf=await fetch('modelos/soldados.bin').then(r=>{if(!r.ok)throw new Error('modelos '+r.status);return r.arrayBuffer()}),n=new Uint32Array(buf,0,1)[0],hd=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));
for(const k in hd){const h=hd[k],g=new THREE.BufferGeometry();let o=4+n+h.o;const at=(nm,T,sz,norm)=>{g.setAttribute(nm,new THREE.BufferAttribute(new T(buf,o,h.v*sz),sz,norm));o+=h.v*sz*T.BYTES_PER_ELEMENT};
/* posição vira float em metros: a malha do contorno e as sombras usam a mesma escala */
const q=new Int16Array(buf,o,h.v*4),p=new Float32Array(h.v*3);for(let i=0;i<h.v;i++)for(let c=0;c<3;c++)p[i*3+c]=q[i*4+c]/16000;o+=h.v*8;g.setAttribute('position',new THREE.BufferAttribute(p,3));
at('normal',Int8Array,4,true);at('uv',Uint16Array,2,true);at('skinIndex',Uint8Array,4,false);at('skinWeight',Uint8Array,4,true);g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,o,h.i),1));
g.boundingSphere=new THREE.Sphere(new V3(0,.95,0),1.5);SLD.geo[k]=g;
if(k.endsWith('_lo')){const e=g.clone(),a=e.attributes.position,m=e.attributes.normal;for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i)+m.getX(i)/127*.035,a.getY(i)+m.getY(i)/127*.035,a.getZ(i)+m.getZ(i)/127*.035);e.boundingSphere=g.boundingSphere;SLD.geo[k.replace('_lo','_ol')]=e}}
const tl=new THREE.TextureLoader();await Promise.all(['azul','verm'].map(async k=>{const t=await tl.loadAsync('modelos/'+k+'.jpg');t.anisotropy=2;SLD.mat[k]=new THREE.MeshLambertMaterial({map:t,skinning:true})}));
SLD.ol=new THREE.MeshBasicMaterial({color:0,side:THREE.BackSide,skinning:true});SLD.ok=1}
loadSoldados().catch(e=>console.warn('Soldados 3D não carregaram, usando bonecos de caixas',e));
/* monta o esqueleto (mesmos nomes do boneco de caixas) e prende a malha nele; pt cria as caixas da arma */
function soldado(g,team,pt){const k=team==1?'verm':team==2?'azul':R()<.5?'azul':'verm',B=SJ.map(()=>new THREE.Group()),[pl,l1,k1,l2,k2,ra,re,la,le]=B,bd=new THREE.Group();
const put=(o,par,i,j)=>{const a=SJ[i],b=j==null?[0,0,0]:SJ[j];o.position.set(a[0]-b[0],a[1]-b[1],a[2]-b[2]);par.add(o)};
g.add(bd);put(pl,bd,0);put(l1,bd,1);put(k1,l1,2,1);put(l2,bd,3);put(k2,l2,4,3);put(ra,pl,5,0);put(re,ra,6,5);put(la,pl,7,0);put(le,la,8,7);l1.kn=k1;l2.kn=k2;ra.el=re;la.el=le;ra.rotation.order=la.rotation.order='YXZ';
const sk=new THREE.Skeleton(B,SBI),mk=(q,m)=>{const o=new THREE.SkinnedMesh(SLD.geo[k+q],m);o.bind(sk,new THREE.Matrix4());g.add(o);return o},hi=mk('_hi',SLD.mat[k]),lo=mk('_lo',SLD.mat[k]),ol=mk('_ol',SLD.ol);
lo.visible=false;hi.castShadow=lo.castShadow=!!S.fx;ol.visible=!!S.ol;OL.push(ol);g.col=k=='azul'?0x3a5f9e:0x6b6f4a;
const gn=new THREE.Group(),kn=new THREE.Group();pl.add(gn);re.add(kn);kn.visible=false;g.gun=gn;g.knf=kn;gn.position.set(SGN[0],SGN[1],SGN[2]);
pt(gn,.1,.14,.5,0,0,0,0x20242c);pt(gn,.05,.05,.34,0,.03,.38,0x111418);pt(gn,.07,.2,.09,0,-.14,-.04,0x111418);pt(gn,.07,.17,.24,0,-.03,-.34,0x111418);
pt(kn,.06,.22,.1,.03,-.3,0,0x20242c);pt(kn,.03,.36,.07,.03,-.58,0,0xc8ccd4);
return{bd,pl,l1,l2,ra,la,hi,lo,hk:1.25,sz:SJ[5][2]-SJ[0][2],sp:0,ph:0,at:0}}
const SGN=[.13,.38,.44];
/* longe da câmera usa a malha simples (a luneta conta como perto) */
function sldLod(g,r){const d=cam.position.distanceTo(g.position)*cam.fov/85,far=d>(r.lo.visible?16:19);r.lo.visible=far;r.hi.visible=!far}
/* ---------- armas 3D (Meshy) ---------- */
/* Uma entrada por arma de W: f = arquivo (tools/meshy_arma.py), p e r = posição e rotação na mão em 1ª pessoa, m = altura e distância do clarão do tiro, o = ponto do modelo que vira o centro, c = cor na skin Padrão (sem c, a da loja), ay = altura ao mirar (sem ay, -.14), rl = inclinação ao recarregar, b e bs = altura/frente e escala na mão dos soldados, cs = escala no chão */
/* Sem o arquivo, a arma continua sendo a de caixas (mkGun). */
const ARM={0:{f:'faca',p:[-.03,-.01,-.028],r:[1,.36,-.1],m:[.02,-.4],c:0xc3c9d2},1:{f:'pistola',p:[0,-.02,-.09],m:[.06,-.31]},3:{f:'ak47',p:[0,-.08,-.17],m:[-.008,-.68],rl:.5,b:[-.05,.2],bs:1.05,cs:1.4},4:{f:'m4',p:[0,-.045,-.17],m:[.02,-.66],ay:-.215,rl:.5,b:[-.02,.2],bs:1.05,cs:1.4},
2:{f:'smg',p:[0,-.073,-.094],m:[.015,-.424],ay:-.128,rl:.5,b:[-.033,.126],bs:1.05,cs:2},
5:{f:'sniper',p:[0,.006,-.311],m:[.038,-.956],rl:.5,b:[.051,.353],bs:1.05,cs:1.12},
6:{f:'escopeta',p:[0,-.095,-.056],m:[.005,-.501],ay:-.084,rl:.5,b:[-.071,.101],bs:1.05,cs:1.647},
8:{f:'desert',p:[0,-.092,-.091],m:[-.017,-.332],ay:-.048,b:[-.046,.148],cs:2},
9:{f:'vector',p:[0,-.094,-.169],m:[-.059,-.464],ay:-.071,rl:.5,b:[-.055,.205],bs:1.05,cs:2},
10:{f:'famas',p:[0,-.073,-.001],m:[-.014,-.446],ay:-.127,rl:.5,b:[-.032,.028],bs:1.05,cs:1.647},
11:{f:'m249',p:[0,-.051,-.195],m:[.024,-.765],ay:-.153,rl:.5,b:[-.01,.231],bs:1.05,cs:1.273},
12:{f:'dragunov',p:[0,-.062,-.307],m:[-.006,-.952],rl:.5,b:[-.021,.35],bs:1.05,cs:1.12},
13:{f:'escopeta_auto',p:[0,-.055,-.185],m:[.024,-.705],ay:-.099,rl:.5,b:[-.014,.221],bs:1.05,cs:1.4},
18:{f:'glock',p:[0,-.11,-.064],m:[-.005,-.254],ay:-.045,b:[-.068,.113],cs:2},
19:{f:'revolver',p:[0,-.079,-.159],m:[-.014,-.419],ay:-.037,b:[-.029,.233],cs:2},
20:{f:'mp7',p:[0,-.087,-.034],m:[-.033,-.304],ay:-.091,rl:.5,b:[-.048,.062],bs:1.05,cs:2},
21:{f:'scar',p:[0,-.038,-.156],m:[.02,-.651],ay:-.158,rl:.5,b:[.004,.19],bs:1.05,cs:1.474},
22:{f:'aug',p:[0,-.089,-.032],m:[-.023,-.477],ay:-.079,rl:.5,b:[-.049,.06],bs:1.05,cs:1.647},
23:{f:'minigun',p:[0,-.196,-.37],m:[-.12,-.865],ay:-.068,rl:.5,b:[-.161,.415],bs:1.05,cs:1.474},
24:{f:'barrett',p:[0,-.02,-.352],m:[.027,-1.072],rl:.5,b:[.023,.397],bs:1.05,cs:1.05},
25:{f:'ceifador',p:[0,-.028,-.212],m:[.065,-.732],ay:-.221,rl:.5,c:0x2a2024,b:[.015,.249],bs:1.05,cs:1.4},
26:{f:'tempestade',p:[0,-.038,-.054],m:[.021,-.424],ay:-.182,rl:.5,c:0x2a2024,b:[.004,.083],bs:1.05,cs:2},
27:{f:'juizo',p:[0,-.049,-.321],m:[-.03,-.991],rl:.5,c:0x2a2024,b:[-.007,.364],bs:1.05,cs:1.077},
28:{f:'dragao',p:[0,-.054,-.097],m:[-.071,-.592],ay:-.111,rl:.5,c:0x2a2024,b:[-.028,.144],bs:1.05,cs:1.474},
/* granadas, kit, escudo, scanner e bomba: a frente do modelo olha para o jogador (cor própria, sem skin) */
7:{f:'fumaca',p:[0,-.03,-.09],c:0xffffff,bs:1.3,cs:3.4},
14:{f:'granada',p:[0,-.03,-.09],c:0xffffff,bs:1.3,cs:3.6},
15:{f:'flash',p:[0,-.03,-.09],c:0xffffff,bs:1.3,cs:3.4},
16:{f:'kit',p:[0,0,-.12],c:0xffffff,bs:1,cs:2},
17:{f:'escudo',p:[0,-.02,-.1],c:0xffffff,bs:1.2,cs:2.6},
29:{f:'scanner',p:[0,0,-.1],c:0xffffff,bs:1.2,cs:3},
c4:{f:'bomba'}};
async function loadArma(a){const [buf,t]=await Promise.all([fetch('modelos/arma_'+a.f+'.bin').then(r=>{if(!r.ok)throw new Error('arma '+r.status);return r.arrayBuffer()}),new THREE.TextureLoader().loadAsync('modelos/arma_'+a.f+'.jpg')]),n=new Uint32Array(buf,0,1)[0],hd=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),geo={};
for(const k in hd){const h=hd[k],g=new THREE.BufferGeometry();let o=4+n+h.o;const q=new Int16Array(buf,o,h.v*4),p=new Float32Array(h.v*3);for(let i=0;i<h.v;i++)for(let c=0;c<3;c++)p[i*3+c]=q[i*4+c]/16000-(a.o?a.o[c]:0);o+=h.v*8;g.setAttribute('position',new THREE.BufferAttribute(p,3));
g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(buf,o,h.v*4),4,true));o+=h.v*4;g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(buf,o,h.v*2),2,true));o+=h.v*4;g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,o,h.i),1));geo[k]=g}
geo.ol=armOl(geo.lo,.007);geo.olb=armOl(geo.lo,.03);t.anisotropy=4;a.map=t;a.geo=geo}
/* contorno: malha simples inflada; soma as normais dos vértices no mesmo ponto para não abrir nas quinas */
function armOl(g,d){const p=g.attributes.position,n=g.attributes.normal,e=new THREE.BufferGeometry(),o=new Float32Array(p.count*3),s={},ky=i=>[0,1,2].map(c=>Math.round(p.array[i*3+c]*8000)).join();
for(let i=0;i<p.count;i++)(s[ky(i)]=s[ky(i)]||new V3()).add(new V3(n.getX(i),n.getY(i),n.getZ(i)));for(const k in s)s[k].normalize();
for(let i=0;i<p.count;i++){const v=s[ky(i)];o[i*3]=p.getX(i)+v.x*d;o[i*3+1]=p.getY(i)+v.y*d;o[i*3+2]=p.getZ(i)+v.z*d}e.setAttribute('position',new THREE.BufferAttribute(o,3));e.setIndex(g.index);return e}
/* a cor do material é a da skin e só pinta a máscara (metade de baixo da textura); o resto fica com a cor do modelo */
const ARMSH=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec3 aC=texture2D(map,vec2(vUv.x,.5+.5*vUv.y)).rgb;float aM=texture2D(map,vec2(vUv.x,.5*vUv.y)).g;diffuseColor.rgb=mix(aC,diffuseColor.rgb*dot(aC,vec3(.3,.59,.11))/.66,aM);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=aM;')};
/* malha da arma i ('hi' em 1ª pessoa, 'lo' nos soldados e no chão) ou null se o arquivo não carregou */
function arma(i,k,col){const a=ARM[i];if(!a||!a.geo)return null;const m=new THREE.MeshLambertMaterial({map:a.map,color:col});m.onBeforeCompile=ARMSH;const g=new THREE.Mesh(a.geo[k],m),l=new THREE.Mesh(a.geo[k=='hi'?'ol':'olb'],OM);l.visible=!!S.ol;g.add(l);OL.push(l);return g}
/* braço com luva em 1ª pessoa (mão direita). HND: por arma (ou por tipo), p = centro do punho, d = para onde aponta o polegar (eixo do cabo), e = para onde vai o antebraço */
ARM.br={f:'braco',o:[0,-.11,-.12]};
const HND={0:{p:[.01,-.105,.03],d:[-.1,.95,-.2],e:[.6,-.1,.8]},1:{p:[0,-.105,.046],d:[0,1,-.25],e:[.65,-.05,.75]},3:{p:[0,-.115,.03],d:[0,1,-.25],e:[.65,-.05,.75]},4:{p:[0,-.15,.035],d:[0,1,-.35],e:[.65,-.05,.75]},
/* m = armas com modelo próprio e o cabo no lugar padrão; s = escopetas seguradas pela coronha */
m:{p:[0,-.125,.035],d:[0,1,-.25],e:[.65,-.05,.75]},s:{p:[0,-.11,.05],d:[0,.75,-.65],e:[.6,-.5,.75]},g:{p:[0,-.14,.07],d:[0,1,-.25],e:[.65,-.05,.75]},u:{p:[0,-.13,-.07],d:[0,1,-.1],e:[.65,-.1,.75]}};
function handPose(a,i){const h=HND[i]||HND[W[i].util||W[i].cons?'u':!ARM[i]||!ARM[i].geo?'g':i==6||i==28?'s':'m'],x=new V3(...h.d).normalize().negate(),f=new V3(...h.e);f.addScaledVector(x,-f.dot(x)).normalize();
/* no modelo o pulso é dobrado 30 graus: desconta para o antebraço ir na direção pedida */
const z=f.clone().multiplyScalar(.866).addScaledVector(new V3().crossVectors(f,x),-.5),y=new V3().crossVectors(z,x);a.position.set(...h.p);a.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));a.hi=i}
/* carrega três por vez, começando pelo braço e pelas armas iniciais; se a partida já começou, a que chega troca a de caixas na mão */
{const q=[...new Set(['br','0','1','3','4','2',...Object.keys(ARM)])],nx=async()=>{while(q.length){const i=q.shift();try{await loadArma(ARM[i]);if(vm&&vm.guns&&vm.guns[i]&&ARM[i].p){const o=vm.guns[i],g=mkGun(+i);g.visible=o.visible;vm.remove(o);vm.add(g);vm.guns[i]=g;vm.arm.hi=null}}catch(e){console.warn('Arma 3D não carregou, usando a de caixas',e)}}};nx();nx();nx()}
/* skins: pinta o material da arma i com a skin si; skinAn anima as míticas e a Arco-íris (tt = tempo da partida) */
function pintaSkin(m,i,si){const sk=SKN[si]||SKN[0],a=ARM[i];m.color.setHex(sk==SKN[0]&&a&&a.geo&&a.c||sk.c);if(sk.r>=2){m.emissive.setHex(sk.c);m.emissiveIntensity=sk.r>=4?.7:.3}if(sk.an)m.__an=sk.an}
function skinAn(m,tt){const a=m.__an;if(a=='rb')m.color.setHSL((tt*.25)%1,.9,.55);else if(a=='fire')m.color.setHSL(.02+.05*(Math.sin(tt*7)*.5+.5),1,.5);else m.color.setHSL(.4+.12*Math.sin(tt*1.5),.9,.55)}
/* skins equipadas de um personagem: {arma: skin}. skinOk filtra o que chega da rede; skinBot sorteia as dos bots (metade das armas, com as chances das caixas) */
function skinOk(o){const r={};if(o&&typeof o=='object')for(const w of [0,...GUNS]){const s=+o[w];if(Number.isInteger(s)&&s>0&&s<SKN.length)r[w]=s}return r}
function skinBot(){const r={};for(const w of [0,...GUNS])if(R()<.5){let x=R(),q=0;while(q<4&&(x-=ODDS[q])>=0)q++;const l=SKN.map((k,i)=>i).filter(i=>i&&SKN[i].r==q);r[w]=l[R()*l.length|0]}return r}
/* troca a arma na mão do soldado, com a skin si; as armas sem modelo usam a de caixas (g.gun) */
function gunModel(g,i,si){if(g.gi===i&&g.gs===si&&(g.g3||!ARM[i]||!ARM[i].geo))return;g.gi=i;g.gs=si;if(g.g3)g.g3.parent.remove(g.g3);const m=g.g3=arma(i,'lo',0xffffff);if(m){pintaSkin(m.material,i,si);m.rotation.y=Math.PI;const a=ARM[i],b=a.b||[0,0];m.scale.setScalar(a.bs||1.25);m.castShadow=!!S.fx;if(W[i].melee){m.rotation.set(-Math.PI/2,0,0);if(SLD.ok)m.position.set(.03,-.44,0);else m.position.y=-.74;g.knf.parent.add(m);return}if(SLD.ok)m.position.set(SGN[0],SGN[1],SGN[2]);else m.position.set(.2,.54,.5);m.position.y+=b[0];m.position.z+=b[1];g.gun.parent.add(m)}}
