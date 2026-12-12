/* CheckLink — service worker: يستقبل الصوت اللي جاي من شير واتساب (share_target)
   ويحفظه في الكاش، وبعدين يودّي المستخدم على الصفحة اللي بتقراه. */
const CACHE = 'vn-share-v1';
const SHARE_PATH = '/check-link-Ai/share';
const HOME = '/check-link-Ai/';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'POST') return;
  let u;
  try { u = new URL(req.url); } catch (e) { return; }
  if (u.pathname !== SHARE_PATH) return;
  event.respondWith((async function () {
    try {
      const form = await req.formData();
      let file = null, name = 'shared-voice';
      for (const v of form.values()) {
        if (v && typeof v === 'object' && 'size' in v && v.size > 0) { file = v; name = v.name || name; break; }
      }
      if (!file) return Response.redirect(new URL(HOME + '?shared=0', self.location.origin).href, 303);
      const cache = await caches.open(CACHE);
      await cache.put('/__vn_shared_audio', new Response(file, { headers: { 'Content-Type': file.type || 'audio/ogg' } }));
      await cache.put('/__vn_shared_name', new Response(name, { headers: { 'Content-Type': 'text/plain' } }));
      const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      cs.forEach(function (c) { c.postMessage({ vnShared: true }); });
      return Response.redirect(new URL(HOME + '?shared=1', self.location.origin).href, 303);
    } catch (e) {
      return Response.redirect(new URL(HOME + '?shared=0', self.location.origin).href, 303);
    }
  })());
});
