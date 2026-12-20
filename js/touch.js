/* Strix FPS — toque e controle */
/* ---------- toque e controle ---------- */
const T={jx:0,jy:0,run:0,fire:0,aim:0,aimT:0,jump:0,crT:0,act:0},Gp={x:0,y:0,run:0,fire:0,aim:0,jump:0,cr:0,act:0};
const V={get jx(){return T.jx+Gp.x},get jy(){return T.jy+Gp.y},get run(){return T.run||Gp.run},get fire(){return T.fire||Gp.fire},get aim(){return T.aim||T.aimT||Gp.aim},get jump(){return T.jump||Gp.jump},get cr(){return T.crT||Gp.cr},get act(){return T.act||Gp.act}};
function setU(){U=innerHeight/360*S.tbs;document.documentElement.style.setProperty('--u',U.toFixed(3)+'px')}
const vib=ms=>{if(S.vib&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
function lockChange(l){locked=!!l;K.Mouse0=K.Mouse1=K.Mouse2=0;Mf=0;Mr=0;if(!l){T.fire=T.aim=T.jump=T.act=T.jx=T.jy=T.run=0}const pz=G&&!G.over&&!locked&&!G.buyOpen;$('pause').classList.toggle('on',!!pz);$('pause').querySelector('h2').textContent=ONL.on?'Menu (a partida continua!)':'Pausado'}
function lockPtr(){if(TOUCH||GPon)lockChange(1);else rd.domElement.requestPointerLock()}
function unlockPtr(){if(document.pointerLockElement)document.exitPointerLock();lockChange(0)}
function look(dx,dy,sc){if(!G||!locked||G.over)return;const w=W[P.cur],z=(ads?(w.zoom?1/w.zoom*1.5:.8)*S.ads:1)*(P.aa?.55:1);yaw-=dx*sc*z;pitch-=dy*(S.inv?-1:1)*sc*z}
function cyc(dir){const o=owned(),j=o.indexOf(P.cur);if(o.length)sel(o[j<0?0:(j+(dir>0?1:o.length-1))%o.length])}
function tryBuy(){if(G&&G.mode!='br'&&!G.over&&(G.mode=='train'||G.freeze>0)){G.buyOpen?closeBuy():openBuy()}}
function pauseT(){if(!G||G.over||G.buyOpen)return;locked?unlockPtr():lockPtr()}
const WN=['🔪','P','SMG','AK','M4','SNP','SG','💨'];
function tui(){const k=P.o.join('')+P.cur;if(k!=wk){wk=k;const b=$('wb');b.innerHTML='';owned().forEach(i=>{const d=document.createElement('div');d.className='wbb'+(i==P.cur?' cur':'');d.textContent=W[i].ic||W[i].n;d.addEventListener('pointerdown',e=>{e.preventDefault();sel(i)});b.appendChild(d)})}
$('by').style.display=G.mode!='br'&&(G.mode=='train'||G.freeze>0)?'flex':'none';$('be').style.display=G.mode=='tac'||G.mode=='br'?'flex':'none';$('be').textContent=G.mode=='br'?'✋':'💣';if(P.dead&&(T.aimT||T.crT))resetTouch();$('bch').style.display=ONL.on?'flex':'none'}
const cap2=(el,id)=>{try{el.setPointerCapture(id)}catch(e){}};
{const jz=$('jz'),jb=$('jb'),jk=$('jk'),lz=$('lz'),fb=$('bf');let jid=null,c=null,lid=null,lx=0,ly=0,fid=null,fx=0,fy=0;const tl=(dx,dy)=>look(dx,dy,.0048*S.tsens);
const jr=()=>{jid=null;T.jx=T.jy=T.run=0;jb.style.left='';jb.style.top='';jb.style.bottom='';jk.style.transform='translate(-50%,-50%)'};
jz.addEventListener('pointerdown',e=>{e.preventDefault();if(jid!==null||!G||!locked)return;jid=e.pointerId;cap2(jz,jid);c={x:e.clientX,y:e.clientY};jb.style.left=(c.x-55*U)+'px';jb.style.top=(c.y-55*U)+'px';jb.style.bottom='auto'});
jz.addEventListener('pointermove',e=>{if(e.pointerId!==jid)return;const mx=45*U;let dx=e.clientX-c.x,dy=e.clientY-c.y;const l=Math.hypot(dx,dy)||1e-6,m=Math.min(1,l/mx);const px=dx/l*Math.min(l,mx),py=dy/l*Math.min(l,mx);jk.style.transform='translate(calc(-50% + '+px+'px),calc(-50% + '+py+'px))';
if(m<.15){T.jx=T.jy=0;T.run=0}else{const g=(m-.15)/.85;T.jx=dx/l*g;T.jy=-dy/l*g;T.run=S.tar&&m>=.95?1:0}});
jz.addEventListener('pointerup',e=>{if(e.pointerId===jid)jr()});jz.addEventListener('pointercancel',e=>{if(e.pointerId===jid)jr()});
lz.addEventListener('pointerdown',e=>{e.preventDefault();if(lid!==null||!G||!locked)return;lid=e.pointerId;cap2(lz,lid);lx=e.clientX;ly=e.clientY});
lz.addEventListener('pointermove',e=>{if(e.pointerId!==lid)return;tl(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY});
lz.addEventListener('pointerup',e=>{if(e.pointerId===lid)lid=null});lz.addEventListener('pointercancel',e=>{if(e.pointerId===lid)lid=null});
fb.addEventListener('pointerdown',e=>{e.preventDefault();if(fid!==null||!G||!locked)return;fid=e.pointerId;cap2(fb,fid);fx=e.clientX;fy=e.clientY;T.fire=1;Mp=1;fb.classList.add('on2')});
fb.addEventListener('pointermove',e=>{if(e.pointerId!==fid)return;tl(e.clientX-fx,e.clientY-fy);fx=e.clientX;fy=e.clientY});
const fu=e=>{if(e.pointerId!==fid)return;fid=null;T.fire=0;fb.classList.remove('on2')};fb.addEventListener('pointerup',fu);fb.addEventListener('pointercancel',fu);}
const tbn=(id,down,up)=>{const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();if(!G)return;cap2(el,e.pointerId);down(el)});if(up){const u=()=>up(el);el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u)}};
tbn('bj',el=>{T.jump=1;el.classList.add('on2')},el=>{T.jump=0;el.classList.remove('on2')});
tbn('bcr',el=>{if(S.tcr){T.crT^=1;el.classList.toggle('on2',!!T.crT)}else{T.crT=1;el.classList.add('on2')}},el=>{if(!S.tcr){T.crT=0;el.classList.remove('on2')}});
tbn('ba',el=>{if(S.tads){T.aimT^=1;el.classList.toggle('on2',!!T.aimT)}else{T.aim=1;el.classList.add('on2')}},el=>{if(!S.tads){T.aim=0;el.classList.remove('on2')}});
tbn('br',()=>{if(locked)reload()});tbn('bi',()=>{if(locked)inspect()});tbn('be',el=>{T.act=1;el.classList.add('on2')},el=>{T.act=0;el.classList.remove('on2')});
$('score').addEventListener('pointerdown',()=>{if(TOUCH)$('score').classList.remove('on')});tbn('bch',()=>{const c=$('chi');c.style.display='block';c.focus()});tbn('bp',()=>pauseT());tbn('bs',()=>{$('score').classList.toggle('on')});tbn('by',()=>tryBuy());
const resetTouch=()=>{T.crT=T.aimT=0;$('bcr').classList.remove('on2');$('ba').classList.remove('on2')};
const GB=[];
function navPad(E){const ovs=[...document.querySelectorAll('.ov.on')].filter(o=>!['score','mm','rot'].includes(o.id)),top=ovs[ovs.length-1];if(!top)return;const f=[...top.querySelectorAll('button:not(:disabled),select')].filter(x=>x.offsetParent);if(!f.length)return;
let i=f.indexOf(document.activeElement);const a=f[i],mv=d=>{i=i<0?0:(i+d+f.length)%f.length;f[i].focus()};
if(a&&a.tagName=='SELECT'&&(E[14]||E[15])){a.selectedIndex=Math.max(0,Math.min(a.options.length-1,a.selectedIndex+(E[15]?1:-1)));a.dispatchEvent(new Event('change'));return}
if(E[13]||E[15])mv(1);if(E[12]||E[14])mv(-1);if(E[0]){if(a)a.click();else mv(1)}}
function pollPad(t){const dt=Math.min(.05,(t-GPt)/1000||.016);GPt=t;let g=null;const ps=navigator.getGamepads?navigator.getGamepads():[];for(const p of ps)if(p&&p.connected){g=p;break}
if(!g){if(GPon){GPon=0;for(const k in Gp)Gp[k]=0}return}
GPon=1;const B=i=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.5)),E=[];for(let i=0;i<16;i++){const n=B(i);E[i]=n&&!GB[i];GB[i]=n}
const dz=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85,ax=i=>dz(g.axes[i]||0),lx=ax(0),ly=ax(1),rx=ax(2),ry=ax(3),cv=v=>Math.sign(v)*Math.pow(Math.abs(v),1.6);
if(G&&locked&&!G.over){Gp.x=lx;Gp.y=-ly;Gp.run=B(10)||Math.hypot(lx,ly)>.97?1:0;Gp.fire=B(7)?1:0;if(E[7])Mp=1;Gp.aim=B(6)?1:0;Gp.jump=B(0)?1:0;Gp.cr=B(1)?1:0;Gp.act=B(3)?1:0;
if(E[2])reload();if(E[5]||E[15])cyc(1);if(E[4]||E[14])cyc(-1);if(E[12])tryBuy();if(E[13])selS(4);if(E[9])unlockPtr();
$('score').classList.toggle('on',B(8));look(cv(rx),cv(ry),dt*3.4*S.gsens)}
else{for(const k in Gp)Gp[k]=0;if(G&&G.buyOpen&&E[1])closeBuy();else if(G&&!G.over&&!locked&&!G.buyOpen&&E[9])lockPtr();else navPad(E)}}
