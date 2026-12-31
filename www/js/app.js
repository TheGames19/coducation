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
  const root = document.getElementById('app'); let offs = [], shown = '';
  const TABS = [['home', '🏠', 'Home'], ['learn', '🚀', 'Learn'], ['build', '🛠️', 'Build'], ['games', '🎮', 'Games'], ['trophies', '🏆', 'Trophies'], ['me', null, 'You']];
  const go = to => { if (Route.get() === to) render(); else Route.go(to); };
  function topbar() { const l = Store.level(); return h('header', { class: 'topbar' }, h('button', { class: 'logo', onclick: () => go('home') }, byteFace('happy'), h('span', {}, 'Coducation', h('small', {}, TAGLINE))), h('div', { class: 'stats' }, Sync.admin && h('button', { class: 'pill admin-pill', 'aria-label': 'Admin', onclick: () => go('admin') }, '🔧', h('span', {}, ' Admin')), h('span', { class: 'pill', title: 'Days in a row' }, `🔥 ${Store.streak()}`), h('span', { class: 'pill lvl', title: `${l.xp} XP` }, `Level ${l.n}`, h('i', { style: `width:${(l.xp - l.from) / (l.to - l.from) * 100}%` })))); }
  function nav(tab) { return h('nav', { class: 'tabs', 'aria-label': 'Main' }, TABS.map(([id, e, n]) => h('button', { 'aria-current': id === tab ? 'page' : null, onclick: () => go(id) }, h('span', { class: 'e' }, e || FACES[Store.me().face]), n))); }
  function render() {
    if (Stage.live) return;
    Speak.stop(); offs.forEach(f => f && f()); offs = [];
    const here = Route.get(), [name, ...args] = here.split('/'), known = Object.hasOwn(Screens, name) && name !== 'signin' ? name : 'home'; if (known !== name) Route.swap('home');
    document.body.classList.remove('ide-open', 'world-open');
    if (known === 'share') { const after = []; root.replaceChildren(h('main', { class: 'page' }, sharedPage({ after: f => after.push(f) }))); shown = 'share'; scrollTo(0, 0); offs = after.map(f => f()); return; } // anyone with the link can play, even without an account
    if (!Sync.user) { root.replaceChildren(h('main', { class: 'page' }, Screens.signin())); shown = 'signin'; return; } // everyone needs an account
    if (!Store.me() || known === 'welcome') { root.replaceChildren(h('main', { class: 'page' }, Screens.welcome())); shown = 'welcome'; return; }
    if (!Store.placed.length && !openAll() && known !== 'level') { root.replaceChildren(h('main', { class: 'page' }, Screens.level())); shown = 'level'; return; } // the starting quiz comes first
    if (claimGift()) return;
    const after = [], page = { after: f => after.push(f), fresh: shown !== here };
    const el = Screens[known](page, ...args);
    if (!el) return go('home');
    const tab = ['unit', 'lesson'].includes(known) ? 'learn' : ['review', 'wonders', 'admin'].includes(known) ? 'home' : known === 'certificate' ? 'trophies' : known === 'program' ? 'build' : known === 'level' ? 'me' : known, y = shown === here ? scrollY : 0;
    if (known === 'world') { document.body.classList.add('world-open'); root.replaceChildren(el); } // so does the adventure
    else if (known === 'ide') { document.body.classList.add('ide-open'); root.replaceChildren(el); } // the IDE fills the screen
    else root.replaceChildren(topbar(), nav(tab), h('main', { class: 'page' }, el));
    shown = here;
    scrollTo(0, y); offs = after.map(f => f());
  }
  function chrome() { const t = root.querySelector('.topbar'), n = root.querySelector('.tabs'); if (t) t.replaceWith(topbar()); if (n) n.replaceWith(nav('me')); }
  Route.onChange(() => {
    if (Route.get() === 'play') { if (!Stage.live) { Route.swap('home'); render(); } return; }
    Stage.hide(); render(); // also what the phone's Back button does
  });
  return { go, render, chrome };
})();
if (['', 'play'].includes(Route.get())) Route.swap('home');
App.render();
Sync.now().then(ok => { if (ok && !/^(program|play|ide|share|certificate|world)/.test(Route.get())) App.render(); }); // never redraw under someone's typing
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register(Route.root + 'sw.js', { scope: Route.root }).catch(() => { /* works without it */ });
  navigator.serviceWorker.getRegistrations().then(l => l.forEach(r => { if (new URL(r.scope).pathname === Route.root + 'www/') r.unregister(); }), () => {}); // from when the app's address ended in /www/
}
