// Loads the app's scripts, in this order. There are two pages that start the app: www/index.html
// (from our own server) and the index.html above it (GitHub Pages). Both use this one list.
for (const f of ['config.js', ...['data/units-blocks', 'data/units-1', 'data/units-2', 'data/units-web', 'data/units-py', 'data/units-py2', 'data/units-apps', 'data/explain-1', 'data/explain-2', 'data/explain-3', 'data/extras', 'data/wonders', 'data/ide-projects',
  'merge', 'util', 'route', 'store', 'sync', 'sound', 'speak', 'courses', 'lessons', 'turtle', 'runner', 'editor', 'webrun', 'apprun', 'zip', 'blocks', 'questions', 'quiz', 'pagepics', 'games', 'wonders', 'play', 'screens', 'suggest', 'ide', 'admin', 'app'].map(n => `js/${n}.js`)]) {
  const el = document.createElement('script'); el.src = f; el.async = false; document.body.append(el); // async = false keeps the order
}
