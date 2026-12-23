/* Strix FPS — utilidades, teclas, configurações salvas, dados das armas */
const $=i=>document.getElementById(i),R=Math.random,V3=THREE.Vector3,esc=s=>String(s).replace(/[<>&]/g,'');
/* ícone do desenho #i-NOME em index.html; wic: ícone ou sigla da arma; setH só mexe no HTML quando muda (chamada a cada frame) */
const ico=n=>'<svg class="ic" aria-hidden="true"><use href="#i-'+n+'"/></svg>',wic=s=>/^[a-z]/.test(s)?ico(s):s,setH=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
const KD={fwd:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',run:'ShiftLeft',crouch:'KeyC',fire:'Mouse0',aim:'Mouse2',reload:'KeyR',buy:'KeyB',act:'KeyE',score:'Tab',insp:'KeyF',s1:'Digit1',s2:'Digit2',s3:'Digit3',s4:'Digit4',s5:'Digit5',s6:'Digit6',s7:'Digit7',s8:'Digit8',s9:'Digit9'};
const KL={fwd:'Andar para frente',back:'Andar para trás',left:'Esquerda',right:'Direita',jump:'Pular',run:'Correr',crouch:'Agachar',fire:'Atirar',aim:'Mirar',reload:'Recarregar',buy:'Menu de compra',act:'Plantar bomba',score:'Placar',insp:'Inspecionar arma',s1:'Faca',s2:'Arma secundária',s3:'Arma principal',s4:'Fumaça',s5:'Granada',s6:'Flashbang',s7:'Kit médico',s8:'Escudo',s9:'Scanner'};
let KB=Object.assign({},KD);try{Object.assign(KB,JSON.parse(localStorage.getItem('arenafps_kb')))}catch(e){}
const S={nick:'Jogador',skin:0,body:0,sens:1,fov:85,vol:.6,diff:1,mode:'tac',mapa:1,ads:1,res:1,xs:26,xc:0,ol:0,fps:0,mm:1,touch:0,tsens:1,tbs:1,tpo:.65,tads:1,tcr:1,tar:1,gsens:1,aa:1,inv:0,vib:1,fx:1};try{Object.assign(S,JSON.parse(localStorage.getItem('arenafps_cfg')))}catch(e){}
try{if(!localStorage.getItem('arenafps_cfg')&&matchMedia('(pointer:coarse)').matches)S.res=.75}catch(e){}
try{const _c=JSON.parse(localStorage.getItem('arenafps_cfg')||'{}');if(_c.fx===undefined&&matchMedia('(pointer:coarse)').matches)S.fx=0}catch(e){}
const SK=[0x3a4250,0x00ffe1,0xffc400,0x55652e,0xff4a10],BC=['#4aa3ff','#ff5a5a','#5aff7a','#ffd24a','#c77dff','#ffffff'];
const W=[{n:'Faca',slot:1,ic:'knife',dmg:55,rate:.5,melee:1,price:0},
{n:'Pistola',slot:2,cat:'pistol',ic:'P',dmg:26,rate:.22,mag:12,res:48,bs:0,mvs:.045,rec:.012,price:0,f:300},
{n:'SMG',slot:3,cat:'smg',ic:'SMG',dmg:18,rate:.07,mag:30,res:120,bs:.018,mvs:.07,rec:.008,auto:1,price:1200,f:420},
{n:'AK-47',slot:3,cat:'ar',ic:'AK',dmg:32,rate:.1,mag:30,res:90,bs:0,mvs:.06,rec:.022,auto:1,price:2700,f:200},
{n:'M4',slot:3,cat:'ar',ic:'M4',dmg:27,rate:.085,mag:30,res:90,bs:0,mvs:.05,rec:.015,auto:1,price:2900,f:250},
{n:'Sniper',slot:3,cat:'sniper',ic:'SNP',dmg:100,rate:1.3,mag:5,res:15,bs:0,mvs:.12,rec:.06,zoom:4,bn:2,price:4750,f:120},
{n:'Escopeta',slot:3,cat:'shotgun',ic:'SG',dmg:11,pel:8,rate:.85,mag:6,res:24,bs:.05,mvs:.03,rec:.05,price:1800,f:160},
{n:'Fumaça',price:300,mag:1,res:0,util:'s',slot:4,cat:'util',max:2,ic:'smoke'},
{n:'Desert',dmg:55,rate:.4,mag:7,res:28,bs:0,mvs:.06,rec:.05,price:700,f:150,slot:2,cat:'pistol',ic:'DE'},
{n:'Vector',dmg:15,rate:.055,mag:33,res:132,bs:.022,mvs:.075,rec:.007,auto:1,price:1500,f:450,slot:3,cat:'smg',ic:'VEC'},
{n:'Famas',dmg:25,rate:.08,mag:25,res:90,bs:0,mvs:.05,rec:.013,auto:1,price:2250,f:260,slot:3,cat:'ar',ic:'FAM'},
{n:'M249',dmg:28,rate:.075,mag:100,res:200,bs:.006,mvs:.12,rec:.02,auto:1,price:5200,f:180,slot:3,cat:'lmg',ic:'LMG'},
{n:'Dragunov',dmg:70,rate:.35,mag:10,res:30,bs:0,mvs:.1,rec:.035,zoom:3,bn:1,price:3500,f:130,slot:3,cat:'sniper',ic:'DRG'},
{n:'Escopeta Auto',pel:6,dmg:9,rate:.28,mag:8,res:32,bs:.045,mvs:.03,rec:.035,auto:1,price:2400,f:170,slot:3,cat:'shotgun',ic:'SGA'},
{n:'Granada',price:300,mag:1,res:0,util:'f',slot:5,cat:'util',max:2,ic:'bomb'},
{n:'Flashbang',price:200,mag:1,res:0,util:'b',slot:6,cat:'util',max:2,ic:'flash'},
{n:'Kit Médico',cons:'h',price:0,mag:1,res:0,slot:7,cat:'cons',max:4,ic:'kit'},
{n:'Escudo',cons:'s',price:0,mag:1,res:0,slot:8,cat:'cons',max:4,ic:'shield'},
{n:'Glock',dmg:20,rate:.13,mag:17,res:51,bs:0,mvs:.05,rec:.02,price:400,f:320,slot:2,cat:'pistol',ic:'GLK',rar:1},
{n:'Revólver',dmg:80,rate:.65,mag:6,res:24,bs:0,mvs:.08,rec:.07,price:900,f:140,slot:2,cat:'pistol',ic:'REV',rar:3},
{n:'MP7',dmg:16,rate:.06,mag:40,res:120,bs:.016,mvs:.065,rec:.006,auto:1,price:1300,f:460,slot:3,cat:'smg',ic:'MP7',rar:1},
{n:'SCAR',dmg:36,rate:.11,mag:20,res:80,bs:0,mvs:.055,rec:.02,auto:1,price:3100,f:190,slot:3,cat:'ar',ic:'SCR',rar:3},
{n:'AUG',dmg:28,rate:.09,mag:30,res:90,bs:0,mvs:.05,rec:.013,auto:1,price:2800,f:240,slot:3,cat:'ar',ic:'AUG',rar:2},
{n:'Minigun',dmg:18,rate:.04,mag:150,res:300,bs:.015,mvs:.2,rec:.012,auto:1,price:6500,f:170,slot:3,cat:'lmg',ic:'MNG',rar:4},
{n:'Barrett',dmg:140,rate:1.6,mag:5,res:15,bs:0,mvs:.15,rec:.09,zoom:5,bn:2,price:6000,f:100,slot:3,cat:'sniper',ic:'BRT',rar:4},
{n:'Ceifador',dmg:40,rate:.065,mag:40,res:160,bs:0,mvs:.04,rec:.008,auto:1,price:9000,f:230,slot:3,cat:'ar',ic:'CEI',rar:5,noBuy:1},
{n:'Tempestade',dmg:24,rate:.042,mag:60,res:180,bs:.01,mvs:.05,rec:.006,auto:1,price:8000,f:500,slot:3,cat:'smg',ic:'TMP',rar:5,noBuy:1},
{n:'Juízo Final',dmg:200,rate:1,mag:6,res:18,bs:0,mvs:.1,rec:.06,zoom:6,bn:3,price:9500,f:90,slot:3,cat:'sniper',ic:'JF',rar:5,noBuy:1},
{n:'Dragão',pel:12,dmg:16,rate:.5,mag:8,res:32,bs:.05,mvs:.03,rec:.05,price:8500,f:130,slot:3,cat:'shotgun',ic:'DGN',rar:5,noBuy:1},
{n:'Scanner',price:400,mag:1,res:0,util:'x',slot:9,cat:'util',max:2,ic:'scan'}];
const GUNS=W.map((w,i)=>i).filter(i=>W[i].mvs!=null),BW=[1,2,3,4,5,6,8,9,10,11,12,13],baseO=()=>W.map((w,i)=>i<2?1:0),owned=()=>W.map((w,i)=>i).filter(i=>P.o[i]).sort((a,b)=>W[a].slot-W[b].slot);
const LEN=[.4,.6,.8,1.1,1.1,1.5,1.2],RC=[0,0xffffff,0x6fdc6f,0x4aa3ff,0x4aa3ff,0xc77dff,0xffc400,0xaaaaaa];
const NM=['Xx_Viper','Lucas_BR','NinjaSilva','Gabi','HeadshotKing','ZeDoGatilho','Mariana','Rafa','Kratos7','AnaClara','Tiago','Bruna','Shadow','Pedrao','Nina','Vitao','Duda','Caca','Fer','Leo'].sort(()=>R()-.5);
function sw(el,arr,k,fn){arr.forEach((c,i)=>{const d=document.createElement('span');d.className='sk'+(i==(S[k]|0)?' sel':'');d.style.background=fn(c);d.onclick=()=>{S[k]=i;[...el.children].forEach((x,j)=>x.classList.toggle('sel',j==i));applyCfg()};el.appendChild(d)})}
sw($('bds'),BC,'body',c=>c);
