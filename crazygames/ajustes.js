/* Strix FPS na CrazyGames — ligações que precisam do jogo já carregado */
/* nome: começa como crazyuser+número; trocar no menu já salva, e apagar volta para o crazyuser */
$('nick').addEventListener('change',()=>{S.nick=esc($('nick').value).trim()||CG.nick;$('nick').value=S.nick;applyCfg()});
/* avisa a CrazyGames quando a pessoa está jogando de fato e quando parou (menu, pausa, fim) */
{let on=0;setInterval(()=>{const j=!!(G&&!G.over&&(locked||G.buyOpen));if(j!=on){on=j;CG.jogo(j?'gameplayStart':'gameplayStop')}},200)}
{const fim=endGame;endGame=(t,x)=>{const novo=G&&!G.over;fim(t,x);if(novo&&/^VI[CT]/.test(t))CG.jogo('happytime')}}
/* o jogo roda dentro da página deles: roda do mouse, espaço e setas não podem rolar a página */
addEventListener('wheel',e=>{if(G&&locked)e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{if(/^(Space|Arrow)/.test(e.code)&&!/^(INPUT|SELECT|TEXTAREA|BUTTON|SUMMARY)$/.test(e.target.tagName))e.preventDefault()});
/* salas: a CrazyGames mostra aos amigos em que sala a pessoa está e se dá para entrar nela.
   Só o anfitrião sabe se ainda há vaga, então ele avisa os convidados ('vaga'), que repassam o mesmo ao site. */
const SALA={vaga:null,enviado:'',t:-1e9};
const salaVaga=()=>ONL.role=='host'?!ONL.on&&!!ONL.peer&&!ONL.peer.disconnected&&ONL.cs.length<(ONL.mode=='tac'?9:1):!ONL.on&&!!SALA.vaga;
{const recebe=guestMsg;guestMsg=m=>{if(m&&m.t=='vaga')SALA.vaga=!!m.v;else recebe(m)};
const sai=leaveRoom;leaveRoom=()=>{SALA.vaga=null;sai()}}
setInterval(()=>{const na=ONL.room&&ONL.code,v=na?salaVaga():false;
if(na&&ONL.role=='host')for(const c of ONL.cs)if(c.open&&c.pn&&c.vaga!==v){c.vaga=v;sendTo(c,{t:'vaga',v})}
/* o SDK recusa avisos seguidos demais (250 ms): manda só o estado mais novo, com folga */
const e=na?ONL.code+v:'',t=performance.now();if(e==SALA.enviado||t-SALA.t<400)return;SALA.enviado=e;SALA.t=t;
if(na)CG.jogo('updateRoom',{roomId:ONL.code,isJoinable:v,inviteParams:v?{sala:ONL.code}:null});else CG.jogo('leftRoom')},200);
/* aceitou o convite de um amigo com o jogo já aberto: larga o que estiver fazendo e entra na sala */
CG.jogo('addJoinRoomListener',p=>{const cod=String((p&&p.sala)||'').toUpperCase();if(!cod||(ONL.room&&ONL.code==cod))return;
toMenu();document.querySelectorAll('.ov.on').forEach(o=>o.id!='rot'&&o.classList.remove('on'));showOnl();$('oc').value=cod.slice(0,5);joinRoom(cod)});
/* modo instantâneo: a pessoa já cai em uma sala nova dela, no Tático, que é o modo em que cabe o grupo todo */
if(CG.sdk&&CG.sdk.game.isInstantMultiplayer&&!CG.convite()){const abre=showLobby;showLobby=()=>{showLobby=abre;if(ONL.role=='host')ONL.mode='tac';abre()};showOnl();mkRoom()}
