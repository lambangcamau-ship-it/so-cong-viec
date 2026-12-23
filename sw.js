// Sổ công việc: luôn lấy bản mới từ mạng; chỉ dùng bản lưu khi mất mạng. Không lưu dữ liệu máy chủ.
var KHO = 'so-cong-viec-v3';
var API_URL = 'https://script.google.com/macros/s/AKfycbyW_yerVpOw7ggY6JNMx49rdw0q7l-UiX1eO8Z-08p7YICtXcCY4anUMUUZ77hC5sOljQ/exec';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  // Bản 41: hỏi lại máy chủ mỗi lần (no-cache) để điện thoại nhận bản mới ngay, không chờ bộ nhớ đệm 10 phút
  e.respondWith(fetch(r.mode === 'navigate' ? r.url : r, r.mode === 'navigate' ? { cache: 'no-cache' } : undefined).then(function (res) {
    if (res.ok) { var c = res.clone(); caches.open(KHO).then(function (k) { k.put(r, c); }); }
    return res;
  }).catch(function () { return caches.match(r, { ignoreSearch: true }); }));
});
// Bản 47: thông báo đẩy. Máy chủ chỉ "gõ cửa" (không gửi nội dung qua dịch vụ đẩy); máy này tự hỏi máy chủ nội dung.
self.addEventListener('push', function (e) {
  var reg = self.registration, tb = { icon: 'icon-192.png', badge: 'icon-192.png' };
  e.waitUntil(reg.pushManager.getSubscription().then(function (s) {
    return fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ham: 'layThongBaoDay', ts: [s && s.endpoint] }) })
      .then(function (r) { return r.json(); }).then(function (j) { return j && j.ok ? j.r : []; });
  }).catch(function () { return []; }).then(function (ds) {
    if (ds && ds.length) return Promise.all(ds.map(function (d) {
      return reg.showNotification(d.t, { body: d.b, icon: tb.icon, badge: tb.badge, tag: d.g, renotify: true, data: { u: d.u || '' } });
    }));
    // Hai lần gõ cửa sát nhau: lần trước đã lấy hết nội dung. Hiện lại thông báo mới nhất (im lặng) thay vì báo chung chung.
    return reg.getNotifications().then(function (ns) {
      if (ns.length) { var n = ns[ns.length - 1]; return reg.showNotification(n.title, { body: n.body, icon: tb.icon, badge: tb.badge, tag: n.tag, silent: true, data: n.data }); }
      return reg.showNotification('Sổ công việc', { body: 'Có thông báo mới. Bấm để mở app.', icon: tb.icon, badge: tb.badge, tag: 'chung' });
    });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var u = new URL('./' + ((e.notification.data && e.notification.data.u) || ''), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (ws) {
    for (var i = 0; i < ws.length; i++) if ('focus' in ws[i]) return ws[i].focus();
    return self.clients.openWindow(u);
  }));
});
