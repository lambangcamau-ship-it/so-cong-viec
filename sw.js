// Sổ công việc: luôn lấy bản mới từ mạng; chỉ dùng bản lưu khi mất mạng. Không lưu dữ liệu máy chủ.
var KHO = 'so-cong-viec-v1';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok) { var c = res.clone(); caches.open(KHO).then(function (k) { k.put(r, c); }); }
    return res;
  }).catch(function () { return caches.match(r, { ignoreSearch: true }); }));
});
