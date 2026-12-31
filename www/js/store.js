// Every player's progress, kept in this browser. All saving goes through here,
// so a phone app could swap localStorage for something else in one place.
const Store = (() => {
  const read = (k, d) => { try { const v = localStorage.getItem('cod:' + k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
  let warned = false;
  const write = (k, v) => {
    try { localStorage.setItem('cod:' + k, JSON.stringify(v)); }
    catch (_) { if (!warned) { warned = true; setTimeout(() => toast('This browser isn’t letting me save your progress.', '⚠️')); } }
  };
  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => (b % 36).toString(36)).join('');

  const device = read('device') || newId();
  write('device', device);
  let profiles = Merge.mergeProfiles(read('profiles', {}), {});
  let currentId = read('current');
  const listeners = [];
  const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);

  function save() {
    write('profiles', profiles);
    listeners.forEach(f => f());
  }
  const shelve = owner => { if (Object.keys(profiles).length) write('kept:' + owner, profiles); };
  const alive = () => Object.values(profiles).filter(p => !p.gone);
  const me = () => { const p = profiles[currentId]; return p && !p.gone ? p : null; };

  const LEVELS = ['Newcomer', 'Tinkerer', 'Debugger', 'Coder', 'Builder', 'Loop Runner', 'Developer', 'Problem Solver', 'Engineer', 'Game Dev', 'Architect', 'Legend'];
  const levelStart = n => 60 * n * (n - 1); // XP needed to reach level n: 0, 120, 360, 720…
  function level() {
    const xp = Object.values(me().xp).reduce((a, b) => a + b, 0);
    let n = 1;
    while (xp >= levelStart(n + 1)) n++;
    return { xp, n, name: LEVELS[Math.min(n, LEVELS.length) - 1], from: levelStart(n), to: levelStart(n + 1) };
  }
  function streak() {
    const d = me().days; let day = today(), n = 0;
    if (!d[day]) day--;
    while (d[day]) { n++; day--; }
    return n;
  }

  // Spaced repetition: each right answer moves a skill up a box, and higher boxes
  // come back later. A miss sends it back to box 0, due right away.
  const DAYS = [0, 1, 3, 7, 16, 35];
  function answer(key, right) {
    const sk = me().skills, old = sk[key] || [0, 0, 0], now = today();
    let box = 0;
    if (right) box = old[0] === 0 || old[1] <= now ? Math.min(5, old[0] + 1) : old[0]; // no cramming ahead
    const due = right && box === old[0] && old[1] > now ? old[1] : now + DAYS[box];
    sk[key] = [box, due, Date.now()];
  }
  const due = () => Object.entries(me().skills).filter(([, v]) => v[1] <= today()).sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1]).map(([k]) => k);
  const box = key => (me().skills[key] || [0])[0];

  // Programs they've made
  const programs = () => Object.entries(me().progs).filter(([, p]) => !p.x).map(([id, p]) => ({ id, name: p.n, code: p.c, lang: p.l, t: p.t })).sort((a, b) => b.t - a.t);
  const program = id => programs().find(p => p.id === id);
  function saveProgram(id, name, code, lang) { if (!program(id) && programs().length >= Merge.MAX_PROGRAMS) return false; me().progs[id] = { n: name.trim().slice(0, 40) || 'My program', c: code.slice(0, Merge.MAX_CODE), l: lang, t: Date.now() }; save(); return true; }
  function dropProgram(id) { me().progs[id] = { t: Date.now(), x: 1 }; save(); }

  return {
    read, write, today, me, alive, level, streak, answer, due, box, save, newId, programs, program, saveProgram, dropProgram,
    /** Swaps this player for a changed copy. Saved progress only ever goes up when devices sync, so this is how the admin page takes some away. */
    rework(change) { const old = me(), p = Merge.clean({ ...JSON.parse(JSON.stringify(old)), id: newId(), edited: Date.now() }); change(p, device); profiles[p.id] = Merge.clean(p); profiles[old.id] = { id: old.id, gone: 1 }; currentId = p.id; write('current', p.id); save(); },
    /** Where they start in a course, from 1. 0 means they haven't started it. Two HTML + CSS units came in before the last one, so an older 4 there means 6 now. */
    place(c) { const [n, t] = me().place[c] || [0]; return c === 'web' && n === 4 && t < 1798460841282 ? 6 : n; },
    setPlace(c, n) { me().place[c] = [n, Date.now()]; write('course', c); save(); },
    get placed() { return COURSES.map(c => c.id).filter(c => me().place[c]); },
    /** The course they're on now. */
    get course() { const c = read('course'), all = Object.entries(me().place).sort((a, b) => b[1][1] - a[1][1]); return courseById(c) ? c : all.length ? all[0][0] : 'blocks'; },
    set course(c) { write('course', c); },
    onChange: f => listeners.push(f),
    all: () => profiles,
    replaceAll(p) { profiles = p; if (!me()) { currentId = alive().length === 1 ? alive()[0].id : null; write('current', currentId); } write('profiles', profiles); },
    // Progress belongs to the account that is signed in. If someone else signs in on this
    // device, the first account's players are put aside until their owner is back.
    claim(user) {
      const owner = read('owner'), kept = Merge.mergeProfiles(read('kept:' + user) || {}, {});
      const mine = owner && owner !== user ? (shelve(owner), {}) : profiles; // no owner: played before accounts were needed
      this.replaceAll(Merge.mergeProfiles(mine, kept)); write('kept:' + user, null); write('owner', user);
    },
    /** Takes all players off this screen. keep: hold on to them for when their owner signs in here again. */
    clear(keep) { const owner = read('owner'); if (keep && owner) shelve(owner); write('owner', null); this.replaceAll({}); },
    addPlayer(name, face) {
      if (alive().length >= Merge.MAX_PROFILES) return false;
      const p = Merge.clean({ id: newId(), name, face, edited: Date.now() });
      profiles[p.id] = p; currentId = p.id; write('current', p.id); save(); return true;
    },
    edit(name, face) { const p = me(); Object.assign(p, Merge.clean({ ...p, name, face, edited: Date.now() })); save(); },
    switchTo(id) { currentId = id; write('current', id); write('course', null); write('lastUnit', null); },
    removePlayer(id) { profiles[id] = { id, gone: 1 }; if (currentId === id) { currentId = null; write('current', null); } save(); },
    addXp(n) {
      const p = me(), before = level().n, d = today();
      p.xp[device] = (p.xp[device] || 0) + n;
      p.days[d] = (p.days[d] || 0) + n;
      save();
      const l = level();
      if (l.n > before) { toast(`Level ${l.n}! You’re a ${l.name}.`, '🎉'); Sound.play('level'); }
    },
    stars: (r, i) => me().stops[r + ':' + i] || 0,
    setStars(key, n) { const p = me(); if (n > (p.stops[key] || 0)) p.stops[key] = n; save(); },
    best: k => me().best[k] || 0,
    setBest(k, v) { const p = me(); const isBest = v > (p.best[k] || 0); if (isBest) p.best[k] = v; save(); return isBest; },
    count: k => me().count[k] || 0,
    bump(k, n = 1) { me().count[k] = (me().count[k] || 0) + n; },
  };
})();

