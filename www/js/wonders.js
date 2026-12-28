// Wonder Cards: treasure chests, card packs, the album and the card quiz. Also the daily fact and "How it works".
// Counters only ever go up, so two devices can be combined: packs left = chests opened + 'packs' (gifts) - 'opened'.
const wonderKey = w => 'w:' + hash(w.q);
const owned = w => Store.count(wonderKey(w)) > 0;
const wondersFound = () => WONDERS.filter(owned).length;

function howItWorks() {
  const rows = [['🎯', 'Start at your level', 'Beginners start with blocks. A short quiz finds the right unit for you, and you can change it on the You page.'], ['🗣️', 'Pick a language', 'Blocks, JavaScript, HTML + CSS and Python are separate courses. Do one at a time, or mix them. Web Apps puts HTML, CSS and JavaScript together.'], ['📖', 'Learn', 'Find out how something works, run the code and change it. You can’t break anything! Tap 🔊 to have it read to you.'], ['⌨️', 'Code', 'Solve two challenges with blocks or real code. Stuck? Press Help me. It looks at your code and gives you the next hint.'], ['⭐', 'Quiz', 'If you miss one, you see the answer and why. Then one like it comes back at the end, until you get it. Half right the first time earns a star.'], ['🛠️', 'Build a project', 'Each unit ends with a program you make yourself, like a story, a battle or a game.'], ['🎁', 'Open treasure chests', 'Every unit has two on its path. Each one has a pack of Wonder Cards to collect.'], ['👑', 'Beat the boss', 'Win a trophy and open the next unit. Know a unit already? Take its boss early to skip ahead.'], ['🧩', 'Daily challenge', 'A new puzzle every day. Solve it to win a pack of Wonder Cards.'], ['💡', 'Make anything', 'The Build page is yours. Start from nothing, save your own programs and share them with a link.']];
  return dialog('How it works', h('div', {}, Speak.button(rows.map(([, a, b]) => `${a}. ${b}`).join('\n')), h('ol', { class: 'how' }, rows.map(([e, a, b]) => h('li', {}, h('span', { class: 'e' }, e), h('span', {}, h('b', {}, a), h('small', {}, b)))))), [{ label: 'Got it!', value: true }]);
}
/** One fact a day, the same for everyone. */
function dailyFact() {
  const w = WONDERS[(Store.today() * 7) % WONDERS.length];
  return h('section', { class: 'card daily' }, h('span', { class: 'e' }, w.e), h('div', {}, h('small', {}, 'Did you know?'), h('b', {}, `${w.q} ${w.o[0]}!`), h('span', {}, w.x)), Speak.button(`Did you know?\n${wonderText(w)}`));
}
const wonderText = w => `${w.q}\n${w.o[0]}!\n${w.x}`;

const CHESTS = 2, PACK = 3;
const chestKey = (u, i) => `${UNITS[u].id}:T${i}`;
/** A unit's first chest opens halfway through its lessons, the second after its project. Beating the boss opens both. */
function chestOpen(u, i) {
  if (!unitOpen(u)) return false; if (openAll() || bossDone(u)) return true;
  return i ? built(u) : UNITS[u].lessons.slice(0, Math.ceil(UNITS[u].lessons.length / 2)).every((_, k) => lessonDone(u, k));
}
/** The first chest in a unit that can be opened now, or -1. */
const chestReady = u => { for (let i = 0; i < CHESTS; i++) if (chestOpen(u, i) && !has2(chestKey(u, i))) return i; return -1; };
const packsLeft = () => Math.max(0, UNITS.reduce((n, _, u) => n + [...Array(CHESTS).keys()].filter(i => has2(chestKey(u, i))).length, 0) + Store.count('packs') - Store.count('opened'));

const chestPic = open => h('span', { class: 'chest-pic', 'aria-hidden': 'true', html: `<svg viewBox="0 0 100 90">${open ? '<path d="M14 34 L22 8 Q50 -2 78 8 L86 34 Z" fill="#8a5a22" stroke="#5a3710" stroke-width="4" stroke-linejoin="round"/><path d="M12 34h76v12H12z" fill="#3b2408"/>' : '<path d="M12 44V30Q12 10 34 10h32q22 0 22 20v14z" fill="#c98836" stroke="#5a3710" stroke-width="4" stroke-linejoin="round"/><path d="M28 11v33M72 11v33" stroke="#ffd257" stroke-width="7"/>'}
  <path d="M12 44h76v32q0 6-6 6H18q-6 0-6-6z" fill="#b06f24" stroke="#5a3710" stroke-width="4" stroke-linejoin="round"/><path d="M28 45v36M72 45v36" stroke="#ffd257" stroke-width="7"/><rect x="41" y="36" width="18" height="22" rx="5" fill="#ffd257" stroke="#5a3710" stroke-width="3"/><circle cx="50" cy="45" r="3" fill="#5a3710"/><path d="M50 46v6" stroke="#5a3710" stroke-width="3" stroke-linecap="round"/></svg>` });

