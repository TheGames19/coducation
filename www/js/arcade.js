// The games set in Bit Valley, and the picture on every game's card. You play them as your own coder.
// Glitch Storm asks about lessons you've learned. The others are puzzles that explain themselves, so they're always open.
const you = () => FACES[Store.me().face], HOODIE = '#1667e8';

/** A canvas as wide as its box. draw(c, w, h, now, again) runs when it's shown, or all the time if it moves. again: call it when a picture has loaded */
function gameView(height, draw, moves) {
  const el = h('canvas', { class: 'game-view', 'aria-hidden': 'true', style: `height:${height}px` }), c = el.getContext('2d'); let raf = 0;
  const paint = () => { const w = el.clientWidth, d = Math.min(2, devicePixelRatio || 1); if (!w) return; if (el.width !== Math.round(w * d)) { el.width = Math.round(w * d); el.height = height * d; } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, height); draw(c, w, height, performance.now(), moves ? undefined : paint); };
  if (moves) { const go = () => { raf = requestAnimationFrame(go); paint(); }; raf = requestAnimationFrame(go); } else new ResizeObserver(paint).observe(el);
  return { el, paint, stop: () => cancelAnimationFrame(raf) };
}
/** A strip of the valley: sky, grass, trees and the road. off: how far you've walked */
function meadow(c, w, hh, off = 0) {
  const L = VALLEY.look, y = hh * .6, sky = c.createLinearGradient(0, 0, 0, y); sky.addColorStop(0, L.sky[0]); sky.addColorStop(1, '#eaf6ff'); c.fillStyle = sky; c.fillRect(0, 0, w, y); c.fillStyle = L.ground[0]; c.fillRect(0, y, w, hh);
  const s = hh * .42, step = s * 2.3; for (let i = Math.floor(off / step) - 1; i * step - off < w + s; i++) { const x = i * step - off + (Math.abs(i * 37) % 5) * s * .16; c.fillStyle = L.trunk; c.fillRect(x + s * .42, y - s * .1, s * .16, s * .3); c.fillStyle = L.leaf[0]; c.beginPath(); c.roundRect(x, y - s * .85, s, s * .8, s * .2); c.fill(); c.fillStyle = L.leaf[1]; c.beginPath(); c.roundRect(x, y - s * .85, s, s * .6, s * .2); c.fill(); }
  c.fillStyle = L.edge; c.fillRect(0, hh * .78, w, hh * .19); c.fillStyle = L.path; c.fillRect(0, hh * .8, w, hh * .15);
}
const flagAt = (c, x, y, s, again) => drawIcon(c, '🚩', x, y - s / 2, s, again);
function gateAt(c, x, y, s, open) {
  const L = VALLEY.look; for (const d of [-1, 1]) { c.fillStyle = L.roof; c.fillRect(x + d * s * .42 - s * .07, y - s, s * .14, s); } c.beginPath(); c.roundRect(x - s * .56, y - s * 1.1, s * 1.12, s * .2, s * .06); c.fill();
  c.fillStyle = L.trunk; if (!open) for (let k = -2; k <= 2; k++) c.fillRect(x + k * s * .14 - s * .035, y - s * .92, s * .07, s * .92);
}
/** The picture on a game's card. f: the size of a person */
const COVERS = {
  robot(c, w, hh, f, me, again) { c.fillStyle = '#fff'; for (let x = w * .3; x < w * .72; x += 22) c.fillRect(x, hh * .87, 12, 5); flagAt(c, w * .8, hh * .92, f * .7, again); me(); },
  bugs(c, w, hh, f, me) { me(); drawGlitch(c, 0, w * .76, hh * .92, f * .75, VALLEY.glitch[0], 0); },
  rush(c, w, hh, f, me) { drawGlitch(c, 3, w * .2, hh * .92, f * .7, VALLEY.glitch[3], 0); me(w * .68, .2); },
  match(c, w, hh, f, me) { me(); for (const [k, col] of [[0, '#1667e8'], [1, '#fff'], [2, '#1667e8']]) { c.save(); c.translate(w * .62 + k * f * .36, hh * .6); c.rotate((k - 1) * .1); c.fillStyle = '#0b2a5b'; c.beginPath(); c.roundRect(-f * .17, -f * .24, f * .34, f * .48, 6); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(-f * .15, -f * .22, f * .3, f * .44, 5); c.fill(); if (k === 1) { c.fillStyle = '#0b2a5b'; c.font = `700 ${f * .13}px monospace`; c.textAlign = 'center'; c.fillText('{ }', 0, f * .04); } c.restore(); } },
  storm(c, w, hh, f, me) { me(); [[.56, .42, 1], [.72, .62, 2], [.88, .4, 4]].forEach(([x, y, k]) => drawGlitch(c, k, w * x, hh * y, f * .42, VALLEY.glitch[k], 0)); },
  gate(c, w, hh, f, me) { gateAt(c, w * .74, hh * .95, f * .8); c.fillStyle = '#ffd257'; c.beginPath(); c.roundRect(w * .74 - f * .17, hh * .5, f * .34, f * .24, 6); c.fill(); c.fillStyle = '#0b2a5b'; c.font = `700 ${f * .18}px "Space Grotesk", sans-serif`; c.textAlign = 'center'; c.fillText('?', w * .74, hh * .5 + f * .185); me(); },
  planks(c, w, hh, f, me) { const x = w * .48; c.fillStyle = VALLEY.look.water; c.fillRect(x, hh * .6, w * .44, hh * .4); c.fillStyle = VALLEY.look.plank; [.3, .75, .5, 1].forEach((n, i) => { c.beginPath(); c.roundRect(x + 8 + i * w * .105, hh * .92 - n * f * .5, w * .085, n * f * .5, 4); c.fill(); }); me(); },
  echo(c, w, hh, f, me, again) { drawPerson(c, w * .76, hh * .92, f, { face: '🦉', shirt: VALLEY.people[4].c, ready: again }); ['#ff4fa3', '#ffd257', '#20d3c2'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(w * (.43 + i * .075), hh * (.5 - (i % 2) * .16), f * .06, 0, 7); c.fill(); }); me(); },
};
const gameCover = (id, height = 120) => gameView(height, (c, w, hh, now, again) => { meadow(c, w, hh, id.length * 31); const f = hh * .78; COVERS[id](c, w, hh, f, (x = w * .2, step = 0) => drawPerson(c, x, hh * .92, f, { face: you(), shirt: HOODIE, step, side: step ? 1 : 0, ready: again }), again); }).el;

