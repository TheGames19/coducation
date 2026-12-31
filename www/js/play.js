// What happens on the stage: the starting quiz, lessons, code challenges, projects and bosses.
function results(title, { mood, lines, stars, xp, buttons }) {
  const st = Stage.open(title, { ask: false });
  st.body.append(h('div', { class: 'center result' }, byteFace(mood, 'huge'), h('h1', {}, title), stars != null && h('div', { class: 'big-stars' }, starRow(stars)), lines.map(l => h('p', {}, l)), xp > 0 && h('p', { class: 'xp big' }, `+${xp} XP`), h('div', { class: 'row wrap' }, buttons.map(([label, f, kind]) => h('button', { class: 'btn ' + (kind || ''), onclick: f }, label)))));
  if (mood === 'wow') { confetti(); Sound.play('win'); }
  checkBadges();
}
const starsFor = pct => (pct >= .9 ? 3 : pct >= .7 ? 2 : pct >= .5 ? 1 : 0);

/**
 * The starting quiz. It gets harder after right answers and easier after wrong ones, and stops
 * once it knows the first unit that's still new. "I'm not sure" counts as new, not as a mistake.
 */
function startPlacement(course, first) {
  if (!courseOpen(course)) return toast(whyLocked(course), '🔒');
  const c = courseById(course), us = unitsOf(course), had = Store.place(course) > 0;
  const stage = Stage.open(`${c.n}: find your level`, { ask: Store.placed.length > 0 }); let lo = -1, hi = us.length, u = first, qs = Q.placeQuiz(us[u]), right = 0, wrong = 0, asked = 0;
  function next() {
    if (right >= 2 || wrong >= 2) {
      if (right >= 2) lo = u; else hi = u;
      if (hi - lo <= 1) return finish();
      u = hi === us.length ? Math.min(lo + 2, us.length - 1) : Math.floor((lo + hi) / 2); qs = Q.placeQuiz(us[u]); right = wrong = 0;
    }
    const q = qs.pop(), box = h('div', { class: 'q-body in' }); asked++; stage.status(`Question ${asked}`);
    const foot = h('div', { class: 'feedback', 'aria-live': 'polite' }), skip = h('button', { class: 'btn ghost', onclick: () => { box.querySelectorAll('button').forEach(b => { b.disabled = true; }); after(0, true); } }, 'I’m not sure yet');
    stage.clean(); stage.body.replaceChildren(Quiz.title(q), box, foot); Speak.auto(Quiz.aloud(q)); let done = false;
    const after = (f, unsure) => {
      if (done) return; done = true; Speak.stop(); f = f === 1; if (f) right++; else wrong++; Sound.play(unsure ? 'pop' : f ? 'right' : 'wrong'); skip.remove();
      const go = h('button', { class: 'btn next', onclick: next }, 'Next');
      foot.replaceChildren(byteFace(f ? 'wow' : 'happy'), h('div', { class: 'fb-text' }, h('b', {}, f ? 'You got it!' : unsure ? 'No problem!' : 'Not quite.'), h('p', {}, f ? rich(q.x) : 'You’ll learn this one in the course.')), f && Speak.button(q.x), go);
      foot.classList.add('show', f ? 'good' : unsure ? 'unsure' : 'bad'); go.focus({ preventScroll: true }); foot.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    };
    Quiz.render[q.type](q, box, after); box.append(skip); stage.body.scrollTop = 0;
  }
  const finish = () => settle(course, hi, had);
  next();
}
/** They've never done this, so no quiz: they start at the very beginning. */
const startAtBeginning = course => (courseOpen(course) ? settle(course, 0, Store.place(course) > 0) : toast(whyLocked(course), '🔒'));
/** Saves where someone starts a course, and tells them. at: which unit, or past the last one if they knew it all. */
function settle(course, at, had) {
  const c = courseById(course), us = unitsOf(course), n = Math.min(at, us.length - 1), all = at === us.length, un = UNITS[us[n]]; Store.setPlace(course, n + 1); if (!had) Store.addXp(20); Store.write('lastUnit', null); Store.write('pace', null);
  const tour = course === 'blocks' && needsTour();
  const first = !n && (course === 'js' || course === 'py' ? 'blocks' : c.after), tough = first && !Store.place(first) && courseById(first); // new to coding, and picked typing
  results(all ? 'You know your stuff' : n ? 'I found your level!' : 'A perfect place to start!', { mood: 'wow', xp: had ? 0 : 20, lines: [all ? `You aced every ${c.n} unit, so everything is open. Head for the projects!` : `You’ll start ${c.n} at Unit ${n + 1}: ${un.n} ${un.e}`, tough ? (first === 'blocks' ? 'New to coding? Blocks teach the same ideas without any typing. You can switch courses any time.' : 'New to HTML, CSS and JavaScript? This course puts them together, so learn a little of each first.') : n ? 'Everything before it is open too, if you want to go back.' : 'We’ll go one small step at a time.', ...(tour && n ? ['First, one short lesson on how our blocks and the editor work.'] : []), 'Too easy or too hard? Change your level any time on the You page.'],
    buttons: [...(tough ? [[`Start with ${tough.n}`, () => { Store.setPlace(first, 1); Stage.close('home'); }, 'ghost']] : []), ['Start learning', () => Stage.close(tour ? TOUR : `unit/${un.id}`)]] });
}
/** Watches how quizzes go. Offers a harder or easier unit when things are clearly off. */
async function checkPace(u, pct) {
  const p = Store.read('pace') || [0, 0]; const now = pct === 1 ? [p[0] + 1, 0] : pct < .5 ? [0, p[1] + 1] : [0, 0]; Store.write('pace', now);
  if (now[0] >= 3 && !bossDone(u) && lessonsLeft(u) > 1) { Store.write('pace', null); if (await dialog('This looks easy for you!', h('p', {}, `That’s 3 perfect quizzes in a row. Want to try the ${UNITS[u].n} boss now? Get 80% and you skip ahead.`), [{ label: 'Keep going here', value: false, kind: 'ghost' }, { label: 'Try the boss', value: true }])) startBoss(u); }
  else if (now[1] >= 2 && posOf(u) > 0 && !bossDone(u - 1)) { Store.write('pace', null); if (await dialog('This one’s tough!', h('p', {}, `That’s OK. A few lessons from ${UNITS[u - 1].n} could make it much easier. You can come back any time.`), [{ label: 'Stay here', value: false, kind: 'ghost' }, { label: `Go to ${UNITS[u - 1].n}`, value: true }])) { Store.setPlace(UNITS[u].course, posOf(u)); Stage.close(`unit/${UNITS[u - 1].id}`); } }
}
/** Puts a bench on the stage and tidies up after it. Counts runs and fixed bugs. */
function stageBench(stage, opts) {
  let broke = false; const b = createBench({ ...opts, onRun() { Store.bump('runs'); Store.save(); } }); stage.cleanup(b.destroy);
  const seen = new MutationObserver(() => { if (b.el.querySelector('.oops')) broke = true; else if (broke && b.el.querySelector('.console p:not(.hint)')) { broke = false; Store.bump('fixed'); } }); seen.observe(b.el, { childList: true, subtree: true }); stage.cleanup(() => seen.disconnect());
  return b;
}
/** Learn: what the lesson is about, then its cards with code to try, then what to remember. */
function startLearn(u, i) {
  const l = UNITS[u].lessons[i], stage = Stage.open(l.n, { ask: false }), pages = l.cards.length + 2; let n = 0;
  const box = h('div', { class: 'learn-code' }), prev = h('button', { class: 'btn ghost', onclick: () => { n--; draw(); } }, 'Back'), next = h('button', { class: 'btn', onclick: () => { if (++n >= pages) finish(); else draw(); } });
  const foot = h('div', { class: 'row stage-foot' }, prev, next); stage.body.append(box, foot);
  function draw() {
    stage.clean(); stage.status(`${n + 1} of ${pages}`); prev.disabled = !n; next.textContent = !n ? 'Let’s go!' : n === pages - 1 ? 'Done!' : 'Next';
    const tell = (title, text, ...more) => h('div', { class: 'card tell in' }, h('div', { class: 'tell-top' }, h('h2', { tabindex: '-1' }, title), Speak.button(text)), more), list = (name, items) => [h('h3', {}, name), h('ul', { class: 'ticks' }, items.map(x => h('li', {}, rich(x))))];
    let aloud;
    if (!n) { aloud = `${l.about}\nIn this lesson:\n${l.cards.map(c => c[0] + '.').join('\n')}`; box.replaceChildren(tell('What you’ll learn', aloud, h('p', {}, rich(l.about)), list('In this lesson', l.cards.map(c => c[0].replace(/[:…]$/, '')))), h('div', { class: 'center' }, byteFace('happy', 'huge'))); }
    else if (n === pages - 1) { aloud = `What you learned:\n${l.recap.join('\n')}`; box.replaceChildren(tell('What you learned', aloud, list('Remember', l.recap), h('p', {}, l.tasks.length ? 'Next, try it yourself in the Code step.' : '')), h('div', { class: 'center' }, byteFace('wow', 'huge'))); }
    else { const [title, text, code] = l.cards[n - 1], more = l.more[n - 1]; aloud = `${title}.\n${text}\nHow it works.\n${more}`; box.replaceChildren(tell(title, aloud, h('p', {}, rich(text)), h('div', { class: 'tip how-it' }, h('b', {}, 'How it works'), h('p', {}, rich(more)))), stageBench(stage, { code, lang: UNITS[u].course, tools: l.tools }).el); }
    stage.body.scrollTop = 0; box.querySelector('h2').focus({ preventScroll: true }); Speak.auto(aloud);
  }
  function finish() { const k = lessonKey(u, i) + ':L'; if (!has2(k)) { Store.setStars(k, 1); Store.addXp(10); toast('+10 XP for exploring!', '📖'); } Store.write('lastUnit', UNITS[u].id); checkBadges(); Stage.close(`lesson/${UNITS[u].id}/${i}`); }
  draw();
}
/** Drafts from before typed code was all real JavaScript and Python can't run any more, so those start again. */
const usable = (code, lang) => (code && (lang === 'js' || lang === 'py') && /\b(everyFrame|onTap|onKey|every_frame|on_tap|on_key|is_pressed)\s*\(|\bkeys\.(left|right|up|down|space)\b|(^|[;{\n])\s*(clear|write|circle|box)\(\s*["'\d]/.test(code) && !/function (clear|write|circle|box)|def (clear|write|circle|box)/.test(code) ? null : code);
/**
 * Shows one code challenge. t: { t, start, goals, hint, sol }. draft: where to keep unfinished code.
 * won({ peeked, hinted, code }) pays out and returns { xp, text, next: [label, what it does] }.
 */
function challenge(stage, { t, lang, tools, draft, title = 'Your challenge', story, won: win }) {
    let peeked = false, won = false, hinted = false;
    const tip = h('div', { class: 'tip', hidden: true }), foot = h('div', { class: 'win', hidden: true, 'aria-live': 'polite' }), task = `${story ? story + '\n' : ''}${t.t}\nGoals:\n${t.goals.map(g => g[0] + '.').join('\n')}`;
    const bench = stageBench(stage, { code: usable(Store.read(draft), lang) || t.start, goals: t.goals, lang, tools, onChange: v => Store.write(draft, v), onPass(code) {
      if (won) return; won = true; const { xp: gain, text, next: [label, go] } = win({ peeked, hinted, code });
      Sound.play('win'); confetti(); foot.hidden = false;
      const b = h('button', { class: 'btn', onclick: go }, label);
      foot.replaceChildren(byteFace('wow'), h('div', { class: 'fb-text' }, h('b', {}, one(['You did it!', 'It works!', 'Great coding!', 'Nailed it!']), gain > 0 && h('span', { class: 'xp' }, `+${gain} XP`)), h('p', {}, text || 'Play with it some more, or move on.')), b); foot.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    } });
    const peek = h('button', { class: 'btn small ghost', hidden: true, onclick() { peeked = true; tip.hidden = false; tip.replaceChildren(h('b', {}, 'One way to do it'), codeView(t.sol, lang), h('p', { class: 'hint' }, lang === 'blocks' ? 'Look closely, then build it yourself. Your way can be different!' : 'Read it, then type it yourself. Your way can be different!')); } }, '👀 Show me one way');
    const help = Coach.button({ lang, start: t.start, sol: t.sol, goals: t.goals, about: t.t, hint: t.hint }, () => bench, { onAsk() { if (!won) hinted = true; peek.hidden = false; } });
    const reset = h('button', { class: 'btn small ghost', onclick() { bench.set(t.start); Store.write(draft, null); help.forget(); } }, 'Start over');
    stage.body.replaceChildren(h('div', { class: 'card tell in' }, h('div', { class: 'tell-top' }, h('h2', {}, title), Speak.button(task)), story && h('p', { class: 'story' }, rich(story)), h('p', {}, rich(t.t)), h('div', { class: 'row wrap left' }, help.button, peek, reset), help.box, tip), bench.el, foot); stage.body.scrollTop = 0; Speak.auto(task);
}
function startCode(u, i) {
  const l = UNITS[u].lessons[i], stage = Stage.open(l.n, { ask: false }); let n = 0, xp = 0; Store.write('lastUnit', UNITS[u].id);
  function draw() {
    stage.clean(); const t = l.tasks[n], key = `${lessonKey(u, i)}:t${n}`, last = n === l.tasks.length - 1; stage.status(`Challenge ${n + 1} of ${l.tasks.length}`);
    challenge(stage, { t, lang: UNITS[u].course, tools: t.tools || l.tools, draft: 'draft:' + key, won({ peeked, hinted }) {
      const fresh = !has2(key), gain = fresh ? (peeked ? 5 : hinted ? 15 : 20) : 0; if (fresh) { Store.setStars(key, 1); Store.addXp(gain); xp += gain; }
      return { xp: gain, next: last ? ['Finish', finish] : ['Next challenge', () => { n++; draw(); }] };
    } });
  }
  function finish() { const k = lessonKey(u, i) + ':C'; if (!has2(k)) Store.setStars(k, 1); results('Challenges complete!', { mood: 'wow', xp, lines: [UNITS[u].course === 'blocks' ? 'You built programs that really work.' : 'You wrote code that really works.', lessonStars(u, i) ? 'This lesson is done!' : 'Now take the quiz to finish the lesson.', chestReady(u) >= 0 && 'A treasure chest just opened!'].filter(Boolean), buttons: [['Try them again', () => startCode(u, i), 'ghost'], ...(chestReady(u) >= 0 ? [['Open the chest', () => openChest(u, chestReady(u))]] : [['Next step', () => Stage.close(`lesson/${UNITS[u].id}/${i}`)]])] }); }
  draw();
}
function startQuiz(u, i) {
  const l = UNITS[u].lessons[i]; Store.write('lastUnit', UNITS[u].id);
  Quiz.run(Stage.open(l.n), Q.lessonQuiz(u, i), r => {
    const stars = starsFor(r.pct), was = lessonDone(u, i); if (r.right === r.total) Store.bump('perfect'); if (stars) Store.setStars(lessonKey(u, i), stars); else Store.save();
    const done = lessonDone(u, i), last = i === UNITS[u].lessons.length - 1;
    results(stars === 3 ? 'Perfect run' : stars ? 'Quiz passed!' : 'Not quite yet', { mood: stars ? 'wow' : 'happy', stars, xp: r.xp, lines: [`You got ${r.right} of ${r.total} right the first time.`, !stars ? 'Get half right to earn a star. You’ve got this!' : !done ? 'Finish the code challenges to complete this lesson.' : was || (l.k === 'tour' && known(u)) ? '' : last ? 'Your project is open. Time to build!' : `${UNITS[u].lessons[i + 1].n} is open!`, stars && chestReady(u) >= 0 && 'A treasure chest just opened!'].filter(Boolean),
      buttons: stars ? [['Try again', () => startQuiz(u, i), 'ghost'], chestReady(u) >= 0 ? ['Open the chest', () => openChest(u, chestReady(u))] : ['Keep going', () => Stage.close(done ? 'unit/' + UNITS[l.k === 'tour' ? nextStep()?.u ?? u : u].id : `lesson/${UNITS[u].id}/${i}`)]] : [['Learn it again', () => startLearn(u, i), 'ghost'], ['Try again', () => startQuiz(u, i)]] });
    checkPace(u, r.pct);
  });
}
function startBoss(u) {
  const unit = UNITS[u], skip = lessonsLeft(u) > 0 && !bossDone(u), need = skip ? .8 : .6, final = nextUnit(u) < 0, opens = COURSES.find(c => c.needs && c.needs.includes(unit.course));
  Quiz.run(Stage.open(`${unit.n} boss`), Q.bossQuiz(u), r => {
    const won = r.pct >= need, stars = won ? Math.max(1, starsFor(r.pct)) : 0, had = bossDone(u); if (r.right === r.total) Store.bump('perfect');
    if (won) { Store.setStars(unit.id + ':boss', stars); if (!had) Store.addXp(100); noteFinished(); } else Store.save(); const nx = UNITS[nextUnit(u)];
    results(won ? 'Boss beaten!' : 'The boss wins this time', { mood: won ? 'wow' : 'oops', stars, xp: r.xp + (won && !had ? 100 : 0), lines: [`You got ${r.right} of ${r.total} right.`, won ? (had ? 'Your trophy is safe.' : `You won the ${unit.n} trophy!`) : `You need ${need * 100}%. Practice a lesson or two and come back!`, won && !had && nx && `Unit ${posOf(u) + 2}, ${nx.n}, is open!`, won && !had && !nx && `That was the last ${courseById(unit.course).n} boss. ${courseDone(unit.course) ? 'You finished the course! Your certificate is ready.' : 'Beat the ones you skipped to earn your certificate.'}`, won && !had && final && opens && (bossesToGo(opens.id).length ? whyLocked(opens.id) : `You unlocked the ${opens.n} course!`)].filter(Boolean),
      buttons: won ? [['See my trophies', () => Stage.close('trophies'), 'ghost'], nx ? ['Next unit', () => Stage.close('unit/' + nx.id)] : courseDone(unit.course) ? ['Get your certificate', () => Stage.close('certificate/' + unit.course)] : ['Pick your next course', () => Stage.close('home')]] : [['Try again', () => startBoss(u), 'ghost'], ['Back to the unit', () => Stage.close('unit/' + unit.id)]] });
  });
}
/** to: where Done goes */
function startProject(u, to = 'unit/' + UNITS[u].id) {
  const unit = UNITS[u], p = unit.project, id = 'project-' + unit.id, saved = Store.program(id); Store.write('lastUnit', unit.id);
  const stage = Stage.open(p.n, { ask: false }); let runs = 0, t = 0;
  const foot = h('div', { class: 'win', hidden: true, 'aria-live': 'polite' }), tip = h('div', { class: 'tip', hidden: true });
  const keep = () => { clearTimeout(t); t = 0; if (!Store.saveProgram(id, Store.program(id)?.name || p.n, bench.value, unit.course)) toast('You have a lot of programs! Delete one to save this.', '📦'); };
  const bench = stageBench(stage, { code: saved ? saved.code : p.start, goals: p.steps, lang: unit.course, tools: p.tools, saveKey: id, name: () => p.n, onChange() { clearTimeout(t); t = setTimeout(keep, 700); }, onPass() {
    keep(); const k = unit.id + ':P'; if (!foot.hidden) return; const fresh = !has2(k); if (fresh) { Store.setStars(k, 1); Store.addXp(80); checkBadges(); }
    Sound.play('win'); confetti(); foot.hidden = false;
    foot.replaceChildren(byteFace('wow'), h('div', { class: 'fb-text' }, h('b', {}, 'You built a program!', fresh && h('span', { class: 'xp' }, '+80 XP')), h('p', {}, chestReady(u) >= 0 ? 'It’s saved in My Programs. There’s a treasure chest waiting on your path!' : 'It’s saved in My Programs. Make it even better, or face the boss.')), h('button', { class: 'btn', onclick: () => Stage.close(to) }, 'Done')); foot.scrollIntoView({ block: 'nearest' });
  } });
  stage.cleanup(() => { if (t) keep(); });
  const help = Coach.button({ lang: unit.course, start: p.start, sol: p.sol, goals: p.steps, about: p.about }, () => bench);
  stage.body.append(h('div', { class: 'card tell' }, h('div', { class: 'tell-top' }, h('h2', {}, `${p.e} ${p.n}`), Speak.button(`${p.n}.\n${p.about}\nExtra ideas:\n${p.ideas.join('.\n')}.`)), h('p', {}, p.about), h('div', { class: 'row wrap left' }, help.button, h('button', { class: 'btn small ghost', onclick: () => helpSheet(unit.course) }, '📋 Helper'), h('button', { class: 'btn small ghost', onclick() { tip.hidden = !tip.hidden; tip.replaceChildren(h('b', {}, 'An example'), codeView(p.sol, unit.course), h('p', { class: 'hint' }, 'Use it for ideas, then make yours different.')); } }, '👀 See an example'), h('button', { class: 'btn small ghost', onclick: () => shareDialog({ name: Store.program(id)?.name || p.n, code: bench.value, lang: unit.course }) }, '🔗 Share')), help.box, tip, h('p', { class: 'hint' }, h('b', {}, 'Extra ideas: '), p.ideas.join('. ') + '.')), bench.el, foot);
}
function startReview() {
  const list = Q.review(10); if (!list.length) return App.render();
  Quiz.run(Stage.open('Review'), list, r => { Store.bump('reviews'); Store.save(); const more = Q.dueCount(); results('Review done!', { mood: 'wow', xp: r.xp, lines: [`You remembered ${r.right} of ${r.total}.`, more ? `${plural(more, 'more thing')} to review whenever you like.` : 'You’re all caught up!'], buttons: [...(more ? [['Keep reviewing', startReview, 'ghost']] : []), ['Done', () => Stage.close('home')]] }); });
}
function startGame(id, opts = {}) {
  const g = GAMES[id], st = Stage.open(g.name, { ask: false });
  st.body.append(h('div', { class: 'center' }, h('span', { class: 'game-e' }, g.e), h('h1', {}, g.name), h('p', {}, g.how), h('p', {}, Speak.button(g.how)), h('button', { class: 'btn', onclick: play }, 'Start!')));
  function play() {
    const s2 = Stage.open(g.name); let over = false; Sound.play('win');
    g.play({ body: s2.body, status: s2.status, cleanup: s2.cleanup, end({ score, f, text }) {
      if (over) return; over = true; Store.bump('g:' + id); const best = Store.setBest(id, score); let xp = 10 + Math.round(f * 40);
      const bonus = opts.daily && !Store.count(opts.daily); if (bonus) { Store.bump(opts.daily); xp += 50; } Store.addXp(xp);
      results(f >= .7 ? 'Fantastic!' : f >= .35 ? 'Nice playing!' : 'Good warm-up!', { mood: f >= .35 ? 'wow' : 'happy', xp, lines: [text, id === 'robot' ? '' : best && score > 0 ? 'That’s a new best!' : `Your best is ${Store.best(id)}.`, bonus && 'Game of the day done: +50 bonus XP!'].filter(Boolean), buttons: [['Play again', () => startGame(id, opts), 'ghost'], ['Done', () => Stage.close()]] });
    } });
  }
}
/** Everything a program can use, on one page for each language. */
const HELP = {
  apps: [['<link rel="stylesheet" href="style.css">', 'Use a CSS file. Goes in the head'], ['<script src="app.js" defer></script>', 'Use a JavaScript file. Goes in the head'], ['<script type="module" src="js/app.js"></script>', 'Use a JavaScript file that can import others'], ['<a href="about.html">About</a>', 'Go to another page of your app'], ['export function add(a, b) {\n  return a + b;\n}', 'Share something from a file'], ['import { add } from "./math.js";', 'Use something another file shares'], ['const li = document.createElement("li");\nli.textContent = "Milk";\nlist.append(li);', 'Make something new and put it on the page'], ['list.replaceChildren();', 'Empty a list before drawing it again'], ['form.addEventListener("submit", event => {\n  event.preventDefault();\n  console.log(input.value);\n});', 'Read a form when it’s sent'], ['const answer = await fetch("data.json");\nconst data = await answer.json();', 'Load data from a file. Works in a module'], ['localStorage.setItem("todos", JSON.stringify(todos));', 'Save a list in the browser'], ['const todos = JSON.parse(localStorage.getItem("todos")) || [];', 'Get it back, or start with an empty list']],
  js: [['console.log("Hi");', 'Show a message'], ['let x = 5;', 'Make a variable'], ['let name = prompt("Name?");', 'Ask the player'], ['if (x > 3) {\n  console.log("Big");\n} else {\n  console.log("Small");\n}', 'Choose'], ['for (let i = 0; i < 5; i++) {\n  console.log(i);\n}', 'Repeat'], ['function hi(name) {\n  console.log("Hi " + name);\n}\nhi("Bo");', 'Make a function'], ['let list = ["a", "b"];\nlist.push("c");\nconsole.log(list[0]);', 'Use a list'], ['const pen = document.querySelector("canvas").getContext("2d");\npen.fillStyle = "skyblue";\npen.fillRect(0, 0, 400, 300);', 'Draw a box on the canvas. It’s 400 wide and 300 tall'], ['pen.font = "40px sans-serif";\npen.fillText("🚀", 180, 150);', 'Draw words or emoji'], ['pen.beginPath();\npen.arc(200, 150, 40, 0, Math.PI * 2);\npen.fill();', 'Draw a circle'], ['pen.beginPath();\npen.moveTo(0, 0);\npen.lineTo(400, 300);\npen.stroke();', 'Draw a line'], ['let n = Math.floor(Math.random() * 6) + 1;', 'A random number from 1 to 6'], ['function draw() {\n  // runs 30 times a second\n}\nconst timer = setInterval(draw, 33);', 'Animate. Stop it with clearInterval(timer);'], ['document.addEventListener("keydown", event => {\n  if (event.key === "ArrowLeft") { x -= 8; }\n});', 'React to a key'], ['document.querySelector("canvas").addEventListener("click", event => {\n  console.log(event.offsetX, event.offsetY);\n});', 'React to a tap'], ['setTimeout(() => {\n  console.log("Boo!");\n}, 1000);', 'Do something in 1 second']],
  py: [['print("Hi")', 'Show a message'], ['x = 5', 'Make a variable'], ['name = input("Name? ")\nage = int(input("Age? "))', 'Ask the player. Use int( ) for numbers'], ['print(f"Hi {name}!")', 'Drop a variable into text'], ['if x > 3:\n    print("Big")\nelif x == 3:\n    print("Three")\nelse:\n    print("Small")', 'Choose'], ['for i in range(5):\n    print(i)', 'Repeat'], ['def hi(name):\n    print("Hi " + name)\n\nhi("Bo")', 'Make a function'], ['list = ["a", "b"]\nlist.append("c")\nprint(list[0], len(list))', 'Use a list'], ['pet = {"name": "Rex", "age": 3}\nprint(pet["name"])', 'Use a dictionary'], ['import turtle\nturtle.forward(100)\nturtle.left(90)', 'Draw with a turtle'], ['import turtle\nturtle.bgcolor("skyblue")\nturtle.penup()\nturtle.goto(50, 80)\nturtle.dot(40, "gold")', 'Draw a dot somewhere. The middle is 0, 0'], ['import turtle\nturtle.write("Hi!", font=("Arial", 30))', 'Draw words or emoji'], ['import turtle\nturtle.fillcolor("red")\nturtle.begin_fill()\nturtle.circle(40)\nturtle.end_fill()', 'Draw a shape and fill it in'], ['import random\nn = random.randint(1, 6)\nc = random.choice(["red", "blue"])', 'Be random'], ['import turtle\nturtle.tracer(0)\n\ndef go():\n    turtle.clear()\n    turtle.forward(3)\n    turtle.dot(20)\n    turtle.update()\n    turtle.ontimer(go, 33)\n\ngo()\nturtle.done()', 'Animate, about 30 times a second'], ['import turtle\n\ndef left():\n    turtle.setx(turtle.xcor() - 10)\n\nturtle.onkeypress(left, "Left")\nturtle.listen()', 'React to a key'], ['import turtle\n\ndef tap(x, y):\n    turtle.goto(x, y)\n\nturtle.onscreenclick(tap)', 'React to a tap'], ['word = "rocket"\nprint(word[:3], word[-2:], word[::-1])', 'Cut pieces out of text'], ['words = "red green blue".split()\nprint("-".join(words))', 'Cut text up and join it again'], ['big = [n * 2 for n in [3, 8, 12] if n > 5]', 'Build a list in one line'], ['ranked = sorted(["kiwi", "fig"], key=len, reverse=True)', 'Sort by a rule'], ['try:\n    n = int(input("Number? "))\nexcept ValueError:\n    print("Not a number")', 'Catch an error'], ['class Dog:\n    def __init__(self, name):\n        self.name = name\n\n    def bark(self):\n        print(self.name + ": Woof!")\n\nDog("Rex").bark()', 'Make a class with a method']],
  html: [['<h1>Big title</h1>\n<h2>Smaller title</h2>\n<p>Some text.</p>', 'Headings and text'], ['<strong>important</strong>\n<em>slanted</em>\n<br>', 'Bold, slanted, new line'], ['<img src="cat.png" alt="A cat">', 'A picture. You can use cat, dog, pizza, rocket, robot, dragon, beach or cake'], ['<a href="https://example.com">Go!</a>', 'A link'], ['<ul>\n  <li>One</li>\n  <li>Two</li>\n</ul>', 'A list. Use ol to number it'], ['<div class="card">\n  <p>Hi</p>\n</div>', 'A box to put things in, with a class'], ['<button id="go">Press me</button>\n<input id="name">', 'A button, and a place to type']],
  css: [['p {\n  color: navy;\n  background: gold;\n}', 'Colors, for every p'], ['.card {\n  font-size: 20px;\n  text-align: center;\n}', 'Everything with class="card"'], ['.card {\n  padding: 20px;\n  margin: 10px;\n  border: 3px solid teal;\n  border-radius: 15px;\n}', 'Space inside, space outside, a border and round corners'], ['.row {\n  display: flex;\n  gap: 10px;\n  justify-content: center;\n}', 'Put things side by side'], ['button:hover {\n  transform: scale(1.1);\n}', 'When the mouse is on it'], ['@keyframes spin {\n  to { transform: rotate(360deg); }\n}\n.star {\n  animation: spin 2s infinite;\n}', 'Animate']],
  web: [['const b = document.querySelector("#go");\nb.addEventListener("click", () => {\n  document.querySelector("h1").textContent = "Hi!";\n});', 'JavaScript: when the button is pressed, change the heading'], ['const box = document.querySelector(".card");\nbox.style.background = "gold";\nbox.classList.toggle("big");', 'JavaScript: change how something looks'], ['const n = document.querySelector("#name").value;', 'JavaScript: read what someone typed']],
};
const BLOCK_HELP = { say: 'Shows a message', ask: 'Asks, and gives you the answer', asknum: 'Asks for a number', beep: 'Plays a note. Bigger is higher', clear: 'Fills the stage with a color', circle: 'Draws a circle. The stage is 400 wide and 300 tall', box: 'Draws a box from its top left corner', stamp: 'Draws an emoji or words', wait: 'Takes a break', repeat: 'Does what’s inside again and again', count: 'Repeats, and the variable goes up by 1 each time', until: 'Repeats until it’s true', forever: 'Repeats 30 times a second, for animation', stop: 'Ends the program', if: 'Only does it when it’s true', ifelse: 'Does one thing or the other', '=': 'Are they the same?', key: 'Is the player holding this key?', set: 'Puts a value in a variable', change: 'Adds to a variable. Use −1 to take away', random: 'A surprise number', join: 'Sticks text together' };
function helpSheet(lang = 'js') {
  const body = lang === 'blocks' ? Object.entries(BLOCK_HELP).map(([k, t]) => h('div', {}, h('b', {}, t), Blocks.view([[k, ...Blocks.SPEC[k].d]], false))) : (lang === 'web' ? ['html', 'css', 'web'] : lang === 'apps' ? ['apps', 'web', 'html', 'css'] : [lang]).flatMap(l => HELP[l].map(([c, t]) => h('div', {}, h('b', {}, t), codeView(c, l === 'web' ? 'js' : l === 'apps' ? 'web' : l))));
  return dialog('Helper', h('div', { class: 'helper' }, body), [{ label: 'Got it', value: true }]);
}