function openChest(u, i) {
  const stage = Stage.open('Treasure chest', { ask: false }); let done = false;
  const say = h('h1', {}, 'You found a treasure chest!'), foot = h('div', { class: 'row wrap', 'aria-live': 'polite' }, h('p', { class: 'hint' }, 'Tap it to open it.'));
  const chest = h('button', { class: 'chest-big', 'aria-label': 'Open the chest', onclick() {
    if (done) return; done = true; if (!has2(chestKey(u, i))) Store.setStars(chestKey(u, i), 1);
    chest.classList.add('open'); chest.disabled = true; chest.replaceChildren(chestPic(true), packPic()); say.textContent = 'A pack of Wonder Cards!'; Sound.play('win'); confetti();
    const go = h('button', { class: 'btn', onclick: openPack }, 'Open the pack'); foot.replaceChildren(h('button', { class: 'btn ghost', onclick: () => Stage.close('unit/' + UNITS[u].id) }, 'Save it for later'), go); go.focus({ preventScroll: true });
  } }, chestPic(false));
  stage.body.append(h('div', { class: 'center result' }, say, chest, foot));
}

const packPic = () => h('span', { class: 'pack', 'aria-hidden': 'true' }, h('i', {}, 'Wonder Cards'), h('b', {}, '✨'), h('small', {}, `${PACK} cards`));
/** Picks a pack's cards. New ones come first, so there are no doubles until the album is full. The last card is always rare or better. */
function drawPack() {
  const picks = [], roll = odds => { let x = Math.random() * odds.reduce((a, b) => a + b, 0); return odds.findIndex(o => (x -= o) < 0) + 1; };
  for (let n = 0; n < PACK; n++) {
    const want = roll(n < PACK - 1 ? [62, 26, 10, 2] : [0, 62, 29, 9]), left = WONDERS.filter(w => !owned(w) && !picks.includes(w)), from = left.length ? left : WONDERS.filter(w => !picks.includes(w));
    const near = Math.min(...from.map(w => Math.abs(w.r - want))); picks.push(one(from.filter(w => Math.abs(w.r - want) === near)));
  }
  return picks.sort((a, b) => a.r - b.r); // the best one last
}
const CARD_XP = [0, 5, 10, 15, 25];
function openPack() {
  if (!packsLeft()) return toast('No packs right now. Find treasure chests on the Learn path!', '🎁');
  const stage = Stage.open('Card pack', { ask: false }); let n = 0, xp = 0;
  const pack = h('button', { class: 'pack-big', 'aria-label': 'Open the pack', onclick() {
    pack.disabled = true; pack.classList.add('rip'); Sound.play('pop');
    // Everything is saved before the first card shows, so leaving early loses nothing.
    const cards = drawPack().map(w => ({ w, isNew: !owned(w) })); Store.bump('opened'); cards.forEach(c => { c.xp = c.isNew ? CARD_XP[c.w.r] : 3; xp += c.xp; if (c.isNew) Store.bump(wonderKey(c.w)); }); Store.addXp(xp);
    setTimeout(() => { if (stage.body.contains(pack)) show(cards); }, reducedMotion() ? 0 : 550);
  } }, packPic());
  stage.body.append(h('div', { class: 'center result' }, h('h1', {}, 'What’s inside?'), pack, h('p', { class: 'hint' }, 'Tap the pack to open it.')));
  function show(cards) {
    const { w, isNew, xp: gain } = cards[n], rare = RARITIES[w.r]; stage.status(`Card ${n + 1} of ${cards.length}`);
    const foot = h('div', { class: 'row wrap', 'aria-live': 'polite' }, h('p', { class: 'hint' }, 'Tap the card to turn it over.'));
    const back = h('button', { class: `wcard back r-${rare.id}`, 'aria-label': `Turn over a ${rare.n.toLowerCase()} card`, onclick() {
      Sound.play(w.r > 2 ? 'win' : 'right'); if (w.r === 4) confetti(); const face = wonderFace(w); face.classList.add('turn'); back.replaceWith(face); Speak.auto(wonderText(w));
      const last = n === cards.length - 1, go = h('button', { class: 'btn', onclick: () => { if (last) end(cards); else { n++; show(cards); } } }, last ? 'Finish' : 'Next card');
      foot.replaceChildren(h('span', { class: 'xp' }, isNew ? `New card! +${gain} XP` : `You have this one. +${gain} XP`), go); go.focus({ preventScroll: true }); go.scrollIntoView({ block: 'nearest' });
    } }, h('b', {}, '?'), h('span', { class: 'rarity' }, rare.n));
    Speak.stop(); stage.body.replaceChildren(h('div', { class: 'center result' }, back, foot)); stage.body.scrollTop = 0;
  }
  function end(cards) {
    results('Pack opened!', { mood: 'wow', xp, lines: [cards.map(c => c.w.n).join(', ') + '.', `You have ${wondersFound()} of ${WONDERS.length} cards.`, wondersFound() >= 3 && 'Can you remember the facts? Try the card quiz!'].filter(Boolean), buttons: [['See my cards', () => Stage.close('wonders'), 'ghost'], packsLeft() ? [`Open another (${packsLeft()} left)`, openPack] : ['Done', () => Stage.close()]] });
  }
}

