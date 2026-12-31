// The stage (full-screen play area) and the router.
const Stage = (() => {
  const el = document.getElementById('stage'), app = document.getElementById('app'); let fns = [], ret = 'home', live = false;
  const clean = () => { Speak.stop(); fns.forEach(f => f()); fns = []; };
  async function quit() {
    if (await dialog('Leave now?', h('p', {}, 'You’ll keep your XP, but you’ll have to start this one again.'), [{ label: 'Leave', value: true, kind: 'ghost' }, { label: 'Keep playing', value: false }])) close();
  }
  function hide() { if (!live) return; clean(); live = false; el.hidden = true; el.replaceChildren(); app.inert = false; document.body.classList.remove('playing'); }
  function close(to) { hide(); Route.go(to || ret); }
  /** opts.ask: check before leaving */
  function open(title, opts = {}) {
    clean(); if (!live) ret = Route.get() || 'home'; live = true; el.hidden = false; app.inert = true; document.body.classList.add('playing');
    const top = h('div', { class: 'stage-mid' }, h('b', {}, title)), body = h('div', { class: 'stage-body' });
    el.replaceChildren(h('header', { class: 'stage-top' }, h('button', { class: 'round', 'aria-label': 'Close', onclick: () => (opts.ask === false ? close() : quit()) }, '✕'), top), body);
    Route.go('play');
    return { body, top: x => top.replaceChildren(x), status: t => top.replaceChildren(h('b', {}, title), h('small', {}, t)), cleanup: f => fns.push(f), clean, close };
  }
  return { open, close, hide, get live() { return live; } };
})();

