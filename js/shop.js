/* Strix FPS — baús e loja */
/* ---------- baús / loja (sem dinheiro real) ---------- */
const SKN=[{n:'Padrão',c:0x3a4250,r:0},{n:'Carbono',c:0x1c1c22,r:0},{n:'Areia',c:0xc2a878,r:0},{n:'Ferrugem',c:0x8a4b2a,r:0},{n:'Neon',c:0x00ffe1,r:1},{n:'Camuflada',c:0x55652e,r:1},{n:'Gelo',c:0x9fe8ff,r:1},{n:'Rosa',c:0xff5fa8,r:1},{n:'Magma',c:0xff4a10,r:2},{n:'Galáctica',c:0x7a3cff,r:2},{n:'Tóxica',c:0x7dff2e,r:2},{n:'Dourada',c:0xffc400,r:3},{n:'Diamante',c:0xb9f2ff,r:3},{n:'Oliva',c:0x6b7a3a,r:0},{n:'Cinza Urbano',c:0x7b8089,r:0},{n:'Azul Marinho',c:0x1d3a6b,r:0},{n:'Pôr do Sol',c:0xff8a3c,r:1},{n:'Esmeralda',c:0x1fbf6b,r:1},{n:'Violeta',c:0x9b5de5,r:1},{n:'Limão',c:0xd4f23c,r:1},{n:'Sangue',c:0xb3122a,r:2},{n:'Safira',c:0x2f6bff,r:2},{n:'Aurora',c:0x3cffb0,r:2},{n:'Arco-íris',c:0xff0000,r:3,an:'rb'},{n:'Ouro Rosa',c:0xe8a07a,r:3},
{n:'Grafite',c:0x2d2f33,r:0},{n:'Marfim',c:0xe8dfc8,r:0},{n:'Verde Floresta',c:0x2f5d3a,r:0},{n:'Terracota',c:0xb4553a,r:0},
{n:'Turquesa',c:0x1abc9c,r:1},{n:'Magenta',c:0xd63384,r:1},{n:'Cobre',c:0xb87333,r:1},{n:'Ciano Escuro',c:0x007b8a,r:1},
{n:'Vulcão',c:0xff5a1a,r:2},{n:'Oceano',c:0x0b5fff,r:2},{n:'Eclipse',c:0x3b1d6b,r:2},
{n:'Cristal',c:0xa6f0ff,r:3},{n:'Ouro Antigo',c:0xcfa74a,r:3},
{n:'Chama Eterna',c:0xff3300,r:4,an:'fire'},{n:'Sangue Real',c:0xa00018,r:4},{n:'Abismo',c:0x1a0030,r:4},{n:'Aurora',c:0x33ffaa,r:4,an:'aur'}];
const RN=['Comum','Raro','Épico','Lendário','Mítico'],RCOL=['#bbb','#4aa3ff','#c77dff','#ffc400','#ff2a2a'],ODDS=[.57,.28,.1,.04,.01],DUP=[60,120,200,350,600];
const ACC={on:0,email:''};let INV={coins:0,chests:2,own:{},eq:{}},busy=0;try{const j=JSON.parse(localStorage.getItem('arenafps_v1'));if(j&&j.own)INV=j}catch(e){}
const save=()=>{shopBadge();if(ACC.on)return;try{localStorage.setItem('arenafps_v1',JSON.stringify(INV))}catch(e){}},owns=(w,s)=>s==0||(INV.own[w]||[]).includes(s);
const hx=c=>'#'+c.toString(16).padStart(6,'0'),skC=k=>k.an=='rb'?'conic-gradient(red,#ff0,lime,cyan,blue,#f0f,red)':k.an=='fire'?'radial-gradient(circle at 40% 35%,#ffd24a,#ff3300 60%,#600)':k.an=='aur'?'linear-gradient(135deg,#33ffaa,#3c8cff,#b05cff)':hx(k.c);
let IVW=0;
const rvSet=(bg,c)=>{$('rvs').style.background=bg;$('rvb').style.setProperty('--rc',c);$('rvb').classList.add('hit')};
function shopBadge(){const b=$('shopb');if(b)b.innerHTML=ico('chest')+' Loja<span class="lb"> e baús</span>'+(INV.chests>0?' <span class="bdg">'+INV.chests+'</span>':'')}
function shop(){shopBadge();$('scc').innerHTML=ico('coin')+' '+INV.coins;$('sch').innerHTML=ico('chest')+' '+INV.chests+(INV.chests==1?' baú':' baús');
$('sc2').textContent=ACC.on?'Conta: '+(PRO.username||ACC.email):'Convidado: salvo só neste aparelho';
$('ob').textContent=INV.chests>0?'Abrir ('+INV.chests+')':'Sem baús';$('ob').disabled=INV.chests<1||busy;$('bw').disabled=INV.coins<500||busy;$('bk').disabled=INV.coins<800||busy;$('tb').disabled=!!busy;
const ws=[0,...GUNS];if(!ws.includes(IVW))IVW=0;let tot=0;const v=$('ivw');v.innerHTML='';
const cnt=w=>SKN.filter((k,i)=>owns(w,i)).length;ws.slice().sort((a,b)=>cnt(b)-cnt(a)).forEach(w=>{const n=cnt(w),eq=SKN[INV.eq[w]||0],b=document.createElement('button');tot+=n-1;b.className='ivb'+(w==IVW?' on':'');b.style.setProperty('--rc',RCOL[eq.r]);
b.innerHTML='<span class="sw" style="background:'+skC(eq)+'"></span><b></b><small>'+n+(n==1?' skin':' skins')+'</small>';b.querySelector('b').textContent=W[w].n;b.onclick=()=>{IVW=w;shop()};v.appendChild(b)});
$('ivn').textContent=tot+' skins ganhas';
const e=$('eq');e.innerHTML='';const hd=document.createElement('div');hd.className='ivh';hd.textContent='Skins de '+W[IVW].n+' · toque para equipar';e.appendChild(hd);
SKN.map((k,i)=>[k,i]).filter(([k,i])=>owns(IVW,i)).sort((x,y)=>y[0].r-x[0].r).forEach(([k,i])=>{const b=document.createElement('button'),on=(INV.eq[IVW]||0)==i;b.className='skt r'+k.r+(on?' on':'');b.style.setProperty('--rc',RCOL[k.r]);
b.innerHTML='<span class="sw" style="background:'+skC(k)+'"></span><b></b><small>'+(on?'✓ Equipada':RN[k.r])+'</small>';b.querySelector('b').textContent=k.n;b.disabled=!!busy;b.onclick=()=>{if(on)return;if(ACC.on)sEquip(IVW,i);else{INV.eq[IVW]=i;save();shop()}};e.appendChild(b)});
$('leg').innerHTML='Raridades: '+RN.map((n,i)=>'<span style="color:'+RCOL[i]+'">'+n+'</span>').join(' · ');
$('odds').textContent='Moedas só vêm de abrir baús, e baús só vêm de jogar partidas (1 por partida, 2 se vencer). Não existe compra com dinheiro real. Chances das caixas: Comum 57%, Raro 28%, Épico 10%, Lendário 4%, Mítico 1%. Skin repetida devolve moedas. Troca: 3 skins não equipadas da mesma raridade viram 1 da raridade acima. Troca entre jogadores reais exigiria um servidor.'}
function spin(fin){busy=1;shop();let n=0;const rb=$('rvb');rb.className='rvb go';const iv=setInterval(()=>{const k=SKN[1+R()*(SKN.length-1)|0];$('rv').style.color=RCOL[k.r];$('rv').textContent=k.n+'...';$('rvs').style.background=skC(k);rb.style.setProperty('--rc',RCOL[k.r]);if(++n>12){clearInterval(iv);busy=0;rb.className='rvb';fin();save();shop()}},90)}
function trade(){if(busy)return;if(ACC.on)return sTrade();const r=+$('tr').value,l=[];for(const w in INV.own)INV.own[w].forEach(si=>{if(SKN[si].r==r&&(INV.eq[w]||0)!=si)l.push([w,si])});
if(l.length<3){$('rvb').className='rvb';$('rvs').style.background='none';$('rv').style.color='#f66';$('rv').textContent='Precisa de 3 skins '+RN[r]+' não equipadas (você tem '+l.length+').';return}
l.sort(()=>R()-.5);l.slice(0,3).forEach(([w,si])=>{const a=INV.own[w];a.splice(a.indexOf(si),1)});
const pool=SKN.map((q,i)=>i).filter(i=>i&&SKN[i].r==r+1),si=pool[R()*pool.length|0],wi=[0,...GUNS][R()*(GUNS.length+1)|0];
spin(()=>{let t=W[wi].n+' | '+SKN[si].n+' ('+RN[r+1]+')';if(owns(wi,si)){INV.coins+=DUP[r+1];t+=' — repetida, +'+DUP[r+1]+' moedas'}else{(INV.own[wi]=INV.own[wi]||[]).push(si);t+=' — adicionada!'}$('rv').style.color=RCOL[r+1];$('rv').textContent=t;rvSet(skC(SKN[si]),RCOL[r+1])})}
function openChest(){if(INV.chests<1||busy)return;if(ACC.on)return sOpen();INV.chests--;const r=R(),c=r<.7?200+(R()*100|0):r<.95?400+(R()*200|0):1000;spin(()=>{INV.coins+=c;$('rv').style.color='#ffd24a';$('rv').textContent='Baú: +'+c+' moedas';rvSet('radial-gradient(circle at 40% 35%,#fff3b0,#ffc400 55%,#a87400)','#ffc400')})}
function crate(k){const pr=k?800:500;if(INV.coins<pr||busy)return;if(ACC.on)return sCrate(k);INV.coins-=pr;let x=R(),ri=4,a=0;for(let i=0;i<5;i++){a+=ODDS[i];if(x<a){ri=i;break}}
const pool=SKN.map((q,i)=>i).filter(i=>i&&SKN[i].r==ri),si=pool[R()*pool.length|0],wi=k?0:GUNS[R()*GUNS.length|0];
spin(()=>{let t=W[wi].n+' | '+SKN[si].n+' ('+RN[ri]+')';if(owns(wi,si)){INV.coins+=DUP[ri];t+=' — repetida, +'+DUP[ri]+' moedas'}else{(INV.own[wi]=INV.own[wi]||[]).push(si);INV.eq[wi]=si;t+=' — equipada!'}$('rv').style.color=RCOL[ri];$('rv').textContent=t;rvSet(skC(SKN[si]),RCOL[ri])})}
$('shopb').onclick=()=>{$('menu').classList.remove('on');$('shop').classList.add('on');shop()};$('sb').onclick=()=>{$('shop').classList.remove('on');$('menu').classList.add('on')};
$('tb').onclick=trade;$('ob').onclick=openChest;$('bw').onclick=()=>crate(0);$('bk').onclick=()=>crate(1);
shopBadge();
