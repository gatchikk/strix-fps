/* Strix FPS na CrazyGames — no lugar de js/account.js. A CrazyGames não aceita login por e-mail,
   então aqui não há conta própria, ranking nem tags: todos jogam como convidados e o progresso fica no SDK. */
const VER='{{VER}}',PRO={},tagH=()=>'',myTag=()=>'',savePrompt=()=>{};
const accUI=()=>{if(typeof pgUI=='function')pgUI()};
const rpc=async()=>{throw {code:'net',message:'sem conta'}};
/* nome: o da conta CrazyGames, sem edição (troca-se no site deles); sem conta, crazyuser+número ou o que a pessoa escolher.
   S.cgn marca o nome que veio da conta, para ele não ficar com quem jogar depois sem entrar. */
if(CG.conta){S.nick=CG.nick=esc(CG.conta).slice(0,20);S.cgn=1;$('nick').readOnly=true}else if(S.cgn){S.nick=CG.nick;S.cgn=0}
$('ver').textContent='Strix FPS '+VER;