function confetti() {
  if (reducedMotion()) return;
  const c = h('div', { class: 'confetti', 'aria-hidden': 'true' }, Array.from({ length: 36 }, () => h('i', { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * .5}s;--s:${8 + Math.random() * 20}px;--x:${Math.random() * 120 - 60}px` })));
  document.body.append(c); setTimeout(() => c.remove(), 3500);
}
const TAGLINE = 'Learn to code. Build programs.';
const App = (() => {
  const root = document.getElementById('app'); let offs = [], shown = '', map = null;
  // The map is always there, and every page opens on top of it.
  const TABS = [['world', '🗺️', 'Map'], ['home', '🏠', 'Home'], ['build', '🛠️', 'Build'], ['games', '🎮', 'Games'], ['trophies', '🏆', 'Trophies'], ['me', null, 'You']];
  const go = to => { if (Route.get() === to) render(); else Route.go(to); };
  function nav(tab) { return h('nav', { class: 'tabs', 'aria-label': 'Main' }, TABS.map(([id, e, n]) => h('button', { 'aria-current': id === tab ? 'page' : null, onclick: () => go(id) }, h('span', { class: 'e' }, e || FACES[Store.me().face]), n))); }
  /** The tabs that float over the map, with the name and your level beside them, or below them when there's less room. */
  function bar(tab) {
    const l = Store.level(); return h('header', { class: 'float' }, h('button', { class: 'logo', onclick: () => go('home') }, byteFace('happy'), h('span', {}, 'Coducation')), nav(tab),
      h('div', { class: 'stats' }, Sync.admin && h('button', { class: 'pill admin-pill', 'aria-label': 'Admin', onclick: () => go('admin') }, '🔧', h('span', {}, ' Admin')), h('span', { class: 'pill', title: 'Days in a row' }, `🔥 ${Store.streak()}`), h('span', { class: 'pill lvl', title: `${l.xp} XP` }, `Level ${l.n}`, h('i', { style: `width:${(l.xp - l.from) / (l.to - l.from) * 100}%` }))));
  }
  /** Before there's a player there's no map, just one page. */
  function alone(el, name) { dropMap(); root.replaceChildren(h('main', { class: 'page' }, el)); shown = name; }
  function dropMap() { if (map) map.offs.forEach(f => f && f()); map = null; document.body.classList.remove('map-site', 'world-open'); }
  function putMap() {
    const who = Store.me().id; document.body.classList.add('map-site', 'world-open'); if (map && map.who === who && map.el.isConnected) return; if (map) map.offs.forEach(f => f && f());
    const after = [], el = World.screen({ after: f => after.push(f) }); root.replaceChildren(el); map = { who, el, offs: [] }; map.offs = after.map(f => f());
  }
  /** Puts a page on top of the map, or takes it off when the page is the map itself. */
  function lay(known, el, tab, y) {
    const old = root.querySelector('.over'), had = old && old.contains(document.activeElement); World.screen.cover(!!el); root.querySelector('.float')?.remove();
    if (!el) { old?.remove(); root.append(bar('world')); return; }
    const body = h('div', { class: 'panel-in', tabindex: '-1' }, known === 'ide' ? el : h('div', { class: 'page' }, el)), close = () => go('world');
    const over = h('div', { class: 'over' + (old ? '' : ' in') }, h('div', { class: 'scrim', onclick: close }), h('section', { class: 'panel', role: 'dialog', 'aria-label': (TABS.find(t => t[0] === tab) || ['', '', 'Page'])[2] }, body, h('button', { class: 'round panel-x', 'aria-label': 'Close and go to the map', onclick: close }, '✕')));
    if (old) old.replaceWith(over); else root.append(over); root.append(bar(tab)); body.scrollTop = y; if (!old || had) body.focus({ preventScroll: true });
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && !Stage.live && !document.querySelector('dialog[open]') && root.querySelector('.over') && !root.querySelector('.ide, .program')) go('world'); });
  function render() {
    if (Stage.live) return;
    Speak.stop(); offs.forEach(f => f && f()); offs = [];
    const here = Route.get(), [name, ...args] = here.split('/'), known = Object.hasOwn(Screens, name) && name !== 'signin' ? name : 'world'; if (known !== name) Route.swap('world');
    if (known === 'share') { const after = []; alone(sharedPage({ after: f => after.push(f) }), 'share'); scrollTo(0, 0); offs = after.map(f => f()); return; } // anyone with the link can play, even without an account
    if (!Sync.user) return alone(Screens.signin(), 'signin'); // everyone needs an account
    if (!Store.me() || known === 'welcome') return alone(Screens.welcome(), 'welcome');
    if (!Store.placed.length && !openAll() && known !== 'level') return alone(Screens.level(), 'level'); // the starting quiz comes first
    putMap();
    if (claimGift()) return;
    if (known === 'world') { lay(known); shown = here; return; }
    const after = [], page = { after: f => after.push(f), fresh: shown !== here };
    const el = Screens[known](page, ...args);
    if (!el) return go('home');
    const tab = ['learn', 'unit', 'lesson', 'review', 'wonders', 'admin'].includes(known) ? 'home' : known === 'certificate' ? 'trophies' : known === 'program' ? 'build' : known === 'level' ? 'me' : known, y = shown !== here ? 0 : root.querySelector('.panel-in')?.scrollTop || 0;
    lay(known, el, tab, y);
    shown = here;
    offs = after.map(f => f());
  }
  function chrome() { root.querySelector('.float')?.replaceWith(bar('me')); }
  Route.onChange(() => {
    if (Route.get() === 'play') { if (!Stage.live) { Route.swap('world'); render(); } return; }
    Stage.hide(); render(); // also what the phone's Back button does
  });
  return { go, render, chrome };
})();
if (['', 'play'].includes(Route.get())) Route.swap('world');
App.render();
Sync.now().then(ok => { if (ok && !/^(program|play|ide|share|certificate|world)/.test(Route.get())) App.render(); }); // never redraw under someone's typing
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register(Route.root + 'sw.js', { scope: Route.root }).catch(() => { /* works without it */ });
  navigator.serviceWorker.getRegistrations().then(l => l.forEach(r => { if (new URL(r.scope).pathname === Route.root + 'www/') r.unregister(); }), () => {}); // from when the app's address ended in /www/
}
