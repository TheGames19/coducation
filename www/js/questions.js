// Builds quizzes from the lessons. Every question has a key, so it can come back in Review.
const Q = (() => {
  const flat = c => (typeof c === 'string' ? c : c ? JSON.stringify(c) : ''), keyOf = w => 'q|' + hash(w.q + flat(w.c) + (w.i || '').toString());
  /** The say block says things. Typed code has output. (Keys use the first wording, so old reviews still work.) */
  const OUTPUT = { js: 'What does this code output?', py: 'What does this code output?' };
  const ready = (w, key, lang = 'js') => {
    const base = { q: w.run ? OUTPUT[w.lang || lang] || w.q : w.q, run: w.run, c: w.c, lang: w.lang || lang, x: w.x, hint: w.h, key: key || keyOf(w), must: true };
    if (w.t === 'bug') return { ...base, type: 'bug', line: w.line, fix: w.fix };
    if (w.t === 'order') return { ...base, type: 'order', items: w.i.map(label => ({ label })) };
    return { ...base, type: 'choice', options: shuffle(w.o.map((label, i) => ({ label, right: i === 0 }))) };
  };
  const gen = name => ready({ ...GENS[name](), h: window.GEN_HINTS[name] }, 'g|' + name, genLang[name]);
  const byKey = {}, genLang = {}, source = {}; // source: the question as written, for Twist UNITS.forEach(u => u.lessons.forEach(l => l.gens.forEach(g => { genLang[g] = u.course; }))); COURSES.forEach(c => c.bugs.forEach(g => { genLang[g] = c.id; }));
  UNITS.forEach(u => { u.lessons.forEach(l => { l.quiz.forEach((w, k) => { byKey[keyOf(w)] = () => ready(w, null, u.course); source[keyOf(w)] = [w, u.course, window.TWINS[`${u.id}/${l.k || u.lessons.indexOf(l)}`]?.[k]]; }); l.gens.forEach(g => { byKey['g|' + g] = () => gen(g); }); }); u.boss.forEach((w, k) => { byKey[keyOf(w)] = () => ready(w, null, u.course); source[keyOf(w)] = [w, u.course, window.TWINS[u.id + '/boss']?.[k]]; }); });
  const weakest = list => shuffle(list).sort((a, b) => Store.box(a.key) - Store.box(b.key));
  /** Everything in the lesson, plus two that are new every time and one old one to keep it fresh. */
  function lessonQuiz(u, i) {
    const l = UNITS[u].lessons[i], c = UNITS[u].course, old = review(1).filter(q => !l.quiz.some(w => keyOf(w) === q.key));
    return shuffle([...l.quiz.map(w => ready(w, null, c)), ...l.gens.map(gen)]).concat(old.map(q => ({ ...q, must: false })));
  }
  /** Two from each lesson, the unit's trickiest ones and some new ones. */
  function bossQuiz(u) {
    const unit = UNITS[u], c = unit.course;
    return shuffle([...unit.lessons.flatMap(l => weakest(l.quiz.map(w => ready(w, null, c))).slice(0, 2)), ...sample([...new Set(unit.lessons.flatMap(l => l.gens))], 3).map(gen), ...unit.boss.map(w => ready(w, null, c))]).map(q => ({ ...q, must: false }));
  }
  function review(n) { const out = []; for (const k of Store.due()) { if (byKey[k]) out.push(byKey[k]()); if (out.length === n) break; } return out; }
  const dueCount = () => Store.due().filter(k => byKey[k]).length;
  const placeQuiz = u => shuffle([...sample(UNITS[u].place, 2).map(w => ready(w, null, UNITS[u].course)), gen(one(UNITS[u].placeGens))]);
  const keysOf = u => [...new Set(UNITS[u].lessons.flatMap(l => [...l.quiz.map(keyOf), ...l.gens.map(g => 'g|' + g)]))];
  const same = q => ({ ...q, options: q.options && shuffle(q.options) }), looks = q => JSON.stringify([q.c || q.q, q.options ? q.options.filter(o => o.right) : q.items]);
  /** A missed question comes back a bit different: same idea, new answer. If they miss it again, it changes once more. */
  async function fresh(q) {
    const keep = { key: q.key, must: q.must, hint: undefined };
    if (q.key.startsWith('g|')) { let n; for (let i = 0; i < 20; i++) { n = byKey[q.key](); if (looks(n) !== looks(q)) break; } return { ...n, ...keep, hint: n.hint }; }
    if (q.twin) return { ...same(q.twin), ...keep, twin: q.twin.twin ? undefined : { ...q, twin: undefined } }; // the other way to ask it, and then back again
    const [w, lang, twin] = source[q.key] || []; if (!w) return same(q); if (q.twisted && twin) return { ...byKey[q.key](), must: q.must };
    try { const t = await Twist.make(w, lang, twin); if (t) return { ...ready(t, q.key, lang), ...keep, twisted: true }; } catch (_) { /* ask the same one again */ }
    return same(byKey[q.key]());
  }
  return { lessonQuiz, bossQuiz, review, dueCount, placeQuiz, keysOf, fresh, gen, ready, keyOf };
})();
