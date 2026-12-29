/* Strix FPS na CrazyGames — carregador: liga o SDK deles, escolhe o idioma e só então carrega o jogo.
   O SDK precisa estar pronto antes, porque o jogo lê o progresso salvo assim que os arquivos entram. */
const CG={sdk:null,tipo:'',mudo:0,trava:0,conta:'',nick:'crazyuser'+(1000+Math.random()*99000|0)};
(()=>{
const base='arenafps_cg_',ls=f=>{try{return f(window.localStorage)}catch(e){return null}};
/* progresso: módulo Data do SDK (vai para a conta da pessoa na CrazyGames); sem ele, fica no navegador */
const dado=(f,g)=>{if(CG.sdk&&CG.sdk.data)try{return f(CG.sdk.data)}catch(e){if(!dado.av){dado.av=1;console.warn('SDK data indisponível, salvando no navegador',e)}}return ls(g)};
CG.guarda={getItem:k=>dado(d=>d.getItem(k),l=>l.getItem(base+k)),
setItem:(k,v)=>{if(!CG.trava)dado(d=>d.setItem(k,String(v)),l=>l.setItem(base+k,v))},
removeItem:k=>{if(!CG.trava)dado(d=>d.removeItem(k),l=>l.removeItem(base+k))}};
/* chamadas ao SDK nunca podem derrubar o jogo */
CG.jogo=(m,...a)=>{try{const g=CG.sdk&&CG.sdk.game;return g&&typeof g[m]=='function'?g[m](...a):undefined}catch(e){console.warn('SDK '+m,e)}};
CG.vol=()=>CG.mudo?0:S.vol;
CG.toque=padrao=>CG.tipo?CG.tipo!='desktop':padrao;
CG.convite=()=>CG.jogo('getInviteParam','sala')||new URLSearchParams(location.search).get('sala');
CG.link=async cod=>{try{const l=await CG.jogo('inviteLink',{sala:cod});if(l)return l}catch(e){console.warn(e)}return cod};
/* dentro do quadro da CrazyGames o navegador pode negar a área de transferência */
CG.copiar=async t=>{let ok=0;try{await navigator.clipboard.writeText(t);ok=1}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;user-select:text';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(e2){}a.remove()}
addChat('',ok?CG.txt.copiado:t,1)};
const TXT={en:{carregando:'Loading...',erro:'Could not load the game. Check your connection and reload the page.',copiado:'Copied!'},
pt:{carregando:'Carregando...',erro:'Não foi possível carregar o jogo. Confira a internet e recarregue a página.',copiado:'Copiado!'}};
const espera=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('tempo esgotado')),ms))]);
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=false;s.onload=ok;s.onerror=()=>no(new Error(src));document.head.append(s)});
async function ligaSDK(){const s=window.CrazyGames&&window.CrazyGames.SDK;if(!s)return;
try{await espera(s.init(),10000);if(s.environment=='disabled')return;CG.sdk=s}catch(e){console.warn('SDK da CrazyGames não iniciou',e);return}
CG.jogo('loadingStart');
try{const i=s.user.systemInfo;CG.tipo=(i&&i.device&&i.device.type)||'';CG.local=(i&&i.locale)||''}catch(e){}
/* quem está logado na CrazyGames joga com o nome da conta; se eles demorarem a responder, entra como convidado */
try{if(s.user.isUserAccountAvailable){const u=await espera(s.user.getUser(),4000);CG.conta=(u&&u.username)||''}}catch(e){console.warn('conta da CrazyGames',e)}
const cfg=c=>{CG.mudo=!!(c&&c.muteAudio)};try{cfg(s.game.settings);s.game.addSettingsChangeListener(cfg)}catch(e){}
/* entrou ou saiu da conta no meio do jogo: não grava por cima do progresso da outra conta e recarrega ao voltar ao menu */
try{s.user.addAuthListener(()=>{CG.trava=1;const t=setInterval(()=>{if(typeof G!='undefined'&&G)return;clearInterval(t);location.reload()},300)})}catch(e){}}
(async()=>{await ligaSDK();
const lg=/^pt/i.test(CG.local||navigator.language||'')?'pt':'en';CG.txt=TXT[lg];document.documentElement.lang=lg=='pt'?'pt-BR':'en';
const av=document.getElementById('cgt'),bar=document.getElementById('cgp');av.textContent=CG.txt.carregando;
const l=CG_ARQ.map(a=>a.replace('*',lg));let n=0;
try{await Promise.all(l.map(a=>script(a).then(()=>{bar.style.width=(++n/l.length*100)+'%'})));if(!window.THREE)throw new Error('three.js')}
catch(e){console.error(e);av.textContent=CG.txt.erro;return}
/* espera os soldados e as armas 3D; se a internet for lenta, abre assim mesmo (o jogo troca os bonecos depois) */
for(let t=0;t<80&&!(SLD.ok&&[0,1,2,3,4,'br'].every(i=>ARM[i].geo));t++)await new Promise(r=>setTimeout(r,100));
document.getElementById('cgl').remove();CG.jogo('loadingStop')})();
})();
