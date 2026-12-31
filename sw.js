/* てんびん どうじょう — Service Worker（キャッシュファースト / オフライン対応）
   index.html・アイコンを変更したら CACHE を上げること（例 tenbin-v1 → tenbin-v2）。
   新規アセットを足したら ASSETS にも追加。 */
var CACHE = "tenbin-v2";
var ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ if(k!==CACHE) return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function(e){
  if(e.request.method!=="GET") return;
  e.respondWith(
    caches.match(e.request).then(function(hit){
      if(hit) return hit;
      return fetch(e.request).then(function(res){
        // 同一オリジンのみ追加キャッシュ
        try{
          if(res && res.status===200 && new URL(e.request.url).origin===self.location.origin){
            var copy=res.clone();
            caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
          }
        }catch(err){}
        return res;
      }).catch(function(){ return caches.match("./index.html"); });
    })
  );
});