/** The run in Output Rush: right answers put you further ahead of the glitch, wrong ones let it catch up. Only for show. */
function chase(ctx) {
  let gap = .5, want = .5, off = 0, last = 0; const still = reducedMotion();
  const v = gameView(110, (c, w, hh, now) => { const dt = Math.min(.05, (now - last) / 1000); last = now; gap += (want - gap) * Math.min(1, dt * 4); if (!still) { off += dt * 130; want = Math.max(.12, want - dt * .012); } meadow(c, w, hh, off); const x = Math.min(w - 50, w * .34 + gap * w * .55); drawGlitch(c, 3, w * .12, hh * .93, hh * .55, VALLEY.glitch[3], now); drawPerson(c, x, hh * .92, hh * .78, { face: you(), shirt: HOODIE, step: still ? 0 : now / 520 % 1, side: 1 }); }, true);
  ctx.cleanup(v.stop); return { el: v.el, said: good => { want = clamp(want + (good ? .16 : -.2), .12, 1); } };
}
/** The back of a card in Code Match: a glitch is sitting on the code. */
function glitchBack(k) { const el = h('canvas', { width: 160, height: 160 }); drawGlitch(el.getContext('2d'), k, 80, 146, 130, '#fff', 0, '#0c48ad'); return el; }

/** What Glitch Storm can ask: the questions of the lessons they've learned in this course. */
function stormPool(c) { return { own: learntLessons(c).flatMap(l => l.quiz).filter(w => Array.isArray(w.o) && w.o.length > 2 && w.o.every(o => typeof o === 'string')), gens: c === 'web' ? [] : rushGens(c) }; }
READY.storm = () => { const p = stormPool(Store.course); return p.own.length + p.gens.length * 3 >= 4; };

