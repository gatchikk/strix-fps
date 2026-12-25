/* Strix FPS na CrazyGames — no lugar de js/account.js. A CrazyGames não aceita login por e-mail,
   então aqui não há conta própria, ranking nem tags: todos jogam como convidados e o progresso fica no SDK. */
const VER='{{VER}}',PRO={},tagH=()=>'',myTag=()=>'',savePrompt=()=>{};
const accUI=()=>{if(typeof pgUI=='function')pgUI()};
const rpc=async()=>{throw {code:'net',message:'sem conta'}};
$('ver').textContent='Strix FPS '+VER;
