// Entrega o app já aberto neste aparelho. Versão nova na internet volta para a porta, que abre sozinha com a chave guardada.
const N = 'previa-lado-';
// foto cifrada: baixa, abre com a chave guardada neste aparelho e guarda
let chave, mapa, doMapa; async function aFoto(C, S, f) {
  if (doMapa !== C.nome) { const m = await C.match(S.href + 'mapa.json'); if (!m) return; mapa = await m.json(); const r = await (await caches.open('chave-lado')).match(S.href + 'chave'); if (!r) return; chave = await crypto.subtle.importKey('raw', await r.arrayBuffer(), 'AES-GCM', false, ['decrypt']); doMapa = C.nome; }
  if (!mapa[f]) return; const r = await fetch(S.href + 'f/' + mapa[f]); if (!r.ok) return r; const d = new Uint8Array(await r.arrayBuffer()), z = new Response(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, chave, d.slice(12)), { headers: { 'content-type': 'image/webp' } }); await C.put(S.href + f, z.clone()); return z;
}
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), S = new URL(registration.scope); if (e.request.method !== 'GET' || u.origin !== S.origin || !u.pathname.startsWith(S.pathname)) return; const f = u.pathname.slice(S.pathname.length);
  if (/^(versao\.json|pacote-|sw\.js|f\/)/.test(f)) return;
  e.respondWith((async () => {
    const nome = (await caches.keys()).find(k => k.startsWith(N)); if (!nome) return fetch(e.request);
    if (e.request.mode === 'navigate') { try { const r = await Promise.race([fetch('versao.json', { cache: 'no-store' }), new Promise((_, n) => setTimeout(n, 2500))]); if (N + (await r.json()).v !== nome) return fetch(e.request); } catch (x) { /* sem internet: usa a guardada */ } }
    const C = await caches.open(nome); C.nome = nome; const r = await C.match(S.href + (f || 'index.html')); if (r) return r;
    if (f.startsWith('img/figuras/')) { const x = await aFoto(C, S, f); if (x) return x; }
    return fetch(e.request);
  })());
});