const quizKey = w => 'w|' + hash(w.q), remembered = w => Store.box(quizKey(w)) > 0;
/** Up to 10 questions about cards they own. The ones they know least come first. */
function cardQuiz() {
  const mine = shuffle(WONDERS.filter(owned)).sort((a, b) => Store.box(quizKey(a)) - Store.box(quizKey(b))).slice(0, 10); if (mine.length < 3) return toast('Collect 3 cards first!', '🃏');
  Quiz.run(Stage.open('Card quiz'), shuffle(mine).map(w => ({ type: 'choice', q: w.q, x: w.x, key: quizKey(w), lang: 'blocks', must: true, options: shuffle(w.o.map((label, i) => ({ label, right: !i }))),
    twin: { type: 'choice', q: `Which card is this fact about? “${w.x}”`, x: `${w.q} ${w.o[0]}.`, lang: 'blocks', options: shuffle([w, ...sample(WONDERS.filter(x => x !== w), 3)].map(x => ({ label: x.n, right: x === w }))) } })), r => {
    if (r.total === 10 && r.right === 10) Store.bump('cards10'); Store.save();
    results(r.right === r.total ? 'Perfect memory!' : r.pct >= .5 ? 'Nice remembering!' : 'Keep reading your cards!', { mood: r.pct >= .5 ? 'wow' : 'happy', xp: r.xp, lines: [`You remembered ${r.right} of ${r.total}.`, 'Cards you missed come back sooner next time.'], buttons: [['See my cards', () => Stage.close('wonders'), 'ghost'], ['Play again', cardQuiz]] });
  });
}

function wondersPage() {
  const n = wondersFound(), packs = packsLeft(), know = WONDERS.filter(w => owned(w) && remembered(w)).length;
  return h('div', {}, h('h1', {}, 'Wonder Cards'), h('p', {}, 'True stories about computers and the people behind them. Find them in treasure chests on the Learn path, or solve the daily challenge.'),
    h('section', { class: 'card hello' }, packs ? packPic() : chestPic(false), h('div', {}, h('h2', {}, packs ? `${plural(packs, 'pack')} to open!` : 'No packs right now'), h('p', {}, packs ? `Each pack has ${PACK} cards. One is always rare or better.` : 'Each unit has two treasure chests. The daily challenge has a pack too.'), h('button', { class: 'btn', onclick: packs ? openPack : () => App.go('learn') }, packs ? 'Open a pack' : 'Find a chest'))),
    h('section', { class: 'card hello' }, h('span', { class: 'big-num' }, '🧠'), h('div', {}, h('h2', {}, 'Card quiz'), h('p', {}, n < 3 ? 'Collect 3 cards, then see if you remember the facts.' : `You remembered ${know} of your ${plural(n, 'card')} so far.`), n >= 3 && h('button', { class: 'btn small', onclick: cardQuiz }, 'Quiz my cards'))),
    h('h2', {}, `${n} of ${WONDERS.length} collected`), h('div', { class: 'bar' }, h('i', { style: `width:${n / WONDERS.length * 100}%` })),
    h('p', { class: 'rarities' }, RARITIES.slice(1).map((r, i) => { const all = WONDERS.filter(w => w.r === i + 1); return h('span', { class: 'rarity r-' + r.id }, `${r.n} ${all.filter(owned).length}/${all.length}`); })),
    Object.entries(window.WONDER_TOPICS).map(([t, [e, name]]) => { const all = WONDERS.filter(w => w.t === t); return h('section', {}, h('h2', {}, `${e} ${name}`, h('small', { class: 'hint' }, ` ${all.filter(owned).length} of ${all.length}`)), h('div', { class: 'album-grid' }, all.map(w => { const got = owned(w), r = RARITIES[w.r]; return h('button', { class: 'w-card r-' + r.id, disabled: !got, 'aria-label': got ? `${w.n}, ${r.n}` : `Not found yet, ${r.n}`, onclick: () => dialog(null, wonderFace(w)) }, h('span', { class: 'e' }, got ? w.e : '?'), got && h('b', {}, w.n), got && remembered(w) && h('i', { title: 'You remembered this one' }, '🧠')); }))); }));
}
const wonderFace = w => h('div', { class: `wcard r-${RARITIES[w.r].id}` }, h('span', { class: 'rarity' }, RARITIES[w.r].n), h('span', { class: 'art' }, w.e), h('b', { class: 'name' }, w.n), h('p', {}, w.q), h('p', { class: 'ans' }, w.o[0]), h('p', { class: 'story' }, w.x), Speak.button(() => wonderText(w)));
