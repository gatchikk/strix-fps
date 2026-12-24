/* Strix FPS na CrazyGames — ligações que precisam do jogo já carregado */
/* nome: começa como crazyuser+número; trocar no menu já salva, e apagar volta para o crazyuser */
$('nick').addEventListener('change',()=>{S.nick=esc($('nick').value).trim()||CG.nick;$('nick').value=S.nick;applyCfg()});
/* avisa a CrazyGames quando a pessoa está jogando de fato e quando parou (menu, pausa, fim) */
{let on=0;setInterval(()=>{const j=!!(G&&!G.over&&(locked||G.buyOpen));if(j!=on){on=j;CG.jogo(j?'gameplayStart':'gameplayStop')}},200)}
{const fim=endGame;endGame=(t,x)=>{const novo=G&&!G.over;fim(t,x);if(novo&&/^VI[CT]/.test(t))CG.jogo('happytime')}}
/* o jogo roda dentro da página deles: roda do mouse, espaço e setas não podem rolar a página */
addEventListener('wheel',e=>{if(G&&locked)e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{if(/^(Space|Arrow)/.test(e.code)&&!/^(INPUT|SELECT|TEXTAREA|BUTTON|SUMMARY)$/.test(e.target.tagName))e.preventDefault()});
