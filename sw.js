/* Strix FPS - service worker.
   Arquivos do próprio jogo: tenta a internet primeiro (assim a atualização chega sozinha)
   e, se estiver sem internet, usa a cópia guardada. Conta/servidor (Supabase) nunca é guardado. */
const V = 'strix-v22';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'three.min.js', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  'css/style.css', 'js/base.js', 'js/audio.js', 'js/render.js', 'js/mapas.js', 'js/patio.js', 'js/physics.js', 'js/models.js', 'js/combat.js', 'js/br.js', 'js/bots.js', 'js/player.js', 'js/modes.js', 'js/hud.js', 'js/shop.js', 'js/account.js', 'js/prog.js', 'js/settings.js', 'js/bomb.js', 'js/touch.js', 'js/online.js', 'js/lobby.js', 'js/main.js', 'js/pwa.js',
  'fontes/chakra-petch-latin-600-normal.woff2', 'fontes/chakra-petch-latin-700-normal.woff2', 'fontes/barlow-latin-400-normal.woff2', 'fontes/barlow-latin-600-normal.woff2',
  'modelos/soldados.bin', 'modelos/azul.jpg', 'modelos/verm.jpg', 'modelos/arma_ak47.bin', 'modelos/arma_ak47.jpg', 'modelos/arma_braco.bin', 'modelos/arma_braco.jpg', 'modelos/arma_faca.bin', 'modelos/arma_faca.jpg', 'modelos/arma_m4.bin', 'modelos/arma_m4.jpg', 'modelos/arma_pistola.bin', 'modelos/arma_pistola.jpg',
  'mapas/telhados.jpg', 'mapas/patio.jpg',
  'sfx/shot_3.mp3', 'sfx/shot_4.mp3', 'sfx/shot_5.mp3', 'sfx/shot_6.mp3', 'sfx/shot_7.mp3', 'sfx/shot_8.mp3', 'sfx/explosion_4.mp3', 'sfx/explosion_13.mp3', 'sfx/explosion_15.mp3', 'sfx/hit_4.mp3', 'sfx/hit_5.mp3'];
const CDN = ['https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js', 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await Promise.all(CDN.map(u => fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function netFirst(req) {
  const c = await caches.open(V);
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 5000);
    const r = await fetch(req, { cache: 'no-cache', signal: ctl.signal });
    clearTimeout(t);
    if (r && r.ok) c.put(req, r.clone());
    return r;
  } catch (err) {
    const m = await c.match(req, { ignoreSearch: true });
    if (m) return m;
    if (req.mode === 'navigate') { const i = await c.match('index.html'); if (i) return i; }
    throw err;
  }
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) { e.respondWith(netFirst(r)); return; }
  if (CDN.includes(r.url)) {
    e.respondWith(caches.match(r.url).then(m => m || fetch(r).then(x => { caches.open(V).then(c => c.put(r.url, x.clone())); return x; })));
  }
});
