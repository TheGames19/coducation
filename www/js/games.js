// The minigames. Each play(ctx) gets { body, status(text), cleanup(fn), end({ score, f, text }) }.
// f is 0..1, how well it went; it decides the XP. Questions come only from lessons the player has learned.
// Bug Hunt uses the course you're in. Blocks can't have typing bugs, so it's shut there (but never for the admin).
const bugCourse = () => { const c = courseById(Store.course); return c.bugs.length && started(unitsOf(c.id)[0]) ? c : openAll() ? courseById('js') : null; };
/** The bugs they could find: which lesson each kind needs, if it isn't one of that lesson's own questions. */
const BUG_NEEDS = { pyBug: ['py-ifs', 0], webBug: ['web-html', 1], cssBug: ['web-css', 2] };
function bugsFor(c) {
  const ls = learntLessons(c.id), own = ls.flatMap(l => l.quiz).filter(w => w.t === 'bug');
  return { own, made: c.bugs.filter(g => (BUG_NEEDS[g] ? learnt(unitById(BUG_NEEDS[g][0]), BUG_NEEDS[g][1]) : ls.some(l => l.gens.includes(g)))) };
}
/** Code Match: pairs from lessons they've learned. In a unit they haven't finished, a pair counts once a lesson they did shows it. */
function matchPairs(c) {
  const us = unitsOf(c), all = u => UNITS[u].lessons.every((_, i) => learnt(u, i)), shown = UNITS.map((un, u) => (un.course === c && !all(u) ? un.lessons.filter((_, i) => learnt(u, i)).map(l => JSON.stringify([l.about, l.cards, l.more, l.recap, l.tools])).join(' ') : ''));
  const seen = (u, code) => { const w = code.replace(/[( )]+$/, '').replace(/^paint the stage$/, 'clear').replace(/ .*/, ''), t = shown[u].replace(/\\"/g, '"'); return /^\w+$/.test(w) ? new RegExp('\\b' + w + '\\b').test(t) : t.includes(w); };
  return PAIRS[c].filter(([code, , n]) => us[n] !== undefined && (all(us[n]) || seen(us[n], code)));
}
const READY = {
  bugs() { const c = bugCourse(); if (!c) return false; const b = bugsFor(c); return b.own.length + b.made.length > 0; },
  rush: () => (Store.course === 'web' ? PagePics.ready() : rushGens(Store.course).length > 0), match: () => matchPairs(Store.course).length >= 6,
};
const gameOpen = id => !READY[id] || READY[id]();
const gameWhy = id => (id !== 'bugs' || bugCourse() ? `Learn a little more ${courseById(Store.course).n} first. This game only asks about what you’ve learned.` : Store.course === 'blocks' ? 'Blocks don’t get typing bugs! Switch to a course where you type code.' : `Start your first ${courseById(Store.course).n} lesson to hunt bugs!`);
/** Fresh questions for Output Rush, from the lessons they've learned in one course. */
function rushGens(course) {
  return [...new Set(learntLessons(course).flatMap(l => l.gens))].filter(g => (course === 'apps' ? /^app(State|Trim|Not|Json|Save)$/ : /^(?!.*(Bug|Spell|quoteFix|where|direction))/).test(g));
}
const hearts = n => '💙'.repeat(n) + '🤍'.repeat(3 - n);
/** Turns robot tiles into moves. Returns null if the Repeats aren't closed properly. */
function robotMoves(tiles) {
  let i = 0;
  const block = deep => { const out = []; while (i < tiles.length) { const t = tiles[i++]; if (t === '}') return deep ? out : null; if (/\d/.test(t)) { const inner = block(true); if (!inner) return null; for (let n = 0; n < t; n++) out.push(...inner); } else out.push([t, i - 1]); if (out.length > 500) return null; } return deep ? null : out; };
  return block(false);
}
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/** Walks the robot. Returns every step, and whether it reached the goal. */
function robotWalk(level, tiles) {
  const g = level.map.map(r => [...r]); let y = g.findIndex(r => r.includes('S')), x = g[y].indexOf('S'), d = level.face;
  const moves = robotMoves(tiles); if (!moves) return { steps: [], error: 'Every Repeat needs a } to close it.' };
  const steps = [];
  for (const [m, tile] of moves) {
    if (m === 'F') { const nx = x + DIRS[d % 4][0], ny = y + DIRS[d % 4][1]; if (!g[ny] || !g[ny][nx] || g[ny][nx] === '#') { steps.push({ x, y, d, tile, bump: true }); return { steps, error: 'Bump! You walked into a tree.' }; } x = nx; y = ny; } else d += m === 'L' ? 3 : 1;
    steps.push({ x, y, d, tile, turn: m === 'L' ? -1 : m === 'R' ? 1 : 0 });
    if (g[y][x] === 'G') return { steps, won: true };
  }
  return { steps, error: 'So close! You stopped before the flag.' };
}
function robotCode(tiles, py) {
  if (py) { let d = 0, v = 0; const out = []; tiles.forEach((t, i) => { if (t === '}') { d = Math.max(0, d - 1); return; } out.push('    '.repeat(d) + (t === 'F' ? 'forward()' : t === 'L' ? 'turn_left()' : t === 'R' ? 'turn_right()' : `for ${'ijkm'[v++ % 4]} in range(${t}):`)); if (/\d/.test(t)) { d++; if (tiles[i + 1] === undefined || tiles[i + 1] === '}') out.push('    '.repeat(d) + 'pass'); } }); return out.join('\n'); }
  let pad = 0; return tiles.map(t => { if (t === '}') pad = Math.max(0, pad - 1); const s = '  '.repeat(pad) + (t === '}' ? '}' : t === 'F' ? 'forward();' : t === 'L' ? 'turnLeft();' : t === 'R' ? 'turnRight();' : `for (let i = 0; i < ${t}; i++) {`); if (/\d/.test(t)) pad++; return s; }).join('\n'); }

const GAMES = {
  robot: {
    name: 'Pathfinder', e: '🧭', how: 'You’re lost in the woods. Write the steps that get you to the flag, and watch them turn into real code!',
    play(ctx) {
      const start = Store.best('robot') >= ROBOT_LEVELS.length ? 0 : Store.best('robot'); let n = start, tiles = [], busy = false, timer = 0, tries = 0;
      const names = { F: ['⬆️', 'Forward'], L: ['↩️', 'Left'], R: ['↪️', 'Right'], 2: ['🔁', 'Repeat 2'], 3: ['🔁', 'Repeat 3'], 4: ['🔁', 'Repeat 4'], '}': ['}', 'End repeat'] };
      const head = h('p', { class: 'hint', 'aria-live': 'polite' }), grid = h('div', { class: 'bot-grid' }), list = h('div', { class: 'bot-prog' }), code = h('div', { class: 'bot-code' });
      const go = h('button', { class: 'btn', onclick: run }, '▶ Go!'), undo = h('button', { class: 'btn small ghost', onclick: () => { if (busy) return; tiles.pop(); place(); draw(); } }, 'Undo'), wipe = h('button', { class: 'btn small ghost', onclick: () => { if (busy) return; tiles = []; place(); draw(); } }, 'Clear');
      const palette = h('div', { class: 'chips' }), hero = h('canvas', { width: 160, height: 160, 'aria-hidden': 'true' }), robot = h('span', { class: 'bot' }, hero, h('i', {}, '▲')), dress = (side = 0) => { const c = hero.getContext('2d'), paint = () => { c.clearRect(0, 0, 160, 160); drawPerson(c, 80, 150, 138, { face: you(), shirt: HOODIE, side, ready: paint }); }; paint(); };
      ctx.body.append(head, h('div', { class: 'bot-play' }, grid, h('div', { class: 'bot-side' }, palette, list, h('div', { class: 'row wrap' }, go, undo, wipe), code)), h('button', { class: 'btn small ghost bot-done', onclick: finish }, 'I’m done for now'));
      ctx.cleanup(() => clearTimeout(timer));
      const lvl = () => ROBOT_LEVELS[n];
      function put(s) { const w = lvl().map[0].length, hh = lvl().map.length; robot.style.cssText = `width:${100 / w}%;height:${100 / hh}%;left:${s.x * 100 / w}%;top:${s.y * 100 / hh}%`; robot.lastChild.style.transform = `rotate(${s.d * 90}deg)`; dress([0, 1, 0, -1][(s.d % 4 + 4) % 4]); }
      function place() { const m = lvl().map, y = m.findIndex(r => r.includes('S')); put({ x: m[y].indexOf('S'), y, d: lvl().face }); }
      function level() {
        const m = lvl().map; tiles = []; tries = 0; busy = false; grid.style.cssText = `--w:${m[0].length};--h:${m.length}`;
        grid.replaceChildren(...m.flatMap(r => [...r].map(c => h('i', { class: c === '#' ? 'wall' : '' }, c === 'G' ? '🚩' : c === '#' ? '🌲' : ''))), robot); place();
        setText(head, lvl().tip || `Reach the flag with ${lvl().max} tiles or fewer. ▲ shows which way you’re facing.`); draw();
      }
      function draw(now) {
        ctx.status(`Level ${n + 1} of ${ROBOT_LEVELS.length} · ${tiles.length} of ${lvl().max} tiles`);
        palette.replaceChildren(...['F', 'L', 'R', '2', '3', '4', '}'].filter(t => n > 2 || 'FLR'.includes(t)).map(t => h('button', { class: 'opt chip', disabled: busy || tiles.length >= lvl().max, onclick: () => { tiles.push(t); Sound.play('pop'); place(); draw(); } }, names[t][0], ' ', names[t][1])));
        list.replaceChildren(...(tiles.length ? tiles.map((t, i) => h('button', { class: 'bot-tile' + (i === now ? ' now' : '') + (/[\d}]/.test(t) ? ' rep' : ''), 'aria-label': `Remove ${names[t][1]}`, onclick: () => { if (busy) return; tiles.splice(i, 1); place(); draw(); } }, names[t][0], /\d/.test(t) ? t : '')) : [h('span', { class: 'hint' }, 'Your instructions go here.')]));
        code.replaceChildren(...(tiles.length ? [codeView(robotCode(tiles, Store.course === 'py'), Store.course === 'py' ? 'py' : 'js')] : [])); go.disabled = busy || !tiles.length;
      }
      function run() {
        const r = robotWalk(lvl(), tiles); let i = 0; busy = true; place(); draw();
        const step = () => {
          if (i < r.steps.length) { const s = r.steps[i++]; put(s); draw(s.tile); Sound.play(s.bump ? 'wrong' : 'tick'); timer = setTimeout(step, r.steps.length > 14 ? 170 : 320); return; }
          busy = false;
          if (r.won) { Store.setBest('robot', Math.max(Store.best('robot'), n + 1)); Sound.play('right'); confetti(); n++; if (n >= ROBOT_LEVELS.length) return finish(); head.textContent = 'Solved. Next level...'; timer = setTimeout(level, 1100); busy = true; } else { tries++; head.textContent = r.error + (tries > 1 && lvl().tip ? ' ' + lvl().tip : ' Change your tiles and try again.'); Sound.play('wrong'); draw(); }
        };
        step();
      }
      function finish() { const won = n - start; ctx.end({ score: Math.max(n, Store.best('robot')), f: Math.min(1, won / 3), text: won ? `You solved ${plural(won, 'level')}!` : 'That one’s tricky. It’ll be here when you come back.' }); }
      level();
    },
  },
  bugs: {
    name: 'Bug Hunt', e: '🐞', get how() { const c = bugCourse(); return `${c ? c.n + ': a' : 'A'} glitch broke one line in each program. Find the line, and it takes a hit. You have three hearts.`; },
    play(ctx) {
      const course = bugCourse(), { own, made } = bugsFor(course), mine = shuffle(own).slice(0, made.length ? 6 : 10).map(w => Q.ready(w, null, course.id));
      const list = shuffle([...mine, ...(made.length ? Array.from({ length: 10 - mine.length }, () => Q.gen(one(made))) : [])]);
      let i = 0, left = 3, score = 0, row = 0; const foe = Battle.scene(VALLEY, Math.floor(Math.random() * 5), '🔧'), hold = h('div', {}); ctx.cleanup(foe.stop); ctx.body.classList.add('fighting'); ctx.body.append(foe.el, hold);
      const next = () => {
        if (i >= list.length || !left) return ctx.end({ score, f: score / list.length, text: `You squashed ${plural(score, 'bug')}.` });
        const q = list[i++], box = h('div', { class: 'q-body in' }); ctx.status(`${hearts(left)} · ${plural(score, 'bug')}`);
        hold.replaceChildren(h('h2', { class: 'q' }, 'Where’s the bug?'), box); ctx.body.scrollTop = 0;
        Quiz.render.bug({ ...q, reveal: true }, box, f => { Store.answer(q.key, !!f); if (f) { score++; row++; foe.hit(row); foe.set(1 - score / list.length); Sound.play('right'); } else { left--; row = 0; foe.miss(); Sound.play('wrong'); } ctx.status(`${hearts(left)} · ${plural(score, 'bug')}`); const b = h('button', { class: 'btn', onclick: next }, i >= list.length || !left ? 'Finish' : 'Next bug'); box.append(h('p', {}, rich(q.x)), b); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); });
      };
      next();
    },
  },
  rush: {
    name: 'Output Rush', e: '⚡', get how() { const c = courseById(Store.course); return c.id === 'web' ? 'HTML + CSS: a glitch is chasing you! Read the code and tap the picture it makes. Every right answer gets you further away. You have 60 seconds.' : `${c.id === 'apps' ? 'JavaScript' : c.n}: a glitch is chasing you! Say what the code outputs. Every right answer gets you further away. You have 60 seconds.`; },
    play(ctx) {
      const c = Store.course, names = c === 'web' ? [] : rushGens(c); let score = 0, tries = 0, t = 60, wait = 0, over = false, last = null;
      const bar = h('i', { class: 'go', style: 'animation-duration:60s' }), box = h('div', { class: 'q-body' }), run = chase(ctx); ctx.body.append(run.el, h('div', { class: 'timer' }, bar), box);
      const show = () => ctx.status(`${t}s · ${score} right`), clock = setInterval(() => { t--; show(); if (t <= 0) end(); }, 1000);
      ctx.cleanup(() => { clearInterval(clock); clearTimeout(wait); });
      function end() { if (over) return; over = true; clearInterval(clock); clearTimeout(wait); ctx.end({ score, f: Math.min(1, score / 12), text: `${score} right out of ${tries}.` }); }
      function next() {
        if (over) return; const said = f => { tries++; if (f) score++; run.said(f); Sound.play(f ? 'pop' : 'wrong'); show(); wait = setTimeout(next, f ? 350 : 1500); };
        if (c === 'web') { const q = PagePics.make(last); last = q.name; box.replaceChildren(h('h2', { class: 'q small' }, 'Which picture does this code make?')); PagePics.ask(q, box, said); }
        else { const q = Q.gen(one(names)); box.replaceChildren(h('h2', { class: 'q small' }, rich(q.q))); Quiz.render.choice({ ...q, reveal: true }, box, f => { Store.answer(q.key, !!f); said(f); }); }
        ctx.body.scrollTop = 0;
      }
      show(); next();
    },
  },
  match: {
    name: 'Code Match', e: '🎴', how: 'Glitches are sitting on the town’s code cards. Turn over two at a time and match each piece of code with what it does to clear them off.',
    play(ctx) {
      const pairs = sample(matchPairs(Store.course), 6); let first = null, lock = false, turns = 0, found = 0, t = 0;
      const cards = shuffle(pairs.flatMap(([a, b], id) => [{ id, code: a }, { id, text: b }]));
      const grid = h('div', { class: 'cards' }, cards.map((c, i) => { c.i = i; return (c.el = h('button', { class: 'card', 'aria-label': `Card ${i + 1}, face down`, onclick: () => flip(c) }, h('span', { class: 'card-in' }, h('span', { class: 'back' }, glitchBack(i % 5)), h('span', { class: 'front' }, c.code ? h('code', {}, colorCode(c.code, Store.course)) : c.text)))); }));
      const note = h('p', { class: 'hint', 'aria-live': 'polite' }, 'Pick two cards.'); ctx.body.append(grid, h('div', { class: 'row match-me' }, portrait({ e: you(), c: HOODIE }, 72), note)); ctx.cleanup(() => clearTimeout(t));
      const face = (c, up) => { c.el.classList.toggle('up', up); c.el.setAttribute('aria-label', up ? c.code || c.text : `Card ${c.i + 1}, face down`); };
      const show = () => ctx.status(`${found} of 6 pairs · ${plural(turns, 'turn')}`);
      function flip(c) {
        if (lock || c.done || c === first) return; face(c, true); Sound.play('tap'); if (!first) { first = c; return; }
        turns++; const a = first; first = null;
        if (a.id === c.id) { [a, c].forEach(x => { x.done = true; x.el.classList.add('done'); }); found++; Sound.play('right'); note.textContent = `${pairs[c.id][0]} ${pairs[c.id][1]}`; if (found === 6) { const score = Math.max(20, 100 - Math.max(0, turns - 8) * 6); t = setTimeout(() => ctx.end({ score, f: score / 100, text: `All 6 pairs in ${turns} turns.` }), 1300); } } else { lock = true; t = setTimeout(() => { face(a, false); face(c, false); lock = false; }, 1100); }
        show();
      }
      show();
    },
  },
};
