/* Strix FPS — eventos e inicialização */
/* ---------- eventos ---------- */
function play(m){S.mode=m;S.nick=esc($('nick').value||'Jogador');S.diff=+$('diff').value;applyCfg();ac().resume();applyCfg();if(TOUCH&&document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{});
$('menu').classList.remove('on');$('mm').classList.add('on');const tot={tac:10,br:S.brv=='classic'?20:41,train:1,duel:2}[m];let n=1;$('mmt').textContent='Buscando servidor...';$('mmc').textContent='1/'+tot;$('mmp').textContent='Ping: '+(18+R()*30|0)+' ms (sala simulada com bots)';
const iv=setInterval(()=>{n=Math.min(tot,n+1+(R()*2|0)+(tot>20?3:0));$('mmc').textContent=n+'/'+tot;if(n>=tot){clearInterval(iv);$('mmt').textContent='Servidor encontrado!';setTimeout(()=>{$('mm').classList.remove('on');start()},900)}},450)}
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>play(b.dataset.m));
$('tacb').onclick=()=>{$('menu').classList.remove('on');$('tcsel').classList.add('on')};$('tcX').onclick=()=>{$('tcsel').classList.remove('on');$('menu').classList.add('on')};
document.querySelectorAll('[data-mp]').forEach(b=>b.onclick=()=>{S.mapa=+b.dataset.mp;$('tcsel').classList.remove('on');play('tac')});
$('brb').onclick=()=>{$('menu').classList.remove('on');$('brsel').classList.add('on')};$('brX').onclick=()=>{$('brsel').classList.remove('on');$('menu').classList.add('on')};
$('brM').onclick=()=>{S.brv='mega';$('brsel').classList.remove('on');play('br')};$('brC').onclick=()=>{S.brv='classic';$('brsel').classList.remove('on');play('br')};
document.querySelectorAll('.fs').forEach(b=>b.onclick=()=>{const e=document.documentElement;document.fullscreenElement?document.exitFullscreen():e.requestFullscreen&&e.requestFullscreen()});
$('go').onclick=()=>lockPtr();$('bc').onclick=closeBuy;$('quit').onclick=toMenu;$('er').onclick=()=>{if(!G)return;const m=G.mode,v=S.brv;toMenu();S.brv=v;play(m)};$('eb').onclick=()=>{if(ONL.room&&ONL.cs.some(c=>c.open))backToLobby();else toMenu()};
document.addEventListener('pointerlockchange',()=>lockChange(document.pointerLockElement===rd.domElement));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.over&&locked)unlockPtr()});
addEventListener('mousemove',e=>{if(!locked||!G)return;const w=W[P.cur],z=ads?(w.zoom?1/w.zoom*1.5:.8)*S.ads:1;yaw-=e.movementX*.0022*S.sens*z;pitch-=e.movementY*.0022*S.sens*z});
addEventListener('mousedown',e=>{if(!locked||(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents))return;const c='Mouse'+e.button;K[c]=1;if(c==KB.fire)Mp=1});
addEventListener('mouseup',e=>{K['Mouse'+e.button]=0});
addEventListener('contextmenu',e=>e.preventDefault());
function sel(i){if(P.o[i]&&!P.dead){P.cur=i;P.rl=0;P.use=0}}
addEventListener('wheel',e=>{if(G&&locked)cyc(e.deltaY)});
let cap=null;
addEventListener('keydown',e=>{if(!cap)return;e.preventDefault();e.stopPropagation();if(e.code!='Escape')bindK(cap,e.code);cap=null;renderKeys()},true);
addEventListener('mousedown',e=>{if(!cap)return;e.preventDefault();e.stopPropagation();bindK(cap,'Mouse'+e.button);cap=null;renderKeys()},true);
addEventListener('keydown',e=>{const tg=e.target;if(tg&&tg.tagName=='INPUT'){if(tg.id=='chi'){if(e.code=='Enter'){const v=tg.value.trim();tg.value='';tg.style.display='none';tg.blur();if(v)sendChat(v)}else if(e.code=='Escape'){tg.value='';tg.style.display='none';tg.blur()}}else if(tg.id=='li'&&e.code=='Enter')$('ls').click();return}
if(e.code=='Enter'&&G&&ONL.on&&!G.over){$('chi').style.display='block';$('chi').focus();return}
K[e.code]=1;if(!G)return;if(e.code==KB.score){e.preventDefault();$('score').classList.add('on')}
if(e.code==KB.reload)reload();if(e.code==KB.insp&&!e.repeat)inspect();for(let i=1;i<=9;i++)if(e.code==KB['s'+i])selS(i);
if(e.code==KB.buy)tryBuy()});
addEventListener('keyup',e=>{K[e.code]=0;if(e.code==KB.score)$('score').classList.remove('on')});
applyCfg();demo();requestAnimationFrame(loop);try{const qs=new URLSearchParams(location.search).get('sala');if(qs){showOnl();$('oc').value=qs.toUpperCase().slice(0,5);joinRoom(qs)}}catch(e){}
