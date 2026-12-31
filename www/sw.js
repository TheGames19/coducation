// Lets the app open with no internet: fresh files when online, saved ones when not.
const CACHE = 'coducation-15';
const AT = self.COD_FILES || ''; // where the files are, seen from this script (see /sw.js)
const FILES = ['./', ...['config.js', 'manifest.webmanifest', 'css/app.css', 'css/ide.css', 'css/world.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/lib/blockly.js', 'js/lib/skulpt.js', ...['sprites.svg', 'delete-icon.svg', 'dropdown-arrow.svg', 'foldout-icon.svg', 'resize-handle.svg', '1x1.gif', 'handopen.cur', 'handclosed.cur', 'handdelete.cur'].map(f => 'js/lib/media/' + f),
  ...['space-grotesk-latin', 'space-grotesk-latin-ext', 'nunito-latin', 'nunito-latin-ext'].map(f => `fonts/${f}.woff2`),
  ...['theme', 'data/units-blocks', 'data/units-1', 'data/units-2', 'data/units-web', 'data/units-web2', 'data/units-py', 'data/units-py2', 'data/units-apps', 'data/explain-1', 'data/explain-2', 'data/explain-3', 'data/explain-4', 'data/twins-1', 'data/twins-2', 'data/daily', 'data/extras', 'data/wonders', 'data/ide-projects', 'data/worlds', 'data/icons', 'load', 'icons', 'merge', 'util', 'route', 'store', 'sync', 'sound', 'speak', 'courses', 'lessons', 'turtle', 'runner', 'editor', 'webrun', 'apprun', 'zip', 'blocks', 'twist', 'questions', 'quiz', 'coach', 'pagepics', 'games', 'wonders', 'play', 'daily', 'screens', 'battle', 'arcade', 'world', 'certificate', 'share', 'suggest', 'ide', 'admin', 'app'].map(f => `js/${f}.js`)].map(f => AT + f)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('coducation-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  // Every page of the app (/games, /unit/loops) is the same file, so offline they all open too.
  const page = e.request.mode === 'navigate' && !/\.\w+$/.test(url.pathname), ask = page ? new Request(new URL('./', self.registration.scope)) : e.request;
  e.respondWith(caches.open(CACHE).then(async c => {
    try { const r = await fetch(ask); if (r.ok) c.put(ask, r.clone()); return r; }
    catch (err) { const hit = await c.match(ask, { ignoreSearch: true }); if (hit) return hit; throw err; }
  }));
});
