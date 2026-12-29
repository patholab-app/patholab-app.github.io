// PathoLab web: deja la app guardada en el equipo para abrirla sin internet.
// Los datos de la clínica NO pasan por aquí: los guarda la app (IndexedDB) y viajan directo a la nube.
// __VERSION__ y __ARCHIVOS__ los pone armar-web.mjs.
const VERSION = '2.6.47';
const CACHE = `patholab-app-${VERSION}`;
const OCR = 'patholab-ocr-1'; // lector de recetarios: pesado y casi no cambia, se guarda la primera vez que se usa
const LETRAS = 'patholab-letras-1';
const ARCHIVOS = ["./icono-180.png","./icono-192.png","./icono-512-borde.png","./icono-512.png","./index.html","./logo.png","./manifest.webmanifest","./fonts/pdf/baskerville-bold.ttf","./fonts/pdf/baskerville-italic.ttf","./fonts/pdf/baskerville-normal.ttf","./fonts/pdf/chakra-bold.ttf","./fonts/pdf/chakra-italic.ttf","./fonts/pdf/chakra-normal.ttf","./fonts/pdf/cormorant-bold.ttf","./fonts/pdf/cormorant-italic.ttf","./fonts/pdf/cormorant-normal.ttf","./fonts/pdf/crimson-bold.ttf","./fonts/pdf/crimson-italic.ttf","./fonts/pdf/crimson-normal.ttf","./fonts/pdf/dancing-bold.ttf","./fonts/pdf/dancing-normal.ttf","./fonts/pdf/garamond-bold.ttf","./fonts/pdf/garamond-italic.ttf","./fonts/pdf/garamond-normal.ttf","./fonts/pdf/greatvibes-normal.ttf","./fonts/pdf/josefin-bold.ttf","./fonts/pdf/josefin-italic.ttf","./fonts/pdf/josefin-normal.ttf","./fonts/pdf/lato-bold.ttf","./fonts/pdf/lato-italic.ttf","./fonts/pdf/lato-normal.ttf","./fonts/pdf/lora-bold.ttf","./fonts/pdf/lora-italic.ttf","./fonts/pdf/lora-normal.ttf","./fonts/pdf/merriweather-bold.ttf","./fonts/pdf/merriweather-italic.ttf","./fonts/pdf/merriweather-normal.ttf","./fonts/pdf/montserrat-bold.ttf","./fonts/pdf/montserrat-italic.ttf","./fonts/pdf/montserrat-normal.ttf","./fonts/pdf/nunito-bold.ttf","./fonts/pdf/nunito-italic.ttf","./fonts/pdf/nunito-normal.ttf","./fonts/pdf/opensans-bold.ttf","./fonts/pdf/opensans-italic.ttf","./fonts/pdf/opensans-normal.ttf","./fonts/pdf/playfair-bold.ttf","./fonts/pdf/playfair-italic.ttf","./fonts/pdf/playfair-normal.ttf","./fonts/pdf/poppins-bold.ttf","./fonts/pdf/poppins-italic.ttf","./fonts/pdf/poppins-normal.ttf","./fonts/pdf/quicksand-bold.ttf","./fonts/pdf/quicksand-normal.ttf","./fonts/pdf/raleway-bold.ttf","./fonts/pdf/raleway-italic.ttf","./fonts/pdf/raleway-normal.ttf","./fonts/pdf/roboto-bold.ttf","./fonts/pdf/roboto-italic.ttf","./fonts/pdf/roboto-normal.ttf","./fonts/pdf/sacramento-normal.ttf","./fonts/pdf/sourcesans-bold.ttf","./fonts/pdf/sourcesans-italic.ttf","./fonts/pdf/sourcesans-normal.ttf","./fonts/pdf/worksans-bold.ttf","./fonts/pdf/worksans-italic.ttf","./fonts/pdf/worksans-normal.ttf","./static/css/main.074e86c8.css","./static/js/140.7fb73465.chunk.js","./static/js/239.b7bde41f.chunk.js","./static/js/282.595ea086.chunk.js","./static/js/360.2ad2e3f1.chunk.js","./static/js/447.8081842b.chunk.js","./static/js/505.7bfe05b3.chunk.js","./static/js/52.b72480ad.chunk.js","./static/js/521.2662825a.chunk.js","./static/js/534.7bbd240e.chunk.js","./static/js/774.8f359e29.chunk.js","./static/js/797.dbba9571.chunk.js","./static/js/82.fed1bd6c.chunk.js","./static/js/834.384df4a8.chunk.js","./static/js/main.75f4e513.js"];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // si falla uno, no se instala a medias: se queda la versión que ya estaba
    for (let i = 0; i < ARCHIVOS.length; i += 8) {
      await Promise.all(ARCHIVOS.slice(i, i + 8).map(async (u) => {
        const r = await fetch(new Request(u, { cache: 'reload' }));
        if (!r.ok) throw new Error(`${u}: ${r.status}`);
        await c.put(u, r);
      }));
    }
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('patholab-app-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('message', (e) => { if (e.data === 'activar') self.skipWaiting(); });

const guardando = async (nombre, req) => {
  const c = await caches.open(nombre); const ya = await c.match(req);
  if (ya) return ya;
  const r = await fetch(req); if (r.ok) c.put(req, r.clone()).catch(() => {});
  return r;
};
self.addEventListener('fetch', (e) => {
  const { request: req } = e; if (req.method !== 'GET') return;
  const url = new URL(req.url); const base = new URL(self.registration.scope);
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) { e.respondWith(guardando(LETRAS, req).catch(() => Response.error())); return; }
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  const rel = url.pathname.slice(base.pathname.length);
  if (rel === 'version.json') return; // siempre de internet
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then((c) => c.match('./index.html')).then((r) => r || fetch(req))); return;
  }
  if (rel.startsWith('ocr/')) { e.respondWith(guardando(OCR, req)); return; }
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })).then((r) => r || fetch(req)));
});
