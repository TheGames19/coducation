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
  const byKey = {}, genLang = {}; UNITS.forEach(u => u.lessons.forEach(l => l.gens.forEach(g => { genLang[g] = u.course; }))); COURSES.forEach(c => c.bugs.forEach(g => { genLang[g] = c.id; }));
  UNITS.forEach(u => { u.lessons.forEach(l => { l.quiz.forEach(w => { byKey[keyOf(w)] = () => ready(w, null, u.course); }); l.gens.forEach(g => { byKey['g|' + g] = () => gen(g); }); }); u.boss.forEach(w => { byKey[keyOf(w)] = () => ready(w, null, u.course); }); });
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
  /** A missed question comes back with its choices moved around. */
  const fresh = q => { const c = q.key.startsWith('g|') ? { ...byKey[q.key](), must: q.must } : { ...q }; if (c.options) c.options = shuffle(c.options); return c; };
  return { lessonQuiz, bossQuiz, review, dueCount, placeQuiz, keysOf, fresh, gen, ready, keyOf };
})();
