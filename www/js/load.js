// Loads the app's scripts, in this order. There are two pages that start the app: www/index.html
// (from our own server) and the index.html above it (GitHub Pages). Both use this one list.
for (const f of ['config.js', ...['data/units-blocks', 'data/units-1', 'data/units-2', 'data/units-web', 'data/units-web2', 'data/units-py', 'data/units-py2', 'data/units-apps', 'data/explain-1', 'data/explain-2', 'data/explain-3', 'data/explain-4', 'data/twins-1', 'data/twins-2', 'data/daily', 'data/extras', 'data/wonders', 'data/ide-projects', 'data/worlds', 'data/icons',
  'icons', 'merge', 'util', 'route', 'store', 'sync', 'sound', 'speak', 'courses', 'lessons', 'turtle', 'runner', 'editor', 'webrun', 'apprun', 'zip', 'blocks', 'twist', 'questions', 'quiz', 'coach', 'pagepics', 'games', 'wonders', 'play', 'daily', 'screens', 'battle', 'arcade', 'world', 'certificate', 'share', 'suggest', 'ide', 'admin', 'app'].map(n => `js/${n}.js`)]) {
  const el = document.createElement('script'); el.src = f; el.async = false; document.body.append(el); // async = false keeps the order
}
