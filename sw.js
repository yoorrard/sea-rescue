const version='b110809a11c7e837',files=["https://breaktide-squad.liongene96.workers.dev/assets/a283eca9a6e59c6295.mp3","https://breaktide-squad.liongene96.workers.dev/assets/acdab6aa7cb8839450.mp3","https://breaktide-squad.liongene96.workers.dev/assets/337cdf40b03350387a.mp3","https://breaktide-squad.liongene96.workers.dev/assets/6fa26250c7a0936697.mp3","https://breaktide-squad.liongene96.workers.dev/assets/9f9925bf527c6fb787.mp3","https://breaktide-squad.liongene96.workers.dev/assets/742665281543f1ac6d.webp","https://breaktide-squad.liongene96.workers.dev/assets/877f0e375f6d94bf56.webp","https://breaktide-squad.liongene96.workers.dev/assets/a78788810f70a32eeb.webp","https://breaktide-squad.liongene96.workers.dev/assets/377de9c58906782364.webp","https://breaktide-squad.liongene96.workers.dev/assets/7749d857a80cad02b4.webp","https://breaktide-squad.liongene96.workers.dev/assets/5d6c2205f42ebb66e8.webp","https://breaktide-squad.liongene96.workers.dev/assets/d21523715b6a55d17f.webp","https://breaktide-squad.liongene96.workers.dev/assets/dcdaa511a2d19f6c04.webp","https://breaktide-squad.liongene96.workers.dev/assets/8f469e2b69061aac09.webp","https://breaktide-squad.liongene96.workers.dev/assets/043aea19e3bca56312.webp","https://breaktide-squad.liongene96.workers.dev/assets/cd8e1d603e3d2c26be.glb","https://breaktide-squad.liongene96.workers.dev/assets/7ff06a592fe5a5011b.webp","https://breaktide-squad.liongene96.workers.dev/assets/79643302df5aeac8d4.webp","https://breaktide-squad.liongene96.workers.dev/assets/8b493fdd05167a210e.webp","https://breaktide-squad.liongene96.workers.dev/assets/2114a37dc9c61c39b0.webp","https://breaktide-squad.liongene96.workers.dev/assets/83f61ba971056f7705.webp","https://breaktide-squad.liongene96.workers.dev/assets/6205f612d30a4d68c5.webp","https://breaktide-squad.liongene96.workers.dev/assets/eb0cb760aff4a5364c.woff2","https://breaktide-squad.liongene96.workers.dev/assets/ce5095dc1cb200aaa9.woff2","https://breaktide-squad.liongene96.workers.dev/assets/9196adcf85aea5ec1e.js"];
// Project-scoped cache. Never cache room URLs, signaling, or other games.
const root = self.registration.scope,
  marker = 'breaktide-v3:' + root + ':',
  current = marker + version;
const assets = new Set(files.map((path) => new URL(path, root).href));
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(current);
      await cache.addAll(
        [...assets].map(
          (url) => new Request(url, { mode: 'cors', credentials: 'same-origin', cache: 'force-cache' }),
        ),
      );
      for (const mode of ['force-cache', 'reload']) {
        const page = await fetch(root, { cache: mode });
        if (!page.ok) continue;
        const html = await page.clone().text();
        if (!files.every((path) => html.includes(path))) continue;
        await cache.put(root, page);
        for (const name of ['privacy.html','terms.html']) {
          const res = await fetch(root+name,{cache:'reload'});
          if(res.ok)await cache.put(root+name,res);
        }
        return;
      }
      throw Error('Mismatched asset version');
    })(),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(marker) && k !== current) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (assets.has(req.url)) {
    event.respondWith(
      caches.open(current).then(async (cache) => (await cache.match(req)) || fetch(req)),
    );
  } else if (req.mode === 'navigate' && [root, root + 'index.html',root+'privacy.html',root+'terms.html'].includes(req.url.split(/[?#]/)[0])) {
    event.respondWith(
      (async () => {
        try {
          const r = await fetch(req);
          if (r.ok) return r;
        } catch {}
        return (await (await caches.open(current)).match(req.url.split(/[?#]/)[0] === root+'index.html'?root:req.url.split(/[?#]/)[0])) || Response.error();
      })(),
    );
  }
});
