/* Strix FPS — HUD e loop principal */
/* ---------- HUD ---------- */
function mini(){const c=$('mini').getContext('2d'),s=75/45,fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
const pt=(x,z)=>{const dx=x-P.p.x,dz=z-P.p.z;return[75+(dx*rx+dz*rz)*s,75-(dx*fx+dz*fz)*s]};c.clearRect(0,0,150,150);c.save();c.beginPath();c.arc(75,75,75,0,7);c.fillStyle='#0009';c.fill();c.clip();
c.fillStyle='#9ab8';for(const o of Cs){if(Math.abs(o.a-P.p.x)>70&&Math.abs(o.b-P.p.x)>70)continue;c.beginPath();[[o.a,o.c],[o.b,o.c],[o.b,o.d],[o.a,o.d]].forEach((q,i)=>{const p=pt(q[0],q[1]);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.fill()}
if(G.z){const p=pt(0,0);c.strokeStyle='#38f';c.lineWidth=3;c.beginPath();c.arc(p[0],p[1],G.z.r*s,0,7);c.stroke()}
if(G.mode=='br')for(const ch of Chests)if(!ch.open){const p=pt(ch.p.x,ch.p.z);c.fillStyle='#fc3';c.fillRect(p[0]-2,p[1]-2,4,4)}
if(G.hz)for(const h of G.hz){const p=pt(h.x,h.z),a=h.t<h.warn;c.fillStyle=a?'#f224':(h.ty=='gas'?'#5f23':'#fe33');c.strokeStyle=a?'#f44':(h.ty=='gas'?'#6f3':'#fe4');c.lineWidth=2;c.beginPath();c.arc(p[0],p[1],h.r*s,0,7);c.fill();c.stroke()}
if(G.mode=='tac'){SITES.forEach((q,i)=>{const p=pt(q[0],q[1]);c.strokeStyle=i?'#2ea0ff':'#ff9a2e';c.lineWidth=2;c.beginPath();c.arc(p[0],p[1],7*s,0,7);c.stroke()});if(G.bomb.on){const p=pt(G.bomb.p.x,G.bomb.p.z);c.fillStyle='#f22';c.fillRect(p[0]-4,p[1]-4,8,8)}}
for(const b of Bots){if(b.dead||b.air=='plane')continue;const ally=P.team&&b.team==P.team;if(!ally&&!b.vis&&!(b.scan>0))continue;const p=pt(b.p.x,b.p.z);c.fillStyle=ally?'#4f8':'#f44';c.fillRect(p[0]-3,p[1]-3,6,6)}
for(const t of Tg){if(t.dead)continue;const p=pt(t.p.x,t.p.z);c.fillStyle='#fa0';c.fillRect(p[0]-3,p[1]-3,6,6)}
c.fillStyle=BC[S.body];c.beginPath();c.moveTo(75,66);c.lineTo(81,82);c.lineTo(69,82);c.fill();c.restore()}
function hud(){const w=W[P.cur],a=P.am[P.cur];$('hp').textContent='❤ '+Math.max(0,P.hp|0)+(P.armor>0?'  🛡 '+(P.armor|0):'')+(P.sh>0?'  🔷 '+(P.sh|0):'');
$('am').innerHTML=w.n+upi()+'<br>'+(w.melee?'—':(w.util||w.cons)?'x'+a.m:P.rl>0?'Recarregando...':a.m+' / '+a.r)+(G.mode=='tac'||G.mode=='duel'?'<br>$'+P.money:'');
const t=Math.max(0,G.t|0),m=G.mode;$('inf').innerHTML=m=='tac'?`${P.team==1?'▸ ':''}Atacantes ${G.score[1]} × ${G.score[2]} Defensores${P.team==2?' ◂':''}<br>${G.freeze>0?'Compra: '+Math.ceil(G.freeze):G.bomb.on?'💣 '+Math.ceil(G.bomb.t)+'s':(t/60|0)+':'+String(t%60).padStart(2,'0')}`:
m=='br'?`Vivos: ${[P,...Bots].filter(e=>!e.dead).length} · Zona: ${G.z.r|0}m<br>📍 ${P.gl?'⚔ Arena da Segunda Chance':P.air?'Altitude '+(P.p.y|0)+' m':areaName()}${hzHint()}`:m=='duel'?`${ONL.on?esc(S.nick)+' '+P.k+' × '+Bots[0].k+' '+esc(Bots[0].name)+' (primeiro a '+ONL.target+')':'Você '+P.k+' × '+Bots[0].k+' Bot (primeiro a 5)'}${G.freeze>0?' · Compra: '+Math.ceil(G.freeze):''}`:'Treino — alvos móveis';
$('png').textContent=ONL.on?'Ping '+ONL.ping+' ms':'';if(!$('score').classList.contains('on'))return;if(mt<=0){mt=.4;const l=[P,...Bots].sort((a,b)=>b.k-a.k);$('st').innerHTML='<table><tr><th>Jogador<th>Time<th>Abates<th>Mortes</tr>'+l.map(e=>`<tr><td>${tagH(e.tag)}${esc(e.name)}<td>${e.team==1?'Atacantes':e.team==2?'Defensores':'-'}<td>${e.k}<td>${e.d}</tr>`).join('')+'</table>'+(TOUCH?'<p style="opacity:.7;margin-top:8px">Toque para fechar</p>':'')}}
/* ---------- loop ---------- */
function loop(t){requestAnimationFrame(loop);pollPad(t);if(!G){const an=t/7000;cam.position.set(Math.cos(an)*58,24,Math.sin(an)*58);cam.fov=60;cam.updateProjectionMatrix();cam.lookAt(0,2,0);visTick();rd.render(sc,cam);return}const dt=Math.min(.05,(t-lt)/1000||.016);lt=t;mt-=dt;
if(!G.over&&(locked||G.buyOpen||ONL.on)){pUpdate(dt);G.time=(G.time||0)+dt;const run=!(G.freeze>0||G.rdone>0),bd=G.mode=='tac'&&P.dead&&!ONL.on?dt*3:dt;
if(ONL.on)Bots.forEach(b=>b.rem&&remTick(b,dt));if(run)Bots.forEach(b=>botAI(b,bd));animAll(dt);
if(G.vt==null||(G.vt-=dt)<=0){G.vt=.3;const o=cam.position;for(const b of Bots){const d=new V3(b.p.x,b.p.y+1.3,b.p.z).sub(o),L=d.length();d.normalize();b.vis=los(o,d,L)}}
for(const e of Tg)if(!e.dead){e.p.x=e.bx+Math.sin(G.time*e.sp+e.ph)*4;e.mesh.position.copy(e.p)}
if(G.mode=='tac')tacTick(dt);else if(G.mode=='br')brTick(dt);else if(G.mode=='duel')duelTick(dt);
smokeTick(dt);fxTick(dt);scanTick(dt);if(G.fl>0)G.fl-=dt;$('fl').style.opacity=Math.min(1,Math.max(0,G.fl||0));fc++;fa+=dt;if(fa>=.5){$('fpsd').textContent=(fc/fa|0)+' FPS';fc=0;fa=0}for(let i=Tr.length-1;i>=0;i--){Tr[i].t-=dt;if(Tr[i].t<=0){sc.remove(Tr[i].l);Tr[i].l.material.dispose();Tr.splice(i,1)}}
hud();mini();if(TOUCH)tui()}
visTick();rd.render(sc,cam)}
