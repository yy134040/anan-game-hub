/* 安安游戏大厅离线缓存 V1.13.0
   作用域：大厅自身路径 /anan-game-hub/（注册时默认），不控制其他游戏页面。
   激活时只清自己 anan-hub- 前缀的旧缓存，绝不删同域名其他游戏的缓存。 */
const CACHE = "anan-hub-v1.13.0";
const CORE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "favicon.ico",
  "favicon.png",
  "assets/game-stardefense.png",
  "assets/game-legend.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      // 逐个容错：单个文件 404/失败只跳过它，不让整包离线缓存失败
      .then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith("anan-hub-") && k !== CACHE)
            .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // 只管大厅自身路径下的请求；跳转到其他游戏（同域名不同路径）不拦截
  if (!url.pathname.startsWith("/anan-game-hub/")) return;
  if (url.searchParams.has("check")) return;  // 检查更新必须联网拿真版本，不走缓存

  if (req.mode === "navigate") {
    // 页面：联网优先拿新版，断网用缓存大厅
    e.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put("index.html", copy));
          return res;
        })
        .catch(() => caches.match("index.html").then(r => r || caches.match("./")))
    );
    return;
  }
  // 静态资源（图标/manifest/资产包图片）：缓存优先，后台更新
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
