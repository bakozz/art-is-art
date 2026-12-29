/* Art Is Art — fonctionnement en application : la page et les images restent en mémoire sur le téléphone. */
const V = "aia-v14";
const CORE = ["/", "/manifest.webmanifest", "/logo.png", "/icons/icon-192.png", "/album/cover-s.jpg", "/album/cover.jpg",
  "/rock.jpg", "/rock-bump.jpg", "/intro-poster.jpg", "/trees-0.jpg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || r.headers.has("range")) return;               // sons et vidéos : laissés au navigateur
  const u = new URL(r.url);
  if (/\.(mp3|mp4|mov|wav)$/i.test(u.pathname)) return;
  if (u.hostname.includes("formsubmit")) return;
  // la page : d'abord le réseau (pour avoir la dernière version), la copie gardée si hors ligne
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(k => k.put(r, c)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match("/"))));
    return;
  }
  const same = u.origin === location.origin, lib = /cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.hostname);
  if (!same && !lib) return;
  // images, polices, bibliothèque 3D : la copie gardée tout de suite, mise à jour en arrière-plan
  e.respondWith(caches.open(V).then(async k => {
    const hit = await k.match(r);
    const net = fetch(r).then(res => { if (res.ok || res.type === "opaque") k.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
