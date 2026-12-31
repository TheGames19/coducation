// The adventure: one map to walk around, instead of a list of lessons. It uses the same lessons, quizzes and saved
// progress as the Learn page, so nothing is ever done twice. For now it has one unit, First Blocks.
//
// The map is one long road with 7 places. In the first 5 you meet someone who teaches the lesson (Learn), fix things with
// code (Code) and battle a glitch (Quiz), and then the gate opens. Next come the theater (the project) and the boss.
// What you see always comes from saved progress. Only the spot you stand on and the test settings are saved here.
const World = (() => {
  const U = UNITS.findIndex(u => u.id === 'bk-first'), unit = UNITS[U], N = unit.lessons.length, W = 15, H = 13, WIDE = W * (N + 2); // each place is W by H tiles
  const ROADS = [6, 4, 8, 5, 7, 5, 6]; // the row where the road comes into each place
  const th = VALLEY;
  const the = n => n.replace(/^The /, 'the '), fill = t => t.replace(/\{me\}/g, Store.me().name);

  // ── What's done ──
  const key = (i, x) => lessonKey(U, i) + x, learned = i => has2(key(i, ':L')) || coded(U, i), fixed = (i, n) => coded(U, i) || has2(key(i, ':t' + n)), won = i => lessonStars(U, i) > 0 && coded(U, i);
  const saved = i => (i < N ? won(i) : i === N ? built(U) : bossDone(U)) || (i < N && bossDone(U)); // this place has its color back
  const gateOpen = i => saved(i) || openAll();

  // ── The map ── thing: { id, kind, x, y (its foot), zone, i: lesson, n: task }. You stand below it to use it.
  const THINGS = [], add = (zone, kind, x, y, more) => THINGS.push({ id: `${kind}${zone}${more && more.n !== undefined ? more.n : ''}`, kind, zone, x: zone * W + x, y, ...more });
  const SPOTS = [[['mill', 5, 3], ['sign', 8, 8], ['hopper', 11, 7]], [['talker', 7, 3], ['rocket', 10, 6]], [['board', 6, 5], ['board', 10, 9]], [['foreman', 4, 5], ['door', 11, 4]], [['talker', 6, 4], ['talker', 10, 8]]];
  const PEOPLE = [[2, 4], [3, 6], [3, 6], [2, 8], [3, 5]];
  for (let i = 0; i < N; i++) { add(i, 'person', ...PEOPLE[i], { i }); SPOTS[i].forEach(([k, x, y], n) => add(i, k, x, y, { i, n, spot: true })); add(i, 'foe', W - 2, ROADS[i + 1], { i }); }
  add(2, 'chest', 12, 6, { c: 0 }); add(N, 'stage', 6, 4, {}); add(N, 'chest', 11, 4, { c: 1 }); add(N + 1, 'boss', 9, 5, {});
  const byId = id => THINGS.find(t => t.id === id), wide = t => ({ mill: 1, board: 1, stage: 2, boss: 1 }[t.kind] || 0);
  const front = t => (t.kind === 'foe' ? [t.x - 1, t.y] : [t.x, t.y + 1]);
  const road = new Set(), solid = new Map(), at = (x, y) => y * WIDE + x, RIVER = [6, 7, 8, 9].map(x => 3 * W + x), BRIDGE = 6;
  (() => { // roads: from the way in, past everything, to the way out
    const full = new Set(THINGS.flatMap(t => [...Array(wide(t) * 2 + 1).keys()].map(d => at(t.x + d - wide(t), t.y))));
    const walk = (x, y, x2, y2) => { // the shortest way around things. Straight on is tried first, so it doesn't zigzag
      const from = new Map([[at(x, y), -1]]), q = [[x, y, 1, 0]];
      for (let i = 0; i < q.length; i++) { const [a, b, da, db] = q[i]; if (a === x2 && b === y2) { let k = at(a, b); while (k !== -1) { road.add(k); k = from.get(k); } return; } for (const [dx, dy] of [[da, db], [1, 0], [0, 1], [0, -1], [-1, 0]]) { const nx = a + dx, ny = b + dy, k = at(nx, ny); if (nx < 0 || ny < 1 || nx >= WIDE || ny > H - 2 || from.has(k) || full.has(k) || (RIVER.includes(nx) && ny !== BRIDGE) || (nx % W === W - 1 && ny !== ROADS[Math.floor(nx / W) + 1])) continue; from.set(k, at(a, b)); q.push([nx, ny, dx, dy]); } }
    };
    for (let z = 0; z < N + 2; z++) {
      let [x, y] = [z * W, ROADS[z]]; const stops = THINGS.filter(t => t.zone === z && t.kind !== 'foe').sort((a, b) => a.x - b.x).map(front);
      if (z === 3) stops.splice(2, 0, [RIVER[0] - 1, BRIDGE], [RIVER[3] + 1, BRIDGE]);
      if (z <= N) stops.push([z * W + W - 3, ROADS[z + 1]]); for (const [a, b] of stops) { walk(x, y, a, b); [x, y] = [a, b]; } if (z <= N) for (const d of [2, 1]) road.add(at(z * W + W - d, ROADS[z + 1]));
    }
    for (const t of THINGS) for (let d = -wide(t); d <= wide(t); d++) solid.set(at(t.x + d, t.y), t);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, near = (x, y) => THINGS.some(t => Math.abs(t.x - x) <= wide(t) + 1 && y <= t.y + 1 && y >= t.y - (t.kind === 'stage' || t.kind === 'boss' ? 3 : 2));
    for (let x = 0; x < WIDE; x++) for (let y = 0; y < H; y++) {
      const k = at(x, y), edge = x % W === W - 1, river = RIVER.includes(x); if (solid.has(k)) continue;
      if (edge && y !== ROADS[Math.floor(x / W) + 1]) solid.set(k, 'wall'); else if (river && y !== BRIDGE) solid.set(k, 'water'); else if (road.has(k)) continue;
      else if (!river && (y === 0 || y === H - 1 || x === 0 || (!near(x, y) && rnd() < .17))) solid.set(k, 'tree');
    }
    for (const z of [0, 2, 4]) { const x = z * W + (z === 2 ? 4 : 2), y = 11 - (z === 4 ? 1 : 0); for (const d of [-1, 0, 1]) if (!road.has(at(x + d, y)) && !solid.get(at(x + d, y))?.kind) solid.set(at(x + d, y), d ? 'home' : 'house'); for (const d of [-1, 0, 1]) if (solid.get(at(x + d, y - 1)) === 'tree') solid.delete(at(x + d, y - 1)); }
  })();
  const planks = () => fixed(3, 0) || openAll();
  function free(x, y) {
    if (x < 0 || y < 0 || x >= WIDE || y >= H) return false; const s = solid.get(at(x, y)), z = Math.floor(x / W);
    if (RIVER.includes(x) && y === BRIDGE) return planks(); if (x % W === W - 1 && y === ROADS[z + 1]) return gateOpen(z);
    return !s || (s.kind === 'foe' && saved(s.i));
  }
  /** The shortest way from one tile to another, as a list of tiles, or null. */
  function route(x, y, x2, y2) {
    if (!free(x2, y2)) return null; const from = new Map([[at(x, y), -1]]), q = [[x, y]];
    for (let i = 0; i < q.length; i++) { const [a, b] = q[i]; if (a === x2 && b === y2) { const out = []; let k = at(a, b); while (from.get(k) !== -1) { out.unshift([k % WIDE, Math.floor(k / WIDE)]); k = from.get(k); } return out; } for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = a + dx, ny = b + dy; if (!from.has(at(nx, ny)) && free(nx, ny)) { from.set(at(nx, ny), at(a, b)); q.push([nx, ny]); } } }
    return null;
  }

  // ── What to do next ──
  const T = i => th.people[i], spotOf = t => th.spots[t.i][t.n];
  function goal() {
    const c = chestReady(U); if (c >= 0 && saved(c ? N : 2)) return { t: byId('chest' + (c ? N : 2)), text: 'Open the treasure chest' };
    for (let i = 0; i < N; i++) {
      if (won(i)) continue; if (!learned(i)) return { t: byId('person' + i), text: `Talk to ${T(i).n}` };
      const n = unit.lessons[i].tasks.findIndex((_, k) => !fixed(i, k)); if (n >= 0) { const t = THINGS.find(x => x.spot && x.i === i && x.n === n); return { t, text: `Fix ${the(spotOf(t)[0])}` }; }
      return { t: byId('foe' + i), text: `Battle ${th.foes[i]}` };
    }
    if (!built(U)) return { t: byId('stage' + N), text: `Put on a show at ${the(th.stage[0])}` };
    if (!bossDone(U)) return { t: byId('boss' + (N + 1)), text: `Battle ${the(th.foes[N])}` };
    return null;
  }
  const spotsOpen = t => openAll() || (learned(t.i) && unit.lessons[t.i].tasks.every((_, k) => k >= t.n || fixed(t.i, k)));

  let pending = null; // what to show when you're back on the map: { play: thing } after code worked, { beat: i } after a battle
  const back = p => { pending = p || null; Stage.close('world'); };

  // ── The lesson, taught by someone from this world ──
  function teach(i) {
    const l = unit.lessons[i], who = T(i), stage = Stage.open(`${who.n}: ${l.n}`, { ask: false }), had = has2(key(i, ':L')), lit = l.cards.map(() => had); let n = 0;
    const gems = h('div', { class: 'gems', role: 'img' }), box = h('div', { class: 'learn-code' }), prev = h('button', { class: 'btn ghost', onclick: () => { n--; draw(); } }, 'Back'), next = h('button', { class: 'btn', onclick: () => { if (n >= l.cards.length) finish(); else { n++; draw(); } } }), foot = h('div', { class: 'row stage-foot' }, prev, next);
    stage.body.classList.add('quest'); stage.body.append(gems, box, foot); Store.write('lastUnit', unit.id);
    const face = () => { const c = lit.filter(Boolean).length; gems.setAttribute('aria-label', `${POWERS[i][0]}: ${c} of ${lit.length} charged`); gems.replaceChildren(h('b', {}, `${POWERS[i][1]} ${POWERS[i][0]}`), ...lit.map(on => h('i', { class: on ? 'on' : '' }))); if (n < lit.length) { next.disabled = !lit[n]; next.textContent = lit[n] ? 'Next' : 'Press Run to charge'; } };
    function draw() {
      stage.clean(); prev.disabled = !n; let aloud;
      if (n === lit.length) {
        next.disabled = false; next.textContent = 'I’m ready!'; const first = unit.lessons[i].tasks.findIndex((_, k) => !fixed(i, k)), go = first < 0 ? '' : `Now go and fix **${the(th.spots[i][first][0])}**.`; aloud = `You’ve got ${POWERS[i][0]}!\nRemember:\n${l.recap.join('\n')}\n${go.replace(/\*/g, '')}`;
        box.replaceChildren(h('div', { class: 'card tell in teach' }, h('div', { class: 'tell-top' }, h('h2', { tabindex: '-1' }, `You’ve got ${POWERS[i][0]}! ${POWERS[i][1]}`), Speak.button(aloud)), h('ul', { class: 'ticks' }, l.recap.map(x => h('li', {}, rich(x)))), go && h('p', {}, rich(go))), h('div', { class: 'center power-up' }, h('span', { class: 'big-power', 'aria-hidden': 'true' }, POWERS[i][1]))); if (!had) { Sound.play('win'); confetti(); }
      } else {
        const [title, text, code] = l.cards[n], more = l.more[n], hello = n ? '' : l.about; aloud = [title + '.', hello, text, 'How it works.', more].filter(Boolean).join('\n');
        const bench = stageBench(stage, { code, lang: 'blocks', tools: l.tools }), at = n; bench.el.querySelector('.btn.run').addEventListener('click', () => { if (!lit[at]) { lit[at] = true; Sound.play('right'); } if (n === at) face(); });
        box.replaceChildren(h('div', { class: 'card tell in teach' }, h('div', { class: 'teach-top' }, portrait(who, 72), h('div', {}, h('small', {}, who.n), h('h2', { tabindex: '-1' }, title)), Speak.button(aloud)), hello && h('p', {}, rich(hello)), h('p', {}, rich(text)), h('div', { class: 'tip how-it' }, h('b', {}, 'How it works'), h('p', {}, rich(more)))), bench.el);
      }
      face(); stage.body.scrollTop = 0; box.querySelector('h2').focus({ preventScroll: true }); Speak.auto(aloud);
    }
    function finish() { if (!had) { Store.setStars(key(i, ':L'), 1); Store.addXp(10); toast(`You learned ${POWERS[i][0]}! +10 XP`, POWERS[i][1]); } checkBadges(); back(); }
    draw();
  }

  // ── Fixing something with code ──
  function fix(t) {
    const { i, n } = t, l = unit.lessons[i], task = l.tasks[n], [name, story] = spotOf(t), k = key(i, ':t' + n), stage = Stage.open(name, { ask: false }); Store.write('lastUnit', unit.id);
    stage.body.classList.add('quest'); stage.status(`Fix ${n + 1} of ${l.tasks.length}`);
    challenge(stage, { t: task, lang: 'blocks', tools: task.tools || l.tools, draft: 'draft:' + k, title: name, story, won({ peeked, hinted, code }) {
      const fresh = !has2(k), gain = fresh ? (peeked ? 5 : hinted ? 15 : 20) : 0; if (fresh) { Store.setStars(k, 1); Store.addXp(gain); }
      if (l.tasks.every((_, x) => has2(key(i, ':t' + x))) && !has2(key(i, ':C'))) Store.setStars(key(i, ':C'), 1); Store.write('ran:' + k, code);
      return { xp: gain, text: 'Your code works. Now see what it does out there!', next: ['Watch it work', () => { checkBadges(); back({ play: t }); }] };
    } });
  }

  // ── Battles ──
  function fight(i) {
    const l = unit.lessons[i], name = th.foes[i], stage = Stage.open(`Battle: ${name}`); Store.write('lastUnit', unit.id);
    const done = (stars, xp, line) => {
      if (stars) Store.setStars(lessonKey(U, i), stars); else Store.save();
      results(stars ? `${name} is gone!` : `${name} got away!`, { mood: stars ? 'wow' : 'happy', stars, xp, lines: [line, stars ? (won(i) ? 'The gate is open, and the color is back!' : '') : 'Get half right the first time to win. You know more now, so try again!'].filter(Boolean), buttons: stars ? [['Battle again', () => fight(i), 'ghost'], ['Go on', () => back({ beat: i })]] : [[`Ask ${T(i).n} again`, () => teach(i), 'ghost'], ['Try again', () => fight(i)]] });
    };
    Battle.quiz(stage, th, i, Q.lessonQuiz(U, i), POWERS[i][1], r => { if (r.right === r.total) Store.bump('perfect'); done(starsFor(r.pct), r.xp, `You got ${r.right} of ${r.total} right the first time.`); });
  }
  /** The boss: questions from the whole unit, like the boss on the Learn page. The coding was done on the way here. */
  function boss() {
    const name = th.foes[N], stage = Stage.open(`Boss: ${name}`), had = bossDone(U), must = lessonsLeft(U) > 0 && !had ? .8 : .6; // the same rule as the boss quiz
    Battle.quiz(stage, th, N, Q.bossQuiz(U), '⭐', r => {
      if (r.pct < must) { Store.save(); return results('The boss wins this time', { mood: 'oops', stars: 0, xp: r.xp, lines: [`You got ${r.right} of ${r.total} right.`, `You need ${must * 100}% to beat it. Look around and practice, then come back!`], buttons: [['Try again', boss, 'ghost'], ['Back to the map', () => back()]] }); }
      if (r.right === r.total) Store.bump('perfect'); Store.setStars(unit.id + ':boss', Math.max(1, starsFor(r.pct))); if (!had) Store.addXp(100); noteFinished();
      results(`You beat ${the(name)}!`, { mood: 'wow', stars: Math.max(1, starsFor(r.pct)), xp: r.xp + (had ? 0 : 100), lines: [`You got ${r.right} of ${r.total} right.`, th.end, had ? 'Your trophy is safe.' : `You won the ${unit.n} trophy!`], buttons: [['See my trophies', () => Stage.close('trophies'), 'ghost'], ['Back to the map', () => back({ beat: N })]] });
    });
  }

  // ── The screen ──
  function screen(page) {
    const cv = h('canvas', { class: 'world-map', tabindex: '0', role: 'img', 'aria-label': 'The map. Use the arrow keys to walk, and Enter to use what’s next to you. The button under the tabs takes you to your next job.' }), aim = h('button', { class: 'world-goal', onclick: () => { const g = goal(); if (g) visit(g.t); else App.go('learn'); } }), act = h('button', { class: 'btn world-act', hidden: true, onclick: () => near && use(near) }), said = h('div', { class: 'sr', 'aria-live': 'polite' });
    const knob = h('i'), stick = h('div', { class: 'stick', 'aria-hidden': 'true', onpointerdown(e) { e.preventDefault(); stick.setPointerCapture(e.pointerId); steer(e); }, onpointermove(e) { if (stick.hasPointerCapture(e.pointerId)) steer(e); }, onpointerup: () => loose(), onpointercancel: () => loose(), onlostpointercapture: () => loose(), oncontextmenu: e => e.preventDefault() }, knob), talkBox = h('div', { class: 'chat', hidden: true, role: 'dialog', 'aria-label': 'Talking' });
    const el = h('main', { class: 'world', onpointermove: e => el.classList.toggle('mouse', e.pointerType === 'mouse'), onpointerdown: e => el.classList.toggle('mouse', e.pointerType === 'mouse') }, cv, h('header', { class: 'world-top' }, aim), stick, h('div', { class: 'world-low' }, act), talkBox, said);
    const c = cv.getContext('2d'), buddy = new Image(); buddy.src = 'data:image/svg+xml,' + encodeURIComponent(byteFace('happy').innerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="208" height="208" '));
    const was = Store.read('worldAt:' + Store.me().id), start = was && free(was[0], was[1]) ? was : [1, ROADS[0]];
    let me = { x: start[0], y: start[1], fx: start[0], fy: start[1], p: 1, side: 1 }, pal = { x: me.x - .8, y: me.y }, path = [], then = null, near = null, busy = false, held = null, cam = null, size = 48, vw = 0, vh = 0, raf = 0, last = 0, dead = false, bits = [], bubbles = [], moved = 0, fx = null, covered = false, stale = true;
    const boards = {}; // pictures made by the player's code

    // Their drawings: run the saved program once and keep the picture
    async function paintBoard(t) {
      const id = t.id; let code = t.kind === 'stage' ? Store.program('project-' + unit.id)?.code || unit.project.sol : Store.read('ran:' + key(t.i, ':t' + t.n)) || unit.lessons[t.i].tasks[t.n].sol;
      const r = await perform(code); if (r.pic) boards[id] = r.pic; return r;
    }
    /** Runs a program and collects what it says and draws. Stops after a few seconds if it goes on. */
    function perform(code) {
      return new Promise(ok => { const scr = createScreen(), says = []; let drew = false, beeps = 0, job = null, over = false; const end = () => { if (over) return; over = true; clearTimeout(t); if (job) job.stop(); ok({ says, pic: drew ? scr.el : null }); }, t = setTimeout(end, 4000);
        let src; try { src = Blocks.js(Blocks.read(code)); } catch (_) { return end(); }
        job = Runner.run(src, { say: v => { if (says.length < 12) says.push(['say', v]); }, draw: ops => { drew = true; scr.draw(ops); }, beep: hz => { if (beeps++ < 12) says.push(['beep', hz]); }, ask: (q, reply) => { const a = /food|eat|like/i.test(q) ? 'tacos' : Store.me().name; says.push(['ask', q], ['answer', a]); reply(a); }, error: end, end }, { lang: 'blocks' }); if (over) job.stop(); });
    }

    // ── Talking ──
    /** Shows lines one at a time. buttons: [label, what it does, kind] on the last one. */
    function talk(who, lines, buttons = [['OK', () => {}]]) {
      busy = true; path = []; loose(); stick.hidden = true; let n = 0; act.hidden = true;
      const pic = who ? portrait(who, 92) : byteFace('happy');
      const draw = () => {
        const end = n === lines.length - 1, text = fill(lines[n]); Speak.auto(text);
        const btns = end ? buttons.map(([label, f, kind]) => h('button', { class: 'btn ' + (kind || ''), onclick: () => { shut(); f(); } }, label)) : [h('button', { class: 'btn', onclick: () => { n++; Sound.play('tap'); draw(); } }, 'Next')];
        talkBox.replaceChildren(h('div', { class: 'chat-who' }, pic), h('div', { class: 'chat-in' }, h('div', { class: 'tell-top' }, h('b', {}, who ? who.n : 'Byte'), Speak.button(text)), h('p', { 'aria-live': 'polite' }, rich(text)), h('div', { class: 'row wrap' }, btns)));
        talkBox.hidden = false; btns.at(-1).focus({ preventScroll: true });
      };
      const shut = () => { Speak.stop(); talkBox.hidden = true; busy = false; look(); cv.focus({ preventScroll: true }); }; draw();
    }
    const bubble = (t, text, ms = 1500, up = 0) => { bubbles = bubbles.filter(b => b.t !== t); bubbles.push({ t, text: String(text).slice(0, 60), end: performance.now() + ms, up }); said.textContent = text; };

    // ── Using things ──
    function use(t) {
      if (busy || dead) return; if (!Store.place('blocks')) { const c = Store.read('course'); Store.setPlace('blocks', 1); if (c) Store.course = c; } // doing something here starts the Blocks course
      const who = t.i !== undefined && T(t.i), nah = [['OK', () => {}, 'ghost']], first = !openAll() && t.i > 0 && !won(t.i - 1) && !bossDone(U) ? t.i - 1 : -1;
      if (first >= 0) return talk(null, [`Let’s finish the last place first. ${goal()?.text || ''}!`]);
      if (t.kind === 'person') {
        const g = goal(), l = unit.lessons[t.i]; if (!learned(t.i)) return talk(who, [who.hi, `Here’s **${POWERS[t.i][0]}**. Run each of my programs to charge it up!`], [['Not now', () => {}, 'ghost'], ['Teach me!', () => teach(t.i)]]);
        return talk(who, [won(t.i) ? `Thank you, {me}! This place is safe again.` : coded(U, t.i) ? who.ready : `You’ve got ${POWERS[t.i][0]}. ${g ? g.text + '!' : ''}`], [['Teach me again', () => teach(t.i), 'ghost'], ...(g && g.t !== t && !won(t.i) ? [['Go there', () => visit(g.t)]] : [['Bye!', () => {}]])]);
      }
      if (t.spot) {
        if (!spotsOpen(t)) { const g = goal(); return talk(null, [learned(t.i) ? 'Let’s fix the other one first.' : `This is glitched! ${who.n} can show us what to do.`], g ? [...nah, ['Go there', () => visit(g.t)]] : nah); }
        if (fixed(t.i, t.n)) return talk(null, ['You fixed this one! Want to see it again, or change your code?'], [['Bye!', () => {}, 'ghost'], ['Change my code', () => fix(t), 'ghost'], ['Watch it', () => show(t)]]);
        return talk(null, [spotOf(t)[1]], [['Not now', () => {}, 'ghost'], ['Fix it with code', () => fix(t)]]);
      }
      if (t.kind === 'foe') {
        const foe = { n: th.foes[t.i] }; if (saved(t.i)) return;
        if (!coded(U, t.i) && !openAll()) return talk(null, [`That’s **${foe.n}**, a glitch! It’s still too strong. ${goal()?.text}, and it gets weaker.`]);
        return talk(null, [`**${foe.n}** is blocking the gate! Every right answer is a hit. If you miss, you’ll see why, and get another go.`], [['Not yet', () => {}, 'ghost'], ['Battle!', () => fight(t.i)]]);
      }
      if (t.kind === 'chest') { if (has2(chestKey(U, t.c))) return talk(null, ['This chest is empty. You already got your cards!']); if (!chestOpen(U, t.c)) return talk(null, [t.c ? 'It’s locked. Put on a show first!' : 'It’s locked. It opens when this place is safe.']); return openChest(U, t.c, 'world'); }
      if (t.kind === 'stage') { if (!buildOpen(U)) return talk(null, ['The road here isn’t safe yet.']); return talk(null, built(U) ? ['Your show is on! Want to watch it, or change it?'] : [th.stage[1], 'Use everything you’ve learned: paint, stamps, words and repeats.'], built(U) ? [['Bye!', () => {}, 'ghost'], ['Change my show', () => startProject(U, 'world'), 'ghost'], ['Watch it', () => show(t)]] : [['Not now', () => {}, 'ghost'], ['Make my show', () => startProject(U, 'world')]]); }
      if (t.kind === 'boss') return talk(null, bossDone(U) ? [`${th.foes[N]} is gone! Want to battle an echo of it?`] : [`There it is: **${th.foes[N]}**! It broke everything here.`, 'It asks about everything you learned on the way. You’re ready!'], [['Not yet', () => {}, 'ghost'], ['Battle!', boss]]);
    }

    // ── Your code, out in the world ──
    async function show(t) {
      busy = true; path = []; loose(); act.hidden = true; fx = { t, k: 0, on: false }; const board = t.kind === 'board' || t.kind === 'stage', r = await (board ? paintBoard(t) : perform(Store.read('ran:' + key(t.i, ':t' + t.n)) || unit.lessons[t.i].tasks[t.n].sol)); if (dead) return;
      if (board) { fx.on = true; spark(t, 26); Sound.play('win'); }
      for (const [k, text] of r.says) { if (dead) return; if (k === 'beep') { Sound.beep(text); await wait(280); continue; } if (k === 'answer') bubble('me', text); else bubble(t, text, 1500, 1); fx.k++; fx.at = performance.now(); if (k === 'say') Sound.play(t.kind === 'door' && /knock/i.test(text) ? 'tap' : 'pop'); await wait(reducedMotion() ? 500 : 800); }
      if (dead) return; if (!board) { fx.on = true; fx.at = performance.now(); spark(t, 18); Sound.play('win'); await wait(700); } if (dead) return; fx = null; busy = false; look();
      const g = goal(); if (g && g.t.kind === 'foe' && g.t.i === t.i) talk(T(t.i), [T(t.i).ready], [['Later', () => {}, 'ghost'], ['To the gate!', () => visit(g.t)]]);
    }
    const spark = (t, n) => { if (!reducedMotion()) for (let i = 0; i < n; i++) bits.push({ x: t.x + .5, y: t.y - .3, vx: (Math.random() - .5) * 5, vy: -Math.random() * 5 - 1, life: 1, c: one(['#ffd257', '#ff8fb1', '#8ec5ff', '#7de8a8', '#fff']) }); };
    function beaten(i) { const t = i < N ? byId('foe' + i) : byId('boss' + (N + 1)); fx = { t, bye: performance.now() }; spark(t, 40); Sound.play('level'); setTimeout(() => { fx = null; }, 900);
      setTimeout(() => { if (dead || busy) return; if (i === N) talk(null, [th.end, 'You finished the first adventure! The road ends here for now, and more places are on the way. Until then, there are more lessons in Home.'], [['Keep exploring', () => {}]]); else { const g = goal(); talk(null, [`The color is back! ${g ? `Next: ${g.text.replace(/^./, x => x.toLowerCase())}.` : ''}`], g ? [['Look around', () => {}, 'ghost'], ['Go there', () => visit(g.t)]] : undefined); } }, 1300); }

    // ── Moving ──
    const here = t => { const [x, y] = front(t); return me.x === x && me.y === y; };
    function visit(t) { if (busy) return; const [x, y] = front(t); if (here(t)) return use(t); const p = route(me.x, me.y, x, y); if (!p) { const g = goal(); return talk(null, ['We can’t get there yet.' + (g ? ` ${g.text} first!` : '')]); } path = p; then = t; }
    const LABEL = { person: t => `💬 Talk to ${T(t.i).n}`, foe: t => `⚡ Battle ${th.foes[t.i]}`, chest: () => '🎁 Open the chest', stage: () => `🎭 ${th.stage[0]}`, boss: () => `⚡ Battle ${the(th.foes[N])}` };
    /** What's next to you, and what the buttons say. */
    function look() {
      near = path.length || busy ? null : THINGS.find(t => here(t) && !(t.kind === 'foe' && saved(t.i))) || THINGS.find(t => Math.abs(t.x - me.x) + Math.abs(t.y - me.y) <= 1 + wide(t) && Math.abs(t.y - me.y) <= 1 && !(t.kind === 'foe' && saved(t.i))) || null;
      act.hidden = !near; if (near) setText(act, (LABEL[near.kind] || (t => `🔧 ${spotOf(t)[0]}`))(near));
      const g = goal(), d = g && Math.sign(Math.round(g.t.x - me.x)); aim.replaceChildren(h('span', {}, g ? '🎯' : '🏆'), h('b', {}, g ? g.text : 'More lessons'), g ? h('span', { class: 'go' }, d < 0 ? '◀' : '▶') : ''); stick.hidden = busy;
    }
    function arrive() { Store.write('worldAt:' + Store.me().id, [me.x, me.y]); if (!path.length) { const t = then; then = null; look(); if (t) use(t); } }
    /** Walks one way until told to stop. Always at least one step, however short the press was. */
    function head(d) { held = d; then = null; const to = [me.x + d[0], me.y + d[1]]; if (d[0]) me.side = d[0]; path = free(...to) ? [to] : []; }
    /** The joystick: the way it leans the most is the way you walk. */
    function steer(e) {
      if (busy) return loose(); const r = stick.getBoundingClientRect(), R = r.width / 2; let x = e.clientX - r.left - R, y = e.clientY - r.top - R; const far = Math.hypot(x, y), max = R * .62; if (far > max) { x *= max / far; y *= max / far; }
      knob.style.transform = `translate(${x}px, ${y}px)`; stick.classList.add('on'); if (far < R * .24) { held = null; return; }
      const side = Math.abs(x) > Math.abs(y) * (held && held[1] ? 1.25 : .8), d = side ? [Math.sign(x), 0] : [0, Math.sign(y)]; if (!held || held[0] !== d[0] || held[1] !== d[1]) head(d);
    }
    function loose() { held = null; knob.style.transform = ''; stick.classList.remove('on'); }
    const DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
    const kd = e => { if (dead || covered || Stage.live || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; const d = DIRS[e.key] || DIRS[e.key.toLowerCase()]; if (busy) return; if (d) { e.preventDefault(); if (!e.repeat) head(d); } else if ((e.key === 'Enter' || e.key === ' ') && !/BUTTON/.test(document.activeElement?.tagName) && near) { e.preventDefault(); use(near); } };
    const ku = e => { const d = DIRS[e.key] || DIRS[e.key.toLowerCase()]; if (d && held && held[0] === d[0] && held[1] === d[1]) held = null; }, blur = () => { held = null; };
    cv.addEventListener('click', e => {
      if (busy) return; const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / size + cam.x), fy = (e.clientY - r.top) / size + cam.y, y = Math.floor(fy);
      const t = THINGS.filter(t => !(t.kind === 'foe' && saved(t.i))).find(t => Math.abs(t.x - x) <= wide(t) && y <= t.y && y >= t.y - ({ mill: 2, board: 2, stage: 3, boss: 3 }[t.kind] || 1));
      if (t) { path = []; visit(t); return; } let p = route(me.x, me.y, x, y);
      if (!p) for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) { p = route(me.x, me.y, x + dx, y + dy); if (p) break; } if (p) { path = p; then = null; moved = performance.now(); }
    });

    // ── Drawing ──
    const L = () => th.look, sx = x => Math.round((x - cam.x) * size), sy = y => Math.round((y - cam.y) * size), S = n => n * size, r2 = (x, y, w, hh, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, hh, r); c.fill(); }, dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const emoji = (e, x, y, s) => drawIcon(c, e, x, y, s), shade = (x, y, w) => { c.fillStyle = 'rgba(10, 20, 50, .18)'; c.beginPath(); c.ellipse(x, y, w, w * .32, 0, 0, 7); c.fill(); };
    const noise = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return v - Math.floor(v); };
    function ground(x, y, t) {
      const l = L(), X = sx(x), Y = sy(y), q = size + 1, inside = x >= 0 && y >= 0 && x < WIDE && y < H; if (!inside) { c.fillStyle = l.out; c.fillRect(X, Y, q, q); return; }
      if (RIVER.includes(x)) { c.fillStyle = l.water; c.fillRect(X, Y, q, q); c.strokeStyle = l.foam; c.lineWidth = S(.04); c.globalAlpha = .7; const o = ((t / 1400 + noise(x, y)) % 1); c.beginPath(); c.moveTo(X + S(.2), Y + S(o)); c.quadraticCurveTo(X + S(.35), Y + S(o - .1), X + S(.5), Y + S(o)); c.quadraticCurveTo(X + S(.65), Y + S(o + .1), X + S(.8), Y + S(o)); c.stroke(); c.globalAlpha = 1; if (y === BRIDGE) plank(x, y); return; }
      c.fillStyle = l.ground[(x + y) % 2]; c.fillRect(X, Y, q, q); const v = noise(x, y);
      if (road.has(at(x, y))) { const open = (dx, dy) => road.has(at(x + dx, y + dy)) || (dx && y === BRIDGE && RIVER.includes(x + dx)); for (const [col, p] of [[l.edge, .06], [l.path, .15]]) { r2(X + S(p), Y + S(p), S(1 - p * 2), S(1 - p * 2), S(.24), col); if (open(-1, 0)) c.fillRect(X, Y + S(p), S(.5), S(1 - p * 2)); if (open(1, 0)) c.fillRect(X + S(.5), Y + S(p), S(.5) + 1, S(1 - p * 2)); if (open(0, -1)) c.fillRect(X + S(p), Y, S(1 - p * 2), S(.5)); if (open(0, 1)) c.fillRect(X + S(p), Y + S(.5), S(1 - p * 2), S(.5) + 1); } if (v > .75) dot(X + S(.3 + v * .3), Y + S(.5), S(.05), l.edge); return; }
      if (solid.has(at(x, y))) return;
      if (v > .86) { const f = l.bloom[Math.floor(v * 100) % 3]; for (let k = 0; k < 5; k++) dot(X + S(.5) + Math.cos(k * 1.257) * S(.09), Y + S(.5) + Math.sin(k * 1.257) * S(.09), S(.06), f); dot(X + S(.5), Y + S(.5), S(.05), '#ffb52e'); }
      else if (v > .5) { c.strokeStyle = l.tuft; c.lineWidth = S(.05); c.lineCap = 'round'; c.beginPath(); for (const d of [-.1, 0, .1]) { c.moveTo(X + S(.4 + d * .6), Y + S(.62)); c.lineTo(X + S(.4 + d * 1.6), Y + S(.48)); } c.stroke(); }
    }
    function plank(x, y) { const n = x - RIVER[0], t = byId('foreman30'), up = fx && fx.t === t && !fx.on ? fx.k : planks() ? 4 : 0, X = sx(x), Y = sy(y); if (n < up) { r2(X, Y + S(.06), size + 1, S(.88), 0, L().trunk); for (const k of [0, 1, 2]) r2(X + S(.02 + k * .33), Y + S(.02), S(.29), S(.96), S(.05), L().plank); } else { c.globalAlpha = .35; r2(X + S(.1), Y + S(.3), S(.8), S(.4), S(.08), L().plank); c.globalAlpha = 1; } }
    function tree(x, y) {
      const l = L(), X = sx(x) + S(.5), Y = sy(y) + S(.9), v = .85 + noise(x, y) * .35; shade(X, Y, S(.34));
      r2(X - S(.08), Y - S(.4), S(.16), S(.4), S(.05), l.trunk);
      r2(X - S(.38 * v), Y - S(1.12 * v), S(.76 * v), S(.78 * v), S(.16), l.leaf[0]); r2(X - S(.38 * v), Y - S(1.12 * v), S(.76 * v), S(.6 * v), S(.16), l.leaf[1]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = S(.04); c.beginPath(); c.moveTo(X - S(.2), Y - S(.95 * v)); c.lineTo(X - S(.02), Y - S(.95 * v)); c.lineTo(X - S(.02), Y - S(.7 * v)); c.lineTo(X + S(.16), Y - S(.7 * v)); c.stroke(); dot(X - S(.2), Y - S(.95 * v), S(.05), '#fff'); dot(X + S(.18), Y - S(.7 * v), S(.05), '#fff');
    }
    function wall(x, y) { const l = L(), X = sx(x), Y = sy(y); r2(X, Y - S(.35), size + 1, S(1.35) + 1, 0, l.wall[1]); r2(X, Y - S(.35), size + 1, S(.75), 0, l.wall[0]); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(X, Y - S(.35), size + 1, S(.1)); c.fillStyle = l.wall[1]; c.fillRect(X + S(y % 2 ? .3 : .65), Y - S(.25), S(.05), S(.6)); }
    function gate(z) { const x = z * W + W - 1, y = ROADS[z + 1], l = L(), X = sx(x), Y = sy(y), open = gateOpen(z); r2(X - S(.06), Y - S(.9), S(.2), S(1.8), S(.06), l.roof); r2(X + S(.86), Y - S(.9), S(.2), S(1.8), S(.06), l.roof); r2(X - S(.12), Y - S(1.05), S(1.24), S(.26), S(.1), l.roof); if (!open) for (let k = 0; k < 4; k++) r2(X + S(.18 + k * .18), Y - S(.75), S(.09), S(1.6), S(.04), l.trunk); else dot(X + S(.5), Y - S(.92), S(.08), '#7dff9a'); }
    function house(x, y) { const l = L(), X = sx(x) + S(.5), Y = sy(y) + S(.95); shade(X, Y, S(1.4)); r2(X - S(1.1), Y - S(1.15), S(2.2), S(1.15), S(.08), l.side); c.fillStyle = l.roof; c.beginPath(); c.moveTo(X - S(1.35), Y - S(1.05)); c.lineTo(X, Y - S(2.05)); c.lineTo(X + S(1.35), Y - S(1.05)); c.closePath(); c.fill(); r2(X - S(.22), Y - S(.7), S(.44), S(.7), S(.08), l.trunk); for (const d of [-.68, .68]) r2(X + S(d - .2), Y - S(.8), S(.4), S(.36), S(.06), '#7cc6ff'); }
    function board(t, w, hh, on) { // a big screen that shows what the player's code drew
      const X = sx(t.x) + S(.5), Y = sy(t.y) + S(.9), l = L(); shade(X, Y, S(w * .5)); for (const d of [-1, 1]) r2(X + S(d * w * .36) - S(.07), Y - S(.5), S(.14), S(.5), S(.04), l.trunk); r2(X - S(w / 2), Y - S(hh + .35), S(w), S(hh), S(.12), l.roof); const x = X - S(w / 2 - .1), y = Y - S(hh + .25), W2 = S(w - .2), H2 = S(hh - .2);
      if (on && boards[t.id]) { c.drawImage(boards[t.id], x, y, W2, H2); return; } c.fillStyle = '#101a38'; c.fillRect(x, y, W2, H2); if (on) return; c.fillStyle = 'rgba(255,255,255,.18)'; for (let k = 0; k < 26; k++) c.fillRect(x + W2 * noise(k, Math.floor(performance.now() / 160) % 50), y + H2 * noise(Math.floor(performance.now() / 160) % 50, k), W2 * .08, H2 * .04);
    }
    function thing(t, now) {
      const X = sx(t.x) + S(.5), Y = sy(t.y) + S(.9), l = L(), live = fx && fx.t === t, done = t.spot ? (live ? fx.on : fixed(t.i, t.n)) : false, still = reducedMotion(), since = live && fx.at ? (now - fx.at) / 1000 : 9;
      if (t.kind === 'person') return drawPerson(c, X, Y, S(1.15), { face: T(t.i).e, shirt: T(t.i).c, step: 0 });
      if (t.kind === 'foe' || t.kind === 'boss') { const k = t.kind === 'boss' ? N : t.i, gone = live && fx.bye ? (now - fx.bye) / 900 : 0; if (!gone && (t.kind === 'boss' ? bossDone(U) : saved(t.i))) { if (t.kind === 'boss') emoji('🏆', X, Y - S(.5), S(1.1)); return; } c.save(); c.globalAlpha = 1 - clamp(gone, 0, 1); shade(X, Y, S(k === N ? .9 : .4)); drawGlitch(c, k, X, Y + (still ? 0 : Math.sin(now / 300) * S(.05)) - S(gone), S((k === N ? 2.6 : 1.15) * (1 + gone * .4)), th.glitch[k], now); c.restore(); return; }
      if (t.kind === 'chest') { const got = has2(chestKey(U, t.c)); shade(X, Y, S(.4)); r2(X - S(.38), Y - S(.42), S(.76), S(.42), S(.08), '#b06f24'); r2(X - S(.38), Y - S(got ? .85 : .66), S(.76), S(.28), S(.12), got ? '#8a5a22' : '#c98836'); r2(X - S(.08), Y - S(.5), S(.16), S(.2), S(.04), '#ffd257'); if (!got && chestOpen(U, t.c)) emoji('✨', X + S(.34), Y - S(.75) + (still ? 0 : Math.sin(now / 200) * S(.06)), S(.35)); return; }
      if (t.kind === 'stage') { board(t, 4.4, 2.5, built(U) && (!live || fx.on)); for (const d of [-1, 1]) { c.fillStyle = '#d2403f'; c.beginPath(); c.moveTo(X + S(d * 2.35), Y - S(2.95)); c.quadraticCurveTo(X + S(d * 1.75), Y - S(1.6), X + S(d * 2.0), Y - S(.3)); c.lineTo(X + S(d * 2.4), Y - S(.3)); c.fill(); } r2(X - S(2.4), Y - S(.32), S(4.8), S(.34), S(.08), l.trunk); return; }
      if (t.kind === 'board') return board(t, 2.5, 1.85, done);
      if (t.kind === 'mill') { shade(X, Y, S(.8)); c.fillStyle = l.side; c.beginPath(); c.moveTo(X - S(.65), Y); c.lineTo(X - S(.42), Y - S(1.6)); c.lineTo(X + S(.42), Y - S(1.6)); c.lineTo(X + S(.65), Y); c.fill(); c.fillStyle = l.roof; c.beginPath(); c.moveTo(X - S(.55), Y - S(1.55)); c.lineTo(X, Y - S(2.1)); c.lineTo(X + S(.55), Y - S(1.55)); c.fill(); r2(X - S(.18), Y - S(.55), S(.36), S(.55), S(.06), l.trunk); c.save(); c.translate(X, Y - S(1.45)); c.rotate(done && !still ? now / 500 : .5); for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); r2(-S(.03), 0, S(.06), S(1.05), 0, l.trunk); r2(S(.02), S(.3), S(.24), S(.72), S(.04), 'rgba(255,255,255,.92)'); } dot(0, 0, S(.1), l.wall[1]); c.restore(); return; }
      if (t.kind === 'sign') { shade(X, Y, S(.45)); r2(X - S(.06), Y - S(.6), S(.12), S(.6), S(.03), l.trunk); r2(X - S(.62), Y - S(1.15), S(1.24), S(.6), S(.1), l.plank); c.fillStyle = '#fff'; c.font = `700 ${S(.34)}px 'Space Grotesk', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(done ? 'dog' : Math.floor(now / 400) % 2 ? 'c@t#' : 'Oop$', X, Y - S(.84)); if (done) emoji('🐶', X + S(.75), Y - S(.32) - (still ? 0 : Math.abs(Math.sin(now / 260)) * S(.08)), S(.62)); return; }
      if (t.kind === 'hopper') { const up = live && !fx.on && since < .5 && !still ? Math.sin(since * 2 * Math.PI) * .7 : done && !still ? Math.max(0, Math.sin(now / 280)) * .22 : 0; shade(X, Y, S(.36)); emoji('🐸', X, Y - S(.34 + up), S(.78)); if (!done && !live) emoji('💤', X + S(.42), Y - S(.85), S(.36)); return; }
      if (t.kind === 'rocket') { const fly = live && fx.on ? since * since * 9 : done ? 99 : 0; r2(X - S(.55), Y - S(.14), S(1.1), S(.18), S(.05), l.wall[1]); if (fly < 12) { c.save(); c.translate(X + (live && !fx.on && fx.k && !still ? Math.sin(now / 25) * S(.03) : 0), Y - S(.62 + fly)); c.rotate(-Math.PI / 4); emoji('🚀', 0, 0, S(1)); c.restore(); if (fly) emoji('🔥', X, Y - S(fly - .1), S(.5)); } else emoji('✅', X, Y - S(.42), S(.5)); return; }
      if (t.kind === 'foreman') { shade(X, Y, S(.5)); r2(X - S(.06), Y - S(.6), S(.12), S(.6), S(.03), l.trunk); r2(X - S(.55), Y - S(1.15), S(1.1), S(.6), S(.1), l.plank); emoji('🔨', X, Y - S(.84), S(.42)); return; }
      if (t.kind === 'door') { const shake = live && !fx.on && since < .25 && !still ? Math.sin(since * 80) * S(.05) : 0; shade(X, Y, S(.6)); r2(X - S(.62), Y - S(1.5), S(1.24), S(1.5), S(.2), l.wall[1]); r2(X - S(.5), Y - S(1.38), S(1), S(1.38), S(.14), '#24190f'); if (done) { r2(X - S(.5), Y - S(1.38), S(.2), S(1.38), S(.05), l.trunk); emoji('🐭', X + S(.1), Y - S(.4), S(.6)); } else { r2(X - S(.47) + shake, Y - S(1.35), S(.94), S(1.35), S(.12), l.trunk); dot(X + S(.28) + shake, Y - S(.65), S(.07), '#ffd257'); } return; }
      if (t.kind === 'talker') { shade(X, Y, S(.42)); const bob = done && !still ? Math.sin(now / 300) * S(.03) : 0; emoji('🤖', X, Y - S(.5) + bob, S(1)); if (t.i === 4 && t.n === 1) emoji('🌮', X + S(.6), Y - S(.3), S(.5)); if (!done && !live) emoji('❗', X + S(.5), Y - S(.95), S(.42)); }
    }
    function sayBubble(b, now) {
      const mine = b.t === 'me', x = sx(mine ? spotX() : b.t.x) + S(.5), y = sy(mine ? spotY() : b.t.y) - S(mine ? .75 : { mill: 1.6, board: 1.9, stage: 2.6, door: .95 }[b.t.kind] || .6); c.font = `700 ${Math.max(15, S(.33))}px Nunito, sans-serif`; const w = Math.min(vw - 20, c.measureText(b.text).width + 26), X = clamp(x - w / 2, 8, vw - w - 8), hh = Math.max(32, S(.68));
      c.globalAlpha = clamp((b.end - now) / 200, 0, 1); c.shadowColor = 'rgba(10,20,50,.25)'; c.shadowBlur = 10; r2(X, y - hh, w, hh, hh / 2, '#fff'); c.shadowBlur = 0; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 8, y - 2); c.lineTo(x, y + 9); c.lineTo(x + 8, y - 2); c.fill(); c.fillStyle = '#0b2a5b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.text, X + w / 2, y - hh / 2 + 1, w - 20); c.globalAlpha = 1;
    }
    const spotX = () => me.fx + (me.x - me.fx) * me.p, spotY = () => me.fy + (me.y - me.fy) * me.p;
    function frame(now) {
      if (dead) return; if (!vw || ((Stage.live || covered) && !stale)) { setTimeout(() => { if (!dead) raf = requestAnimationFrame(frame); }, 120); return; } raf = requestAnimationFrame(frame); stale = false; const dt = Math.min(.05, (now - last) / 1000); last = now;
      // walk
      if (me.p < 1) { me.p = Math.min(1, me.p + dt * (path.length > 14 ? 13 : 6.5)); if (me.p === 1) { me.fx = me.x; me.fy = me.y; arrive(); } }
      if (me.p === 1 && !busy) { let next = path.shift(); if (!next && held) { const [a, b] = [me.x + held[0], me.y + held[1]]; if (held[0]) me.side = held[0]; if (free(a, b)) next = [a, b]; else if (!near) look(); } if (next) { if (!free(...next)) { path = []; then = null; look(); } else { if (next[0] !== me.x) me.side = Math.sign(next[0] - me.x); me.fx = me.x; me.fy = me.y; [me.x, me.y] = next; me.p = 0; near = null; act.hidden = true; } } }
      const mx = spotX(), my = spotY(), bx = mx - me.side * .85, by = my + .05; pal.x += (bx - pal.x) * Math.min(1, dt * 6); pal.y += (by - pal.y) * Math.min(1, dt * 6);
      // the camera follows you, or what your code is changing
      const tx = fx && !fx.bye ? (fx.t.kind === 'foreman' ? RIVER[1] : fx.t.x) : mx, ty = fx && !fx.bye ? fx.t.y - .5 : my, wantX = WIDE * size <= vw ? (WIDE - vw / size) / 2 : clamp(tx + .5 - vw / size / 2, 0, WIDE - vw / size), wantY = H * size <= vh ? (H - vh / size) / 2 : clamp(ty + .5 - vh / size / 2, -1, H - vh / size + 1);
      if (!cam) cam = { x: wantX, y: wantY }; cam.x += (wantX - cam.x) * Math.min(1, dt * 7); cam.y += (wantY - cam.y) * Math.min(1, dt * 7);
      const x0 = Math.floor(cam.x) - 1, x1 = Math.ceil(cam.x + vw / size) + 1, y0 = Math.floor(cam.y), y1 = Math.ceil(cam.y + vh / size) + 1;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) ground(x, y, now);
      const list = []; for (let y = Math.max(0, y0); y < Math.min(H, y1 + 1); y++) for (let x = Math.max(0, x0); x < Math.min(WIDE, x1); x++) { const o = solid.get(at(x, y)); if (o === 'tree') list.push([y, () => tree(x, y)]); else if (o === 'wall') list.push([y, () => wall(x, y)]); else if (o === 'house') list.push([y, () => house(x, y)]); }
      for (let z = 0; z <= N; z++) list.push([ROADS[z + 1], () => gate(z)]); const seen = THINGS.filter(t => t.x > x0 - 4 && t.x < x1 + 4), bad = t => t.kind === 'foe' || t.kind === 'boss'; for (const t of seen) if (!bad(t)) list.push([t.y, () => thing(t, now)]);
      list.sort((a, b) => a[0] - b[0]).forEach(o => o[1]());
      // places that still have a glitch have lost their color (but you, Byte and the glitches keep it)
      c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; for (let z = 0; z < N + 2; z++) if (!saved(z)) { c.globalAlpha = z === 2 && coded(U, 2) ? .2 : .62; c.fillRect(sx(z * W), 0, S(W), vh); } c.restore(); seen.filter(bad).forEach(t => thing(t, now));
      if (buddy.complete && buddy.naturalWidth) { const s = S(.72), lift = reducedMotion() ? 0 : Math.sin(now / 350) * S(.05); shade(sx(pal.x) + S(.5), sy(pal.y) + S(.92), S(.2)); c.drawImage(buddy, sx(pal.x) + S(.5) - s / 2, sy(pal.y) + S(.1) + lift, s, s); }
      drawPerson(c, sx(mx) + S(.5), sy(my) + S(.9), S(1.45), { face: FACES[Store.me().face], shirt: '#1667e8', step: me.p < 1 ? me.p / 2 + (me.x + me.y) % 2 / 2 : 0, side: me.side });
      // an arrow over the next job
      const g = goal(); if (g && !busy) { const x = sx(g.t.x) + S(.5), y = sy(g.t.y) - S({ mill: 1.5, board: 1.7, stage: 2.4, boss: 2.2, door: .9 }[g.t.kind] || .55) + (reducedMotion() ? 0 : Math.sin(now / 220) * S(.08)); c.fillStyle = '#ffd257'; c.strokeStyle = '#0b2a5b'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - S(.24), y - S(.35)); c.lineTo(x + S(.24), y - S(.35)); c.lineTo(x, y); c.closePath(); c.stroke(); c.fill(); }
      bits = bits.filter(b => b.life > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 9 * dt; b.life -= dt; c.globalAlpha = clamp(b.life, 0, 1); r2(sx(b.x), sy(b.y), S(.14), S(.14), S(.03), b.c); } c.globalAlpha = 1;
      bubbles = bubbles.filter(b => b.end > now); bubbles.forEach(b => sayBubble(b, now));
    }
    function fit() { const r = el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); vw = r.width; vh = r.height; cv.width = Math.round(vw * d); cv.height = Math.round(vh * d); c.setTransform(d, 0, 0, d, 0, 0); size = clamp(Math.min(vw / 8.5, vh / 11), 40, 76); cam = null; stale = true; }
    const paintBoards = () => THINGS.filter(t => !boards[t.id] && ((t.kind === 'board' && fixed(t.i, t.n)) || (t.kind === 'stage' && built(U)))).forEach(t => { if (!(pending && pending.play === t)) paintBoard(t); });
    /** You're on the map: show what your code did, or say hello the first time. */
    function arrived() {
      const p = pending; pending = null; if (p && p.play) show(p.play); else if (p && p.beat !== undefined) beaten(p.beat); else if (!Store.read('worldSeen:' + Store.me().id)) { Store.write('worldSeen:' + Store.me().id, 1); talk(null, th.start, [['Let’s go!', () => {}]]); }
    }
    /** Something opened over the map, or closed again. */
    screen.cover = on => { const was = covered; covered = on; el.inert = on; if (on) { path = []; then = null; loose(); return; } if (was) (talkBox.hidden ? cv : talkBox.querySelector('.row .btn:last-child')).focus({ preventScroll: true }); look(); paintBoards(); arrived(); };
    page.after(() => {
      fit(); look(); addEventListener('resize', fit); addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', blur); raf = requestAnimationFrame(t => { last = t; frame(t); }); cv.focus({ preventScroll: true });
      buddy.onload = () => { stale = true; };       return off;
    });
    function off() { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', fit); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', blur); }
    screen.test = { visit, use, show, get me() { return me; }, get busy() { return busy; }, get near() { return near; }, get cam() { return cam; }, get size() { return size; }, get path() { return path; } };
    return el;
  }
  return { screen, goal, things: THINGS, route, free, front, teach, fix, fight, boss };
})();
