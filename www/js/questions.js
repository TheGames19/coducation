// Builds quizzes from the lessons. Every question has a key, so it can come back in Review.
const Q = (() => {
  const flat = c => (typeof c === 'string' ? c : c ? JSON.stringify(c) : ''), keyOf = w => 'q|' + hash(w.q + flat(w.c) + (w.i || '').toString());
  /** The say block says things. Typed code has output. (Keys use the first wording, so old reviews still work.) */
  const OUTPUT = { js: 'What does this code output?', py: 'What does this code output?' };
  const ready = (w, key, lang = 'js') => {
    const base = { from: lang, q: w.run ? OUTPUT[w.lang || lang] || w.q : w.q, run: w.run, c: w.c, lang: w.lang || lang, x: w.x, hint: w.h, key: key || keyOf(w), must: true };
    if (w.t === 'bug') return { ...base, type: 'bug', line: w.line, fix: w.fix };
    if (w.t === 'order') return { ...base, type: 'order', items: w.i.map(label => ({ label })) };
    return { ...base, type: 'choice', options: shuffle(w.o.map((label, i) => ({ label, right: i === 0 }))) };
  };
  const gen = name => ready({ ...GENS[name](), h: window.GEN_HINTS[name] }, 'g|' + name, genLang[name]);
  const genLang = {};
  UNITS.forEach(u => u.lessons.forEach(l => l.gens.forEach(g => { genLang[g] = u.course; }))); COURSES.forEach(c => c.bugs.forEach(g => { genLang[g] = c.id; }));
  // Every question by course and key: how to make it, where it's taught ([unit, lesson], or [unit, -1] for a boss's own), and for Twist, how it's written.
  // By course, because two courses can ask the same thing about different code.
  const book = Object.fromEntries(COURSES.map(c => [c.id, {}]));
  UNITS.forEach((un, u) => {
    const b = book[un.course], add = (key, i, make, as) => { const e = b[key] ||= { at: [] }; e.at.push([u, i]); e.make = make; e.as = as; }, all = (list, i, id) => list.forEach((w, k) => add(keyOf(w), i, () => ready(w, null, un.course), [w, window.TWINS[`${un.id}/${id}`]?.[k]]));
    un.lessons.forEach((l, i) => { all(l.quiz, i, l.k || i); l.gens.forEach(g => add('g|' + g, i, () => gen(g))); }); all(un.boss, -1, 'boss');
  });
  /** Review only asks about the course they're on, and only what they've learned there. */
  const mine = k => book[Store.course][k]?.at.some(([u, i]) => (i < 0 ? bossDone(u) || !lessonsLeft(u) : learnt(u, i)));
  const weakest = list => shuffle(list).sort((a, b) => Store.box(a.key) - Store.box(b.key));
  /** Everything in the lesson, plus two that are new every time. Nothing from other lessons: older things come back in Review. */
  function lessonQuiz(u, i) {
    const l = UNITS[u].lessons[i], c = UNITS[u].course;
    return shuffle([...l.quiz.map(w => ready(w, null, c)), ...l.gens.map(gen)]);
  }
  /** Two from each lesson, the unit's trickiest ones and some new ones. */
  function bossQuiz(u) {
    const unit = UNITS[u], c = unit.course;
    return shuffle([...unit.lessons.flatMap(l => weakest(l.quiz.map(w => ready(w, null, c))).slice(0, 2)), ...sample([...new Set(unit.lessons.flatMap(l => l.gens))], 3).map(gen), ...unit.boss.map(w => ready(w, null, c))]).map(q => ({ ...q, must: false }));
  }
  function review(n) { const out = []; for (const k of Store.due()) { if (mine(k)) out.push(book[Store.course][k].make()); if (out.length === n) break; } return out; }
  const dueCount = () => Store.due().filter(mine).length;
  const placeQuiz = u => shuffle([...sample(UNITS[u].place, 2).map(w => ready(w, null, UNITS[u].course)), gen(one(UNITS[u].placeGens))]);
  const keysOf = u => [...new Set(UNITS[u].lessons.flatMap(l => [...l.quiz.map(keyOf), ...l.gens.map(g => 'g|' + g)]))];
  const same = q => ({ ...q, options: q.options && shuffle(q.options) }), looks = q => JSON.stringify([q.c || q.q, q.options ? q.options.filter(o => o.right) : q.items]);
  /** A missed question comes back a bit different: same idea, new answer. If they miss it again, it changes once more. */
  async function fresh(q) {
    const keep = { key: q.key, must: q.must, hint: undefined };
    if (q.key.startsWith('g|')) { let n; for (let i = 0; i < 20; i++) { n = gen(q.key.slice(2)); if (looks(n) !== looks(q)) break; } return { ...n, ...keep, hint: n.hint }; }
    if (q.twin) return { ...same(q.twin), ...keep, twin: q.twin.twin ? undefined : { ...q, twin: undefined } }; // the other way to ask it, and then back again
    const it = book[q.from]?.[q.key], lang = q.from; if (!it) return same(q); const [w, twin] = it.as; if (q.twisted && twin) return { ...it.make(), must: q.must };
    try { let t; for (let i = 0; i < 8; i++) { t = await Twist.make(w, lang, twin); if (!t || looks(ready(t, q.key, lang)) !== looks(q)) break; } if (t) return { ...ready(t, q.key, lang), ...keep, twisted: true }; } catch (_) { /* ask the same one again */ }
    return same(it.make());
  }
  return { lessonQuiz, bossQuiz, review, dueCount, placeQuiz, keysOf, fresh, gen, ready, keyOf };
})();
