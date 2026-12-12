/* CheckLink — kill-switch service worker.
   الإصدار القديم كان بيستقبل الرسايل الصوتية من الشير ويحفظها في الكاش.
   الميزة اتشالت، فالـ worker ده بيشيل نفسه ويمسح الكاش بتاعها بس.
   مفيش أي حاجة تانية بتتأثر: مفيش fetch handler ومفيش precache. */
const VOICE_CACHE = 'vn-share-v1';

self.addEventListener('install', function () { self.skipWaiting(); });

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try { await caches.delete(VOICE_CACHE); } catch (e) {}
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(function (k) { return k === VOICE_CACHE; }).map(function (k) { return caches.delete(k); }));
    } catch (e) {}
    try { await self.registration.unregister(); } catch (e) {}
  })());
});