Object.assign(GAMES, {
  storm: {
    name: 'Glitch Storm', e: '👾', get how() { return `${courseById(Store.course).n}: glitches are dropping on you, and only one carries the right answer. Tap it before they land. You have three hearts.`; },
    play(ctx) {
      const c = Store.course, { own, gens } = stormPool(c), mine = sample(own, gens.length ? 6 : 12).map(w => Q.ready(w, null, c)), list = shuffle([...mine, ...Array.from({ length: gens.length ? 12 - mine.length : 0 }, () => Q.gen(one(gens)))]);
      let i = 0, left = 3, score = 0, raf = 0, wait = 0; ctx.cleanup(() => { cancelAnimationFrame(raf); clearTimeout(wait); });
      const status = () => ctx.status(`${hearts(left)} · ${i} of ${list.length}`), over = () => i >= list.length || !left;
      const end = () => ctx.end({ score, f: score / list.length, text: `You cleared ${plural(score, 'wave')} out of ${list.length}.` });
      function next() {
        if (over()) return end(); const q = list[i++], kinds = shuffle([0, 1, 2, 3, 4]); let done = false, y = 0, last = 0; status();
        const els = q.options.map((o, n) => { const pic = h('canvas', { width: 120, height: 110 }); drawGlitch(pic.getContext('2d'), kinds[n % 5], 60, 106, 96, VALLEY.glitch[kinds[n % 5]], 0); return h('button', { class: 'opt drop', onclick: () => pick(n) }, pic, h('span', {}, Quiz.label(o, q))); });
        const row = h('div', { class: 'drops' }, els), field = h('div', { class: 'storm-sky' }, row, h('div', { class: 'sky-me' }, portrait({ e: you(), c: HOODIE }, 76))), why = h('div', { class: 'after', 'aria-live': 'polite' });
        ctx.body.replaceChildren(h('h2', { class: 'q small' }, rich(q.q)), q.c ? codeView(q.c, q.lang) : '', field, why); ctx.body.scrollTop = 0;
        const secs = (q.c ? 28 : 20) - Math.min(6, i * .5), fall = now => { if (done) return; raf = requestAnimationFrame(fall); const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; y += dt / secs; row.style.transform = `translateY(${Math.min(1, y) * 90}px)`; if (y >= 1) pick(-1); };
        function pick(n) {
          if (done) return; done = true; cancelAnimationFrame(raf); const good = n >= 0 && q.options[n].right; Store.answer(q.key, !!good);
          els.forEach((el, k) => { el.disabled = true; if (q.options[k].right) el.classList.add(good ? 'zap' : 'good'); else if (k === n) el.classList.add('bad'); });
          if (good) { score++; Sound.play('right'); status(); wait = setTimeout(next, 750); return; }
          left--; Sound.play('wrong'); status(); const b = h('button', { class: 'btn', onclick: next }, over() ? 'Finish' : 'Next wave'); why.append(h('p', {}, h('b', {}, n < 0 ? 'They landed! ' : 'Not that one. '), rich(q.x)), b); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' });
        }
        raf = requestAnimationFrame(fall);
      }
      next();
    },
  },
  gate: {
    name: 'Gate Code', e: '🔐', how: 'A glitch locked three gates with secret numbers from 1 to 100. Guess, and the gate tells you if it’s higher or lower. You get 7 guesses for each gate.',
    play(ctx) {
      const GATES = 3, TRIES = 7; let g = 0, opened = 0, saved = 0, secret, lo, hi, used, at = 0, x = 0, open = false, busy = false, t = 0;
      const v = gameView(150, (c, w, hh) => { meadow(c, w, hh, g * 90); x += (at - x) * .12; gateAt(c, w * .84, hh * .95, hh * .72, open); drawPerson(c, w * (.12 + x * .6) + (open ? w * .1 : 0), hh * .92, hh * .74, { face: you(), shirt: HOODIE, side: 1, step: Math.abs(at - x) > .01 && !reducedMotion() ? performance.now() / 520 % 1 : 0 }); }, true); ctx.cleanup(() => { v.stop(); clearTimeout(t); });
      const line = h('div', { class: 'num-line', 'aria-hidden': 'true' }), said = h('p', { class: 'gate-said', 'aria-live': 'polite' }), inp = h('input', { class: 'field', type: 'number', min: '1', max: '100', inputmode: 'numeric', 'aria-label': 'Your guess, from 1 to 100' }), go = h('button', { class: 'btn' }, 'Try it'), form = h('form', { class: 'gate-form', novalidate: true, onsubmit(e) { e.preventDefault(); guess(); } }, inp, go);
      ctx.body.append(v.el, line, said, form);
      const draw = last => { line.replaceChildren(h('i', { style: `left:${lo - 1}%;width:${hi - lo + 1}%` }), ...(hi - lo < 12 ? [h('b', { style: `left:${clamp((lo + hi - 1) / 2, 3, 97)}%` }, lo === hi ? lo : `${lo} to ${hi}`)] : [h('b', { style: `left:${lo - 1}%` }, lo), h('b', { style: `left:${hi}%` }, hi)]), last ? h('u', { style: `left:${last - .5}%` }) : ''); ctx.status(`Gate ${g} of ${GATES} · ${plural(TRIES - used, 'guess', 'guesses')} left`); };
      function start() { if (g === GATES) return ctx.end({ score: opened * 10 + saved, f: opened / GATES, text: opened === GATES ? 'All three gates are open!' : `You opened ${opened} of ${GATES} gates.` }); g++; secret = Math.floor(Math.random() * 100) + 1; lo = 1; hi = 100; used = 0; at = x = 0; open = false; busy = false; inp.value = ''; inp.disabled = go.disabled = false; said.textContent = g === 1 ? 'What’s your first guess? Each answer rules numbers out, so pick one that rules out a lot.' : 'Next gate, new number.'; draw(); inp.focus({ preventScroll: true }); }
      function guess() {
        const n = Number(inp.value); if (busy) return; if (!Number.isInteger(n) || n < 1 || n > 100) { said.textContent = 'Type a whole number from 1 to 100.'; return; } if (n < lo || n > hi) { said.textContent = `It can’t be ${n}. You already know it’s from ${lo} to ${hi}.`; return; }
        used++; inp.value = ''; at = Math.min(1, used / TRIES);
        if (n === secret) { opened++; saved += TRIES - used; open = true; lo = hi = n; Sound.play('win'); said.textContent = `${n} is right! The gate opens after ${plural(used, 'guess', 'guesses')}.`; }
        else { Sound.play('tick'); if (n < secret) lo = n + 1; else hi = n - 1; said.textContent = `${n} is too ${n < secret ? 'low' : 'high'}. ${lo === hi ? `It has to be ${lo}!` : `It’s from ${lo} to ${hi}.`}`; if (used >= TRIES) { Sound.play('wrong'); said.textContent = `Out of guesses. It was ${secret}. Try the number in the middle each time: that rules out half of what’s left. Computers search like that too.`; } }
        draw(n); if (open || used >= TRIES) { busy = true; inp.disabled = go.disabled = true; const b = h('button', { type: 'button', class: 'btn', onclick() { b.remove(); form.hidden = false; start(); } }, g === GATES ? 'Finish' : 'Next gate'); form.hidden = true; form.after(b); b.focus({ preventScroll: true }); } else inp.focus({ preventScroll: true });
      }
      start();
    },
  },
  planks: {
    name: 'Plank Sort', e: '🔢', how: 'The bridge came back in the wrong order. Swap two planks at a time until they go from smallest to biggest, then walk across. Use as few swaps as you can.',
    play(ctx) {
      const SIZES = [4, 6, 8]; let round = 0, a = [], first = -1, swaps = 0, extra = 0, best = 0, walk = -1, done = false;
      const v = gameView(140, (c, w, hh) => {
        meadow(c, w, hh); const x0 = w * .22, W = w * .56; c.fillStyle = VALLEY.look.water; c.fillRect(x0, hh * .6, W, hh * .4); const n = a.length, pw = W / n; a.forEach((p, i) => { const ok = p === i + 1; c.fillStyle = ok ? VALLEY.look.plank : '#8a5a34'; c.beginPath(); c.roundRect(x0 + i * pw + 2, hh * .8 + (ok ? 0 : 9), pw - 4, hh * .12, 4); c.fill(); });
        if (walk >= 0) walk = Math.min(1, walk + (reducedMotion() ? 1 : .012)); const k = Math.max(0, walk); drawPerson(c, w * (.12 + k * .76), hh * .9, hh * .72, { face: you(), shirt: HOODIE, side: 1, step: k > 0 && k < 1 ? performance.now() / 520 % 1 : 0 });
      }, true); ctx.cleanup(v.stop);
      const row = h('div', { class: 'planks' }), note = h('p', { class: 'hint', 'aria-live': 'polite' }), foot = h('div', { class: 'row' }); ctx.body.append(v.el, row, note, foot);
      /** The fewest swaps that sort it. */
      const fewest = list => { const seen = new Set; let n = 0; list.forEach((_, i) => { if (seen.has(i)) return; let k = i, len = 0; while (!seen.has(k)) { seen.add(k); k = list[k] - 1; len++; } n += len - 1; }); return n; };
      const draw = () => { ctx.status(`Bridge ${round} of ${SIZES.length} · ${plural(swaps, 'swap')}`); row.replaceChildren(...a.map((p, i) => h('button', { class: 'plank' + (i === first ? ' on' : '') + (p === i + 1 ? ' ok' : ''), disabled: done, style: `--n:${p / a.length}`, 'aria-pressed': String(i === first), 'aria-label': `Plank ${p}, in place ${i + 1}`, onclick: () => tap(i) }, h('b', {}, p)))); };
      function start() { if (round === SIZES.length) { const score = Math.max(20, 100 - extra * 10); return ctx.end({ score, f: score / 100, text: extra ? `All three bridges are fixed, with ${plural(extra, 'extra swap')}.` : 'All three bridges are fixed, in the fewest swaps possible!' }); } const n = SIZES[round++]; do a = shuffle(Array.from({ length: n }, (_, i) => i + 1)); while (fewest(a) < n / 2); best = fewest(a); swaps = 0; first = -1; walk = -1; done = false; foot.replaceChildren(); note.textContent = `Tap two planks to swap them. It can be done in ${best}.`; draw(); }
      function tap(i) {
        if (done) return; if (first < 0 || first === i) { first = first === i ? -1 : i; Sound.play('tap'); draw(); row.children[i].focus({ preventScroll: true }); return; }
        [a[first], a[i]] = [a[i], a[first]]; first = -1; swaps++; Sound.play('pop'); done = a.every((p, k) => p === k + 1); draw(); if (!done) { row.children[i].focus({ preventScroll: true }); return; }
        extra += swaps - best; walk = 0; Sound.play('win'); note.textContent = swaps === best ? `Sorted in ${best}, the fewest possible!` : `Sorted in ${swaps}. It could be done in ${best}: try to put a plank in its final place with every swap.`; const b = h('button', { class: 'btn', onclick: start }, round === SIZES.length ? 'Finish' : 'Next bridge'); foot.replaceChildren(b); b.focus({ preventScroll: true });
      }
      start();
    },
  },
  echo: {
    name: 'Echo’s Tune', e: '🦉', how: 'Echo’s robots forgot their song. Watch and listen, then play the notes back in the same order. The tune gets one note longer each time. You can miss once.',
    play(ctx) {
      const NOTES = [262, 330, 392, 523]; let tune = [], at = 0, turn = false, spare = 1, timer = [];
      const later = (f, ms) => timer.push(setTimeout(f, ms)), clear = () => { timer.forEach(clearTimeout); timer = []; Sound.hush(); }; ctx.cleanup(clear);
      const pads = NOTES.map((_, i) => h('button', { class: 'pad-note n' + i, 'aria-label': `Note ${i + 1}`, onclick: () => press(i) }, i + 1)), note = h('p', { class: 'gate-said', 'aria-live': 'polite' }), who = h('div', { class: 'duet' }, portrait(VALLEY.people[4], 92), h('div', {}, h('b', {}, 'Echo'), note), portrait({ e: you(), c: HOODIE }, 92)); ctx.body.append(who, h('div', { class: 'pads' }, pads));
      const flash = i => { pads[i].classList.add('on'); Sound.beep(NOTES[i]); later(() => pads[i].classList.remove('on'), 330); }, ready = on => { turn = on; pads.forEach(p => { p.disabled = !on; }); who.classList.toggle('mine', on); };
      const show = () => ctx.status(`${plural(tune.length, 'note')} · ${spare ? '1 miss left' : 'no misses left'}`), gap = () => Math.max(420, 640 - tune.length * 18);
      function sing(text) { ready(false); at = 0; show(); note.textContent = text; tune.forEach((n, k) => later(() => flash(n), 900 + k * gap())); later(() => { ready(true); note.textContent = 'Your turn!'; }, 900 + tune.length * gap()); }
      function more(text) { let n; do n = Math.floor(Math.random() * 4); while (tune.length > 1 && n === tune.at(-1) && n === tune.at(-2)); tune.push(n); sing(text); }
      function press(i) {
        if (!turn) return; flash(i); if (i === tune[at]) { at++; if (at === tune.length) { ready(false); later(() => more('Yes! One more note. Listen...'), 700); } return; }
        ready(false); Sound.play('wrong'); if (spare) { spare = 0; later(() => sing('Not quite. Here it is again...'), 900); return; }
        const score = tune.length - 1; later(() => ctx.end({ score, f: Math.min(1, score / 9), text: score > 1 ? `You played a tune of ${score} notes. A program is like that too: every step, in order, every time.` : 'The first tune is the hardest. Try it again!' }), 900);
      }
      tune.push(Math.floor(Math.random() * 4)); more('Listen...');
    },
  },
});
