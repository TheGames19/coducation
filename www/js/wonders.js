// Wonder Cards, the daily fact and the "How it works" guide.
const wonderKey = w => 'w:' + hash(w.q);
const wondersFound = () => WONDERS.filter(w => Store.count(wonderKey(w))).length;

function howItWorks() {
  const rows = [['🎯', 'Start at your level', 'Beginners start with blocks. A short quiz finds the right unit for you, and you can change it on the You page.'], ['🗣️', 'Pick a language', 'Blocks, JavaScript, HTML + CSS and Python are separate courses. Do one at a time, or mix them. Web Apps puts HTML, CSS and JavaScript together.'], ['📖', 'Learn', 'Read a short card, run the code and change it. You can’t break anything!'], ['⌨️', 'Code', 'Solve two challenges with blocks or real code. Stuck? There’s always a hint.'], ['⭐', 'Quiz', 'If you miss one, it comes back until you get it. Half right the first time earns a star.'], ['🛠️', 'Build a project', 'Each unit ends with a program you make yourself, like a story, a battle or a game.'], ['👑', 'Beat the boss', 'Win a trophy and open the next unit. Know a unit already? Take its boss early to skip ahead.'], ['💡', 'Make anything', 'The Build page is yours. Start from nothing and save your own programs.']];
  return dialog('How it works', h('ol', { class: 'how' }, rows.map(([e, a, b]) => h('li', {}, h('span', { class: 'e' }, e), h('span', {}, h('b', {}, a), h('small', {}, b))))), [{ label: 'Got it!', value: true }]);
}
/** One fact a day, the same for everyone. */
function dailyFact() {
  const w = WONDERS[(Store.today() * 7) % WONDERS.length];
  return h('section', { class: 'card daily' }, h('span', { class: 'e' }, w.e), h('div', {}, h('small', {}, 'Did you know?'), h('b', {}, `${w.q} ${w.o[0]}!`), h('span', {}, w.x)));
}

function wondersPage() {
  const n = wondersFound();
  return h('div', {}, h('h1', {}, 'Wonder Cards'), h('p', {}, 'True stories about computers and the people behind them. Take a guess and keep the card!'),
    h('section', { class: 'card hello' }, bitsy('wow'), h('div', {}, h('h2', {}, `${n} of ${WONDERS.length} collected`), h('div', { class: 'bar' }, h('i', { style: `width:${n / WONDERS.length * 100}%` })), h('div', { class: 'row wrap', style: 'justify-content:flex-start' }, h('button', { class: 'btn', onclick: startWonders }, n < WONDERS.length ? 'Open 5 cards' : 'Play them again')))),
    Object.entries(window.WONDER_TOPICS).map(([t, [e, name]]) => h('section', {}, h('h2', {}, `${e} ${name}`), h('div', { class: 'album-grid' }, WONDERS.filter(w => w.t === t).map(w => { const got = Store.count(wonderKey(w)); return h('button', { class: 'w-card', disabled: !got, 'aria-label': got ? w.q : 'Not collected yet', onclick: () => dialog(null, wonderFace(w)) }, got ? w.e : '?'); })))));
}
const wonderFace = w => h('div', { style: 'text-align:center' }, h('span', { class: 'place-e' }, w.e), h('h2', {}, w.q), h('p', { class: 'fact' }, h('b', {}, w.o[0] + '. '), w.x));

function startWonders() {
  const fresh = shuffle(WONDERS.filter(w => !Store.count(wonderKey(w)))), list = [...fresh, ...shuffle(WONDERS.filter(w => !fresh.includes(w)))].slice(0, 5);
  const stage = Stage.open('Wonder Cards', { ask: false }); let n = 0, right = 0, xp = 0;
  function draw() {
    const w = list[n]; stage.status(`${n + 1} of ${list.length}`);
    const picks = shuffle(w.o), card = h('div', { class: 'wonder' }), els = picks.map(o => h('button', { class: 'opt', onclick() {
      els.forEach((b, i) => { b.disabled = true; if (picks[i] === w.o[0]) b.classList.add('good'); }); const good = o === w.o[0]; if (good) right++; else this.classList.add('bad');
      const isNew = !Store.count(wonderKey(w)), gain = (isNew ? 5 : 0) + (good ? 5 : 0); if (isNew) Store.bump(wonderKey(w)); if (gain) { xp += gain; Store.addXp(gain); } Sound.play(good ? 'right' : 'pop');
      const go = h('button', { class: 'btn', onclick: () => { if (++n < list.length) draw(); else end(); } }, n < list.length - 1 ? 'Next card' : 'Finish');
      card.append(h('p', { class: 'story', 'aria-live': 'polite' }, h('b', {}, good ? 'You guessed it! ' : 'Surprise! '), w.x), h('p', { class: 'xp' }, isNew ? `New card! +${gain} XP` : gain ? `+${gain} XP` : ''), go); go.focus({ preventScroll: true }); go.scrollIntoView({ block: 'nearest' });
    } }, o));
    card.append(h('span', { class: 'e' }, w.e), h('h2', { class: 'q' }, w.q), h('div', { class: 'opts' }, els)); stage.body.replaceChildren(card); stage.body.scrollTop = 0; Sound.play('tap');
  }
  function end() { results('Cards collected!', { mood: 'wow', xp, lines: [`You guessed ${right} of ${list.length}.`, `You have ${wondersFound()} of ${WONDERS.length} cards.`], buttons: [['See my cards', () => Stage.close('wonders'), 'ghost'], ['Open 5 more', startWonders]] }); }
  draw();
}
