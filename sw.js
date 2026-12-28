/* Service worker de Engarza: guarda una copia del juego para que abra sin conexión.
   Estrategia: primero internet (así siempre llegan los tableros nuevos);
   si no hay conexión, se usa la última copia guardada.

   Respaldo del fútbol: durante los partidos, en España bloquean direcciones de Cloudflare
   y enlaza.pages.dev deja de contestar. Si no contesta en ESPERA ms:
   - el juego se abre con la copia guardada en el móvil, y
   - los tableros se piden a la copia de respaldo en GitHub Pages (repositorio
     NataliaBrian/engarza-respaldo), que solo tiene los tableros hasta hoy. */
const CACHE = "engarza-v73";
const BASICOS = ["./", "manifest.webmanifest", "iconos/icono-192.png", "iconos/icono-512.png"];
/* Dibujos de Tito y de la ayuda: se guardan si se puede, sin impedir la instalación si alguno falla. */
const EXTRAS = ["mascota/celebra.webp", "mascota/contento.webp", "mascota/cruzados.webp", "mascota/fallo.webp",
  "mascota/mira.webp", "mascota/reloj.webp", "ayuda/cal.webp", "ayuda/casi.webp", "ayuda/tablero.webp",
  "mapa/", "mapa/mapa.webp", "juegos/juegos.js", "juegos/tito-toca.js", "juegos/avance.js", "juegos/escalera/", "juegos/escalera/datos.js", "juegos/cadena/", "juegos/cadena/datos.js",
  "juegos/gimnasio/", "juegos/gimnasio/datos.js",
  "juegos/numeros/", "juegos/numeros/datos.js", "juegos/cuentas/", "juegos/cuentas/datos.js",
  "juegos/fichas/", "juegos/fichas/datos.js", "juegos/fichas/resolver.js", "mascota/empuja.webp",
  "juegos/caso/", "juegos/caso/datos.js",
  "juegos/oculta/", "juegos/oculta/validas.js", "portada/diario.webp", "portada/oculta.webp", "nav.js",
  "mascota/abaco.webp", "mascota/agacha.webp", "mascota/apunta-2.webp", "mascota/apunta.webp", "mascota/busca.webp", "mascota/cae-lupa.webp", "mascota/camina-2.webp", "mascota/camina.webp", "mascota/chiva-2.webp", "mascota/chiva.webp", "mascota/colgado.webp", "mascota/cruza-dedos.webp", "mascota/cuenta-dedos.webp", "mascota/duerme.webp", "mascota/escucha.webp", "mascota/feliz-salta.webp", "mascota/feliz-suelo.webp", "mascota/frota.webp", "mascota/idea.webp", "mascota/mapa.webp", "mascota/pesa.webp", "mascota/salta.webp", "mascota/saluda.webp", "mascota/sentado.webp", "mascota/sudor.webp", "mascota/tapa-ojos.webp", "mascota/tira-cadena.webp"];
/* Copia del juego en engarza.es (GitHub Pages, fuera de Cloudflare). */
const RESPALDO = "https://engarza.es/tableros.json";
const ESPERA = 4000;
let caidoEn = 0; /* última vez que Cloudflare no contestó a tiempo */

self.addEventListener("install", e => {
  /* Solo lo imprescindible antes de activarse, para que una visita corta baste para tener el respaldo;
     los dibujos se guardan después, sin hacer esperar. */
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICOS)));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => caches.open(CACHE)).then(c => { EXTRAS.forEach(u => c.add(u).catch(() => {})); }));
});

/* Rechaza si la promesa tarda más de ms (la petición sigue y, si llega, se guarda igual). */
function conLimite(p, ms) {
  return new Promise((ok, mal) => {
    const t = setTimeout(() => mal(new Error("tarda demasiado")), ms);
    p.then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); mal(e); });
  });
}

function guardar(req, r) {
  if (r.status === 200 || r.type === "opaque") { const copia = r.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
  return r;
}

const JSON_H = { headers: { "Content-Type": "application/json; charset=utf-8" } };
const API_URL = new URL("api/tableros", self.registration.scope).href;

/* Última lista de tableros buscada con éxito (de Cloudflare o del respaldo), guardada aparte. */
function guardarTableros(texto) { return caches.open(CACHE).then(c => c.put(API_URL, new Response(texto, JSON_H))); }

/* Tableros para cuando Cloudflare no contesta: copia de respaldo en GitHub → última lista guardada. */
function tablerosDeRespaldo() {
  return conLimite(fetch(RESPALDO, { cache: "no-cache", mode: "cors" }), 8000)
    .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
    .then(texto => { JSON.parse(texto); guardarTableros(texto); return texto; })
    .catch(() => caches.match(API_URL).then(r => r ? r.text() : null));
}

/* Copia guardada del juego con los tableros dentro (el juego los pide con una petición
   síncrona, que el service worker no puede interceptar; por eso van metidos en la página). */
function paginaDeRespaldo(copia) {
  return Promise.all([copia.text(), tablerosDeRespaldo()]).then(([html, tab]) => {
    if (tab) html = html.replace("<head>", "<head><script>window.TABLEROS_RESPALDO=" + tab.replace(/</g, "\\u003c") + "</script>");
    return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  });
}

/* Juego: internet si contesta a tiempo; si no, la copia guardada; si no hay copia, se sigue esperando a internet. */
function juego(req) {
  const navega = req.mode === "navigate";
  const red = fetch(req).then(r => {
    guardar(req, r);
    /* Al abrir el juego con internet, se guarda también la lista de tableros por si luego falla. */
    if (navega && r.ok) fetch(API_URL, { cache: "no-store" }).then(t => t.ok ? t.text() : null).then(t => t && guardarTableros(t)).catch(() => {});
    return r;
  });
  const copia = () => caches.match(req, { ignoreSearch: navega }).then(r => r || (navega ? caches.match("./") : undefined));
  /* Si hace poco que Cloudflare no contestó, los dibujos salen ya de la copia y las páginas casi sin esperar. */
  const espera = Date.now() - caidoEn < 60000 ? (navega ? 1000 : 0) : ESPERA;
  return conLimite(red, espera)
    .catch(() => { if (espera) caidoEn = Date.now(); return copia().then(r => r ? (navega ? paginaDeRespaldo(r) : r) : red); })
    .catch(() => copia())
    .then(r => r || Response.error());
}

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin === self.location.origin) {
    e.respondWith(juego(e.request));
  } else {
    e.respondWith(fetch(e.request).then(r => guardar(e.request, r)).catch(() => caches.match(e.request).then(r => r || Response.error())));
  }
});
