/* WW Control Finance: guarda a página para abrir sem internet.
   Sempre busca a versão mais nova primeiro; a cópia só entra quando não há rede.
   Nenhum dado financeiro passa por aqui: respostas do Google e a lista de acessos não são guardadas. */
const CACHE = 'ww-pagina-1';
const BASE = ['./', 'manifest.webmanifest', 'icone.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('ww-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (!u.pathname.startsWith(new URL(self.registration.scope).pathname) || u.pathname.endsWith('/acessos.json')) return;
  const pagina = e.request.mode === 'navigate';
  e.respondWith(fetch(e.request, pagina ? { cache: 'no-cache' } : {}).then(r => {
    if (r.ok && r.type === 'basic' && (!pagina || /\/(index\.html)?$/.test(u.pathname))) {
      const copia = r.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(pagina ? './' : e.request, copia)));
    }
    return r;
  }).catch(() => caches.match(pagina ? './' : e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