// A stop is a lesson: done once its code challenges are solved and its quiz has a star.
// Progress is saved under the lesson's number. A lesson added later has its own name (k) and isn't counted.
const lessonKey = (u, i) => { const ls = UNITS[u].lessons; return UNITS[u].id + ':' + (ls[i].k || ls.slice(0, i).filter(l => !l.k).length); };
const has2 = k => (Store.me().stops[k] || 0) > 0;
const coded = (u, i) => has2(lessonKey(u, i) + ':C');
const lessonStars = (u, i) => Store.me().stops[lessonKey(u, i)] || 0;
const lessonDone = (u, i) => coded(u, i) && lessonStars(u, i) > 0;
const built = u => has2(UNITS[u].id + ':P');
const bossDone = u => Store.stars(UNITS[u].id, 'boss') > 0;
const lessonsLeft = u => UNITS[u].lessons.filter((_, i) => !lessonDone(u, i)).length;
/** The admin account opens everything, unless it's switched off on the admin page to see what players see. */
const openAll = () => Sync.admin && Store.read('adminOpen', true);
const started = u => openAll() || courseOpen(UNITS[u].course) && Store.place(UNITS[u].course) > 0;
/** The starting quiz showed they know this one already. */
const known = u => posOf(u) < Store.place(UNITS[u].course) - 1;
/** They've been taught this lesson: they did its Learn part or got through it, or already knew the unit. Quizzes, games and Review only ask about these. */
const learnt = (u, i) => openAll() || known(u) || bossDone(u) || has2(lessonKey(u, i) + ':L') || coded(u, i) || lessonStars(u, i) > 0;
const learntLessons = c => unitsOf(c).filter(started).flatMap(u => UNITS[u].lessons.filter((_, i) => learnt(u, i)));
/** Open: a course's first unit, everything up to where the starting quiz put them, and whatever follows a beaten boss. */
const begun = u => built(u) || bossDone(u) || UNITS[u].lessons.some((_, i) => lessonDone(u, i));
const unitOpen = u => started(u) && (openAll() || begun(u) || posOf(u) === 0 || posOf(u) < Store.place(UNITS[u].course) || bossDone(u - 1));
const lessonOpen = (u, i) => unitOpen(u) && (openAll() || i === 0 || lessonDone(u, i) || lessonDone(u, i - 1) || known(u) || bossDone(u));
const buildOpen = u => unitOpen(u) && (openAll() || !lessonsLeft(u) || known(u) || bossDone(u));
const bossCount = () => UNITS.filter((_, u) => bossDone(u)).length;
/** The first Blocks lesson shows how the editor works. Everyone new to our blocks does it first, whatever unit they start at. */
const TOUR = 'lesson/bk-first/0', needsTour = () => !unitsOf('blocks').some(begun);
const lessonCount = c => UNITS.reduce((n, x, u) => n + (c && x.course !== c ? 0 : x.lessons.length - lessonsLeft(u)), 0);
const lessonTotal = c => UNITS.reduce((n, x) => n + (c && x.course !== c ? 0 : x.lessons.length), 0);
const courseDone = c => unitsOf(c).every(bossDone);
// Badges are worked out from progress, so new ones can be added any time.
const BADGES = [
  { id: 'first', e: '🎒', n: 'Hello, World', d: 'Finish your first lesson', ok: () => lessonCount() >= 1 },
  { id: 'lesson10', e: '📚', n: 'On a Roll', d: 'Finish 10 lessons', ok: () => lessonCount() >= 10 },
  { id: 'lessonall', e: '🎓', n: 'Graduate', d: 'Finish every lesson in a course', ok: () => COURSES.some(c => lessonCount(c.id) >= lessonTotal(c.id)) },
  { id: 'real', e: '🚪', n: 'Real Coder', d: 'Finish a lesson where you type real code', ok: () => ['js', 'web', 'py', 'apps'].some(c => lessonCount(c)) },
  { id: 'poly', e: '🗣️', n: 'Many Languages', d: 'Finish a lesson in every course', ok: () => COURSES.every(c => lessonCount(c.id)) },
  { id: 'build1', e: '🛠️', n: 'Maker', d: 'Finish your first project', ok: () => UNITS.some((_, u) => built(u)) },
  { id: 'build8', e: '🏗️', n: 'Master Builder', d: 'Finish 8 projects', ok: () => UNITS.filter((_, u) => built(u)).length >= 8 },
  { id: 'own1', e: '💡', n: 'My Own Idea', d: 'Make a program from scratch', ok: () => Store.count('own') >= 1 },
  { id: 'own5', e: '🧪', n: 'Inventor', d: 'Make 5 programs of your own', ok: () => Store.count('own') >= 5 },
  { id: 'fix10', e: '🐞', n: 'Debugger', d: 'Fix 10 programs that had an error', ok: () => Store.count('fixed') >= 10 },
  { id: 'run100', e: '▶️', n: 'Run It Again', d: 'Run your code 100 times', ok: () => Store.count('runs') >= 100 },
  { id: 'perfect', e: '💎', n: 'Flawless', d: 'Get every answer right in a quiz', ok: () => Store.count('perfect') > 0 },
  { id: 'perfect10', e: '👑', n: 'Perfectionist', d: 'Get 10 perfect quizzes', ok: () => Store.count('perfect') >= 10 },
  { id: 'boss1', e: '🥇', n: 'Boss Down', d: 'Win a boss quiz', ok: () => bossCount() >= 1 },
  { id: 'boss8', e: '🏆', n: 'Code Champion', d: 'Beat 8 bosses', ok: () => bossCount() >= 8 },
  { id: 'streak3', e: '🔥', n: 'Warming Up', d: 'Play 3 days in a row', ok: () => Store.streak() >= 3 },
  { id: 'streak7', e: '☄️', n: 'Week on Fire', d: 'Play 7 days in a row', ok: () => Store.streak() >= 7 },
  { id: 'games', e: '🎮', n: 'Game On', d: 'Play four different minigames', ok: () => Object.keys(GAMES).filter(g => Store.count('g:' + g) > 0).length >= 4 },
  { id: 'robot', e: '🧭', n: 'Trailblazer', d: 'Solve every Pathfinder level', ok: () => Store.best('robot') >= ROBOT_LEVELS.length },
  { id: 'rush15', e: '⚡', n: 'Quick Thinker', d: 'Get 15 right in one Output Rush', ok: () => Store.best('rush') >= 15 },
  { id: 'wonder8', e: '✨', n: 'Curious Mind', d: 'Collect 8 Wonder Cards', ok: () => wondersFound() >= 8 },
  { id: 'wonderall', e: '🔮', n: 'Know-It-All', d: 'Collect every Wonder Card', ok: () => wondersFound() >= WONDERS.length },
  { id: 'packs10', e: '🗝️', n: 'Collector', d: 'Open 10 card packs', ok: () => Store.count('opened') >= 10 },
  { id: 'legend', e: '🌟', n: 'Legendary', d: 'Find a legendary Wonder Card', ok: () => WONDERS.some(w => w.r === 4 && owned(w)) },
  { id: 'cards10', e: '🃏', n: 'Card Expert', d: 'Get 10 out of 10 in a card quiz', ok: () => Store.count('cards10') > 0 },
  { id: 'review', e: '🧠', n: 'Memory Keeper', d: 'Finish 5 reviews', ok: () => Store.count('reviews') >= 5 },
];
function checkBadges() {
  const p = Store.me(); let any = false;
  for (const b of BADGES) if (!p.badges[b.id] && b.ok()) { p.badges[b.id] = Date.now(); any = true; toast(`New badge: ${b.n}!`, b.e); }
  if (any) Store.save();
}
