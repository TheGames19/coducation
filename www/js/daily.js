// The daily challenge: one small coding puzzle a day in each course, with a pack of Wonder Cards for the
// first one solved that day. The puzzles are in data/daily.js. The game of the day is in screens.js.
const Daily = (() => {
  /** Random, but the same for everyone with the same seed. */
  function lucky(seed) {
    let x = seed >>> 0; const next = () => { x = (x + 0x6D2B79F5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const n = (a, b) => a + Math.floor(next() * (b - a + 1)), mix = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = n(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return { n, one: l => l[n(0, l.length - 1)], some: (l, k) => mix(l).slice(0, k), mix };
  }
  const seed = (day, course) => day * 31 + COURSES.findIndex(c => c.id === course) * 7919;
  /** The last unit they know all of, or -1. */
  const reach = c => unitsOf(c).reduce((top, u, i) => (openAll() || bossDone(u) || known(u) || !lessonsLeft(u) ? i : top), -1);
  /** Today's puzzle for a course. It's picked once a day, so it doesn't change when they finish a unit. */
  function pick(course) {
    const d = Store.today(), all = DAILY[course], memo = 'puzzle:' + Store.me().id, was = Store.read(memo) || {}; let n = was.d === d && was.c === course ? was.n : -1;
    if (!all[n]) {
      const top = reach(course), can = all.filter(p => p.u <= top), near = can.filter(p => p.u >= top - 3), from = near.length > 3 ? near : can.length ? can : all.filter(p => p.u < 0);
      n = all.indexOf(lucky(seed(Math.floor(d / from.length), course)).mix(from)[d % from.length]); Store.write(memo, { d, c: course, n });
    }
    const r = lucky(seed(d, course) + n), t = all[n].make(r);
    return { ...all[n], day: d, course, t, id: `${course}:${d}` };
  }
  /** The course they're on, if they've started it. If not, one they did start. */
  const course = () => (Store.place(Store.course) && courseOpen(Store.course) ? Store.course : Store.placed.filter(courseOpen).at(-1) || (openAll() ? Store.course : 'blocks'));
  const packKey = () => 'code:' + Store.today(), solvedKey = p => 'code:' + p.id;
  const done = c => Store.count(`code:${c}:${Store.today()}`) > 0, gotPack = () => Store.count(packKey()) > 0;

  function start(c = course()) {
    const p = pick(c), stage = Stage.open('Daily challenge', { ask: false }); stage.status(`${p.e} ${p.n} · ${courseById(c).n}`);
    challenge(stage, { t: p.t, lang: c, tools: p.t.tools, title: p.n, draft: `daily:${Store.me().id}:${p.id}`, won({ peeked, hinted }) {
      const again = Store.count(solvedKey(p)) > 0, pack = !gotPack(), xp = again ? 0 : peeked ? 10 : hinted ? 30 : 40;
      if (!again) { Store.bump(solvedKey(p)); Store.bump('puzzles'); if (pack) { Store.bump(packKey()); Store.bump('packs'); } Store.addXp(xp); checkBadges(); }
      return { xp, text: pack ? 'You won a pack of Wonder Cards! There’s a new puzzle tomorrow.' : 'You already got today’s pack. There’s a new puzzle tomorrow.', next: pack ? ['Open the pack', openPack] : ['Done', () => Stage.close('home')] };
    } });
  }
  const tile = () => { if (!learntLessons(course()).length) return null; const c = course(), p = pick(c), ok = done(c); return h('button', { class: 'tile', onclick: () => start(c) }, h('span', { class: 'e' }, '🧩'), h('b', {}, 'Daily challenge'), h('small', {}, ok ? 'Solved! New one tomorrow' : gotPack() ? p.n : `${p.n}, win a pack`)); };
  return { pick, start, tile, lucky, reach };
})();
BADGES.push({ id: 'puzzle1', e: '🧩', n: 'Puzzler', d: 'Solve a daily challenge', ok: () => Store.count('puzzles') >= 1 }, { id: 'puzzle10', e: '🏅', n: 'Daily Genius', d: 'Solve 10 daily challenges', ok: () => Store.count('puzzles') >= 10 });
