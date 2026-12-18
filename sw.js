self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
// Network-only. A failed connection shows a friendly offline page; no private content is stored by the worker.
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Новогодние сказки</title><style>body{display:grid;place-content:center;min-height:100vh;margin:0;text-align:center;background:#121927;color:#f7dfb6;font:20px system-ui;padding:20px;box-sizing:border-box}button{margin:auto;border:0;background:#d83e23;color:#fff;border-radius:24px;padding:12px 20px;font:inherit}</style><body><p>Чтобы открыть сказки, подключись к интернету.</p><button onclick="location.reload()">Попробовать снова</button></body></html>',
    {headers:{'Content-Type':'text/html; charset=utf-8'}})));
});
