// Lets the app open with no internet: fresh files when online, saved ones when not.
const CACHE = 'coducation-7';
const FILES = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'css/app.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/lib/blockly.js', 'js/lib/skulpt.js', ...['sprites.svg', 'delete-icon.svg', 'dropdown-arrow.svg', 'foldout-icon.svg', 'resize-handle.svg', '1x1.gif', 'handopen.cur', 'handclosed.cur', 'handdelete.cur'].map(f => 'js/lib/media/' + f),
  ...['fredoka-latin', 'fredoka-latin-ext', 'nunito-latin', 'nunito-latin-ext'].map(f => `fonts/${f}.woff2`),
  ...['theme', 'data/units-blocks', 'data/units-1', 'data/units-2', 'data/units-web', 'data/units-py', 'data/units-apps', 'data/extras', 'merge', 'util', 'store', 'sync', 'sound', 'courses', 'lessons', 'turtle', 'runner', 'editor', 'webrun', 'apprun', 'blocks', 'questions', 'quiz', 'games', 'wonders', 'play', 'screens', 'app'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('coducation-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (err) { const hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit; throw err; }
  }));
});
