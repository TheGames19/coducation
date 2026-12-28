// Tools for the admin account (AdminUser), for testing. They change only the admin's own player.
// Saved progress only ever goes up when devices sync, so anything that takes progress away
// swaps the player for a changed copy (see Store.rework).
function adminPage() {
  const say = (msg, e = '🔧') => { checkBadges(); App.render(); toast(msg, e); };
  const btn = (label, go, cls = 'ghost') => h('button', { class: 'btn small ' + cls, onclick: go }, label);
  const card = (title, about, ...kids) => h('section', { class: 'card' }, h('h2', {}, title), about && h('p', {}, about), kids);
  const row = (...kids) => h('div', { class: 'row wrap left' }, kids);
  const raise = (msg, f) => () => { f(Store.me()); Store.save(); say(msg); }, lower = (msg, f) => () => { Store.rework(f); say(msg); };

  // What finishing something saves
  const lessonKeys = u => UNITS[u].lessons.flatMap((l, i) => { const k = lessonKey(u, i); return [k, k + ':L', k + ':C', ...l.tasks.map((_, t) => `${k}:t${t}`)]; });
  const keys = { lessons: lessonKeys, build: u => [UNITS[u].id + ':P'], boss: u => [UNITS[u].id + ':boss'], chests: u => [0, 1].map(i => chestKey(u, i)) };
  const allKeys = u => Object.values(keys).flatMap(f => f(u));
  const give = list => p => list.forEach(k => { p.stops[k] = /:(L|C|P|t\d+|T\d+)$/.test(k) ? 1 : 3; }), take = list => p => list.forEach(k => { delete p.stops[k]; });
  const start = p => COURSES.forEach(c => { if (!p.place[c.id]) p.place[c.id] = [1, Date.now()]; });
  const opened = p => { const n = UNITS.reduce((a, _, u) => a + keys.chests(u).filter(k => p.stops[k]).length, 0) + (p.count.packs || 0); if ((p.count.opened || 0) > n) p.count.opened = n; }; // closing chests must not leave "opened" ahead

  const part = (u, name, label, done) => h('button', { class: 'opt chip', 'aria-pressed': String(done), onclick: done ? lower(`${label} undone`, p => { take(keys[name](u))(p); opened(p); }) : raise(`${label} done`, p => { start(p); give(keys[name](u))(p); }) }, `${done ? '✓ ' : ''}${label}`);
  const course = c => { const us = unitsOf(c.id); return h('details', { class: 'admin-course', open: Store.read('adminAt') === c.id, ontoggle() { if (this.open) Store.write('adminAt', c.id); else if (Store.read('adminAt') === c.id) Store.write('adminAt', null); } },
    h('summary', {}, `${c.e} ${c.n}`, h('small', {}, ` ${us.filter(bossDone).length} of ${us.length} bosses, ${lessonCount(c.id)} of ${lessonTotal(c.id)} lessons`)),
    row(btn('Finish the course', raise(`${c.n} finished`, p => { start(p); us.forEach(u => give([...keys.lessons(u), ...keys.build(u), ...keys.boss(u)])(p)); })), btn('Reset the course', lower(`${c.n} reset`, p => { us.forEach(u => take(allKeys(u))(p)); delete p.place[c.id]; opened(p); })), btn('Take the starting quiz', () => App.go('level/' + c.id))),
    us.map((u, n) => h('div', { class: 'admin-unit' }, h('b', {}, `${n + 1}. ${UNITS[u].e} ${UNITS[u].n}`), h('div', { class: 'chips left' }, part(u, 'lessons', 'Lessons', !lessonsLeft(u)), part(u, 'build', 'Project', built(u)), part(u, 'boss', 'Boss', bossDone(u)), part(u, 'chests', 'Chests', keys.chests(u).every(has2)), h('button', { class: 'link', onclick: () => App.go('unit/' + UNITS[u].id) }, 'Go there'))))); };

  const num = (label, value, max, set) => { const f = h('input', { class: 'field', type: 'number', min: '0', max: String(max), value: String(value), 'aria-label': label }); return h('form', { class: 'admin-num', onsubmit(e) { e.preventDefault(); set(clamp(Math.floor(Number(f.value) || 0), 0, max)); } }, h('label', {}, label, f), h('button', { class: 'btn small' }, 'Set')); };
  const l = Store.level(), today = Store.today(), daily = 'daily:' + today, open = openAll();
  const setXp = n => { Store.rework((p, device) => { p.xp = n ? { [device]: n } : {}; }); say(`XP is now ${n.toLocaleString('en-US')}`); };
  return h('div', { class: 'me admin' }, h('h1', {}, '🔧 Admin'), h('p', {}, 'For testing. Everything here changes only your own player, never anyone else’s.'),
    card('Open everything', open ? 'On: every course, unit, lesson, project, boss, chest and the IDE is open.' : 'Off: you see the same locks a player with your progress would see.',
      h('div', { class: 'line' }, h('span', {}, 'Open everything'), h('button', { class: 'switch', role: 'switch', 'aria-checked': String(open), 'aria-label': 'Open everything', onclick() { Store.write('adminOpen', !open); say(open ? 'Locks are back' : 'Everything is open', open ? '🔒' : '🔓'); } }))),
    card('Player', `Level ${l.n} ${l.name}, ${l.xp.toLocaleString('en-US')} XP, ${plural(Store.streak(), 'day')} in a row.`,
      num('XP', l.xp, 1e6, setXp), num('Level', l.n, 100, n => setXp(60 * Math.max(1, n) * (Math.max(1, n) - 1))), num('Days in a row', Store.streak(), 400, n => { Store.rework(p => { p.days = {}; for (let i = 0; i < n; i++) p.days[today - i] = 10; }); say(`${plural(n, 'day')} in a row`, '🔥'); }),
      row(btn('Start over as a new player', async () => { if (!(await dialog('Start over?', h('p', {}, 'This clears this player’s progress, cards and programs. To see what a new player sees, turn off “Open everything” too.'), [{ label: 'Cancel', value: false, kind: 'ghost' }, { label: 'Start over', value: true, kind: 'danger' }]))) return; Store.rework(p => { for (const k of ['xp', 'days', 'stops', 'skills', 'best', 'count', 'badges', 'progs', 'place']) p[k] = {}; }); Store.write('course', null); Store.write('lastUnit', null); App.go('home'); App.render(); }, 'danger'))),
    card('Courses', 'Finish or undo anything. Tap a part to switch it.', COURSES.map(course)),
    card('Wonder Cards', `${plural(packsLeft(), 'pack')} to open, ${wondersFound()} of ${WONDERS.length} cards.`,
      row(btn('Add 1 pack', raise('1 pack added', p => { p.count.packs = (p.count.packs || 0) + 1; })), btn('Add 10 packs', raise('10 packs added', p => { p.count.packs = (p.count.packs || 0) + 10; })), btn('Get every card', raise('You have every card', p => WONDERS.forEach(w => { p.count[wonderKey(w)] = p.count[wonderKey(w)] || 1; }))), btn('Remove all cards', lower('Cards removed', p => WONDERS.forEach(w => { delete p.count[wonderKey(w)]; delete p.skills[quizKey(w)]; }))), btn('Close every chest', lower('Chests closed', p => { UNITS.forEach((_, u) => take(keys.chests(u))(p)); opened(p); })))),
    card('Games, reviews and badges', null,
      row(btn('Finish Robot Path', raise('Robot Path finished', p => { p.best.robot = ROBOT_LEVELS.length; })), btn('Clear game scores', lower('Scores cleared', p => { p.best = {}; })), btn('Do today’s puzzle and game again', lower('Today’s puzzle and game are new again', p => { delete p.count[daily]; for (const k in p.count) if (k.startsWith('code:') && k.endsWith(String(today))) delete p.count[k]; })), btn('Make all reviews due', raise('Reviews are due', p => { for (const k in p.skills) p.skills[k] = [p.skills[k][0], today, Date.now()]; })), btn('Get every badge', raise('You have every badge', p => BADGES.forEach(b => { p.badges[b.id] = p.badges[b.id] || Date.now(); }))), btn('Clear badges', lower('Badges cleared. Ones you still qualify for come back.', p => { p.badges = {}; })))));
}
