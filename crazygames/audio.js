/* Strix FPS na CrazyGames — no lugar de js/audio.js. Todos os sons foram criados para o jogo por
   tools/sons.py (sem gravações de terceiros) e ficam juntos em sons/sons.mp3; SONS diz onde cada um está. */
const SONS={{SONS}};
let AC,SBUF,SOFF=0,SOUT,SGAN;
/* saída com compressor: várias armas atirando juntas não estouram o alto-falante */
const ac=()=>{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();SGAN=AC.createGain();SOUT=AC.createDynamicsCompressor();SOUT.threshold.value=-9;SOUT.knee.value=6;SOUT.ratio.value=5;SOUT.attack.value=.002;SOUT.release.value=.14;SGAN.connect(SOUT);SOUT.connect(AC.destination)}return AC};
/* baixa e prepara já no carregamento, antes do primeiro clique */
(async()=>{for(let t=0;t<3;t++)try{const r=await fetch('sons/sons.mp3');if(!r.ok)throw new Error(r.status);const b=await r.arrayBuffer(),O=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new O(2,1,44100),s=await new Promise((ok,no)=>{const p=c.decodeAudioData(b,ok,no);if(p&&p.catch)p.catch(no)});
/* acha o estalo de referência: mede o atraso que este navegador põe no mp3 */
const d=s.getChannelData(0);let i=0;while(i<.15*s.sampleRate&&Math.abs(d[i])<.35)i++;SOFF=i<.15*s.sampleRate?i/s.sampleRate-{{SINAL}}:0;SBUF=s;return}catch(e){console.warn('sons',e);await new Promise(r=>setTimeout(r,1500))}})();
/* toca um som: v volume, r velocidade/tom, w espera (s), lp corte de agudos (Hz, som distante). Devolve uma função que o interrompe */
function toca(k,v=1,r=1,w=0,lp=0){const a=ac(),s=SONS[k];if(!SBUF||!s||!(v>.004))return()=>{};SGAN.gain.value=CG.vol();
/* sorteia a variação, sem repetir a última */
const n=s.length-1;let i=1;if(n>1){do i=1+(Math.random()*n|0);while(i==s.u);s.u=i}
const x=a.createBufferSource(),g=a.createGain(),t=a.currentTime+w;x.buffer=SBUF;x.playbackRate.value=r;g.gain.value=s[0]*v;x.connect(g);if(lp){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;f.Q.value=.3;g.connect(f);f.connect(SGAN)}else g.connect(SGAN);
x.start(t,s[i][0]+SOFF,s[i][1]);return()=>{const n=a.currentTime;g.gain.setTargetAtTime(0,n,.015);x.stop(n+.12)}}
/* toca enquanto a condição valer (recarga e inspeção param ao trocar de arma) */
function enquanto(k,vale){const para=toca(k),i=setInterval(()=>{if(!vale()){para();clearInterval(i)}},60);setTimeout(()=>clearInterval(i),3000)}
/* família do tiro e tom de cada arma: armas da mesma família não soam iguais */
const TIRO={1:['pis',1],2:['smg',1],3:['ak',1],4:['m4',1],5:['snp',1],6:['sg',1],8:['hp',1],9:['smg',1.1],10:['m4',1.08],11:['lmg',1],12:['snp',1.14],13:['sg',1.12],18:['pis',1.1],19:['hp',.9],20:['smg',1.18],21:['ak',.92],22:['m4',.94],23:['lmg',1.12],24:['brt',1],25:['ak',1.1],26:['smg',.9],27:['brt',.88],28:['sg',.86]};
/* sons que acontecem num ponto do mapa: somem com a distância (m), para não ouvir o baú que um bot abriu longe */
const noMapa=(k,p,L,r=1)=>{const v=1-Math.hypot(P.p.x-p.x,P.p.y-p.y,P.p.z-p.z)/L;if(v>0)toca(k,v,r,0,v<.8?900*Math.pow(18,v):0)};
const varia=()=>.975+Math.random()*.05,FERR={5:['bolt',.38,1],6:['pump',.3,1],24:['bolt',.5,.86],27:['bolt',.3,.92]};
const SFX={
/* v<1 = tiro de outra pessoa, já com o volume da distância: longe também fica mais abafado */
shot:(w,v=1)=>{const i=W.indexOf(w),[k,r]=TIRO[i]||['m4',1];if(v>=1){toca(k,1,r*varia());const f=FERR[i];if(f)toca(f[0],1,f[2],f[1])}else toca(k,v,r*varia(),0,900*Math.pow(18,Math.min(1,v/.45)))},
reload:()=>{const c=W[P.cur],i=P.cur;enquanto(c.zoom?'rec_snp':c.cat=='shotgun'?'rec_sg':c.cat=='pistol'?'rec_pis':'rec_rif',()=>G&&!P.dead&&P.cur==i&&P.rl>0)},
inspect:()=>{const i=P.cur,t=P.ins;setTimeout(()=>enquanto('inspeciona',()=>G&&P.cur==i&&P.ins==t),0)},
hit:()=>toca('acerto',1,varia()),head:()=>toca('cabeca',1,varia()),step:()=>toca('passo',.75+Math.random()*.35,.92+Math.random()*.16),knife:()=>toca('faca',1,varia()),dry:()=>toca('seco'),
/* k: 'gren' granada, 'bomb' C4, 'strike' raio da zona do BR; sem k = você foi eliminado */
boom:(k,v=1)=>k?toca(k,v,varia(),0,v<.95?700*Math.pow(24,v):0):toca('morte'),
kill:(k,first)=>toca(first?'primeiro':'abate'+Math.min(k,5)),zone:()=>toca('sirene'),
plant:()=>toca('plantou'),beep:()=>toca('bipe'),throw:p=>noMapa('arremesso',p,25,varia()),deflect:p=>noMapa('ricochete',p,50,varia()),
flash:p=>noMapa('clarao',p,80),ring:()=>toca('zumbido'),smoke:p=>noMapa('fumaca',p,40),chest:p=>noMapa('bau',p,25),heal:()=>toca('cura'),scan:()=>toca('scanner')};
