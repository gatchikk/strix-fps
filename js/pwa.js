/* Strix FPS — botão de instalar e service worker */
(()=>{const b=document.getElementById('inst');let ev=null;
const std=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone;
if(!std&&b){const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;b.style.display=''});
addEventListener('appinstalled',()=>{b.style.display='none'});
if(ios)b.style.display='';
b.onclick=()=>{if(ev){ev.prompt();ev.userChoice.finally(()=>{ev=null;b.style.display='none'})}else alert('No iPhone/iPad: toque no botão Compartilhar do Safari e depois em "Adicionar à Tela de Início".')}}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})})();
