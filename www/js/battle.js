// Glitch battles. A battle is a real quiz (or real code challenges) with the fight drawn above it: every right answer
// is a hit. After a miss the glitch blocks, you see the answer and why, and a question like it comes back at the end.

/** Glitches are little pixel monsters. Only the left half is written down (the last column is the middle). # body, o eye, x dark, - see-through */
const GLITCHES = [
  ['-#----', '--#---', '-#####', '######', '#oo###', '#ox###', '######', '###xxx', '-#####', '-##-##', '##----'],
  ['----##', '--####', '-#####', '##oo##', '##xo##', '######', '#-####', '#-#xxx', '--####', '--#-#-', '-##-##'],
  ['##----', '###---', '-#####', '-#oo##', '-#xo##', '-#####', '######', '#-#x#x', '#-####', '--##--', '-###--'],
  ['---#--', '#--###', '##-###', '-#####', '-ooo##', '-oxo##', '-#####', '-##xx#', '--####', '-##-#-', '-#--##'],
  ['--##--', '-####-', '######', '#o#o##', '#x#x##', '######', '##x#x#', '###x#x', '-#####', '#-#-##', '#-#--#'],
  ['w--w--', 'ww-www', 'wwwwww', '-#####', '######', '#ooo##', '#oxx##', '######', '###xxx', '##xwxw', '###xxx', '-#####', '##-##-', '##-###'],
  ['######', '#----#', '#-####', '######', '#oo###', '#xo###', '######', '##xxxx', '######', '-##-##', '-##---'],
  ['#--##-', '##-###', '-#####', '##ooo#', '##xoo#', '#--###', '######', '-#xx##', '-###xx', '##-###', '#---##'],
  ['---###', '--####', '-###--', '-##oo#', '--#ox#', '--####', '######', '#-##xx', '--####', '---###', '----##'],
  ['-####-', '##--##', '#-####', '#-#oo#', '#-#xo#', '##-###', '-#####', '--#x#x', '#-####', '######', '-#-#-#'],
  ['w-w-w-', 'wwwwww', '-#####', '######', '#oo#oo', '#ox#ox', '######', '#xxxxx', '#wxwxw', '#xxxxx', '######', '##-##-', '#--#--', '##-##-'],
];
/** Draws glitch number k with its feet at x, y. It shakes and tears a bit, like a broken picture. t: time in ms */
function drawGlitch(c, k, x, y, size, color, t, dark = '#1a1030') {
  const rows = GLITCHES[k], n = rows.length, w = rows[0].length * 2 - 1, px = size / Math.max(n, w), still = reducedMotion(), tear = !still && Math.floor(t / 130) % 9 === k % 9 ? Math.floor(t / 130) % n : -1;
  const pic = (dx, tint) => rows.forEach((r, j) => { for (let i = 0; i < w; i++) { const ch = r[i < r.length ? i : w - 1 - i]; if (ch === '-') continue; c.fillStyle = tint || { '#': color, o: '#fff', x: dark, w: '#ffd257' }[ch]; c.fillRect(x - w * px / 2 + i * px + dx + (j === tear ? px * 1.5 : 0), y - (n - j) * px, px + .6, px + .6); } });
  if (!still) { c.save(); c.globalAlpha = .35; pic(-px * .5, '#20e0ff'); pic(px * .5, '#ff2ea6'); c.restore(); } pic(0);
}
/** A person in a hoodie, with an icon for a head. step: 0 to 1 while walking. side: which way they face. ready: runs when the head has loaded */
function drawPerson(c, x, y, s, { face, shirt, step = 0, side = 0, ready }) {
  const swing = Math.sin(step * Math.PI * 2) * s * .07, up = Math.abs(Math.sin(step * Math.PI * 2)) * s * .025, box = (X, Y, w, hh, r, color) => { c.fillStyle = color; c.beginPath(); c.roundRect(X, Y, w, hh, r); c.fill(); }, dark = 'rgba(8, 16, 44, .22)';
  c.fillStyle = 'rgba(10, 20, 50, .2)'; c.beginPath(); c.ellipse(x, y, s * .24, s * .07, 0, 0, 7); c.fill();
  for (const d of [-1, 1]) { const lift = Math.max(0, d * swing); box(x + d * s * .085 - s * .065, y - s * .32 - lift, s * .13, s * .28, s * .03, '#27324f'); box(x + d * s * .085 - s * .075 + side * s * .015, y - s * .07 - lift, s * .15, s * .07, s * .03, '#eef3fb'); }
  const top = y - s * .64 - up; for (const d of [-1, 1]) { box(x + d * s * .215 - s * .05, top + s * .04 + d * swing * .7, s * .1, s * .27, s * .05, shirt); box(x + d * s * .215 - s * .05, top + s * .04 + d * swing * .7, s * .1, s * .27, s * .05, dark); }
  box(x - s * .185, top, s * .37, s * .37, s * .08, shirt); box(x, top, s * .185, s * .37, [0, s * .08, s * .08, 0], 'rgba(8, 16, 44, .12)'); box(x - s * .11, top + s * .22, s * .22, s * .1, s * .03, dark);
  c.fillStyle = shirt; c.beginPath(); c.ellipse(x, top + s * .03, s * .21, s * .09, 0, 0, 7); c.fill(); c.fillStyle = dark; c.fill(); for (const d of [-1, 1]) box(x + d * s * .05 - s * .01, top + s * .1, s * .02, s * .09, s * .01, '#fff');
  c.save(); c.translate(x + side * s * .02, y - s * .83 - up); drawIcon(c, face, 0, 0, s * .5, ready); c.restore();
}
/** A small picture of a person, for talking. */
function portrait(p, size = 84) { const el = h('canvas', { class: 'portrait', 'aria-hidden': 'true', width: size * 2, height: size * 2, style: `width:${size}px;height:${size}px` }), c = el.getContext('2d'), draw = () => { c.clearRect(0, 0, size * 2, size * 2); drawPerson(c, size, size * 3.35, size * 3, { face: p.e, shirt: p.c, ready: draw }); }; draw(); return el; }

const Battle = (() => {
  /** The fight: you on the left, the glitch on the right. set(left) is how much of the glitch is left, from 1 to 0. */
  function scene(theme, k, power) {
    const L = theme.look, hero = h('canvas', { width: 220, height: 240 }), foe = h('canvas', { width: 300, height: 260 }), hp = h('i'), shot = h('span', { class: 'shot' }, power), note = h('b', { class: 'hit-note' });
    const el = h('div', { class: 'fight', 'aria-hidden': 'true', style: `--sky1:${L.sky[0]};--sky2:${L.sky[1]};--ground:${L.ground[0]};--edge:${L.tuft}` }, h('span', { class: 'fight-me' }, hero), shot, note, h('span', { class: 'fight-foe' }, foe), h('div', { class: 'foe-bar' }, h('b', {}, theme.foes[k]), h('span', {}, hp)));
    const hc = hero.getContext('2d'), fc = foe.getContext('2d');
    const draw = () => { hc.clearRect(0, 0, 220, 240); drawPerson(hc, 110, 226, 190, { face: FACES[Store.me().face], shirt: '#1667e8' }); fc.clearRect(0, 0, 300, 260); drawGlitch(fc, theme.sprites[k], 150, 250, k === theme.foes.length - 1 ? 250 : 200, theme.glitch[k], performance.now()); };
    draw(); let was = false; const timer = setInterval(() => { if (el.isConnected) was = true; else if (was) return clearInterval(timer); draw(); }, 130); hp.style.width = '100%';
    const act = (cls, text) => { el.classList.remove('hit', 'miss', 'gone'); void el.offsetWidth; note.textContent = text; el.classList.add(cls); };
    return { el, stop: () => clearInterval(timer), set: v => { hp.style.width = clamp(v, 0, 1) * 100 + '%'; }, hit: n => act('hit', n >= 3 ? `${n} in a row!` : one(['Bam!', 'Pow!', 'Zap!', 'Boom!'])), miss: () => act('miss', 'Blocked!'), gone: () => act('gone', 'Gone!') };
  }
  /** A battle with questions. finish gets the same result as a quiz. */
  function quiz(stage, theme, k, questions, power, finish) {
    const f = scene(theme, k, power); let row = 0; stage.body.append(f.el); stage.body.classList.add('fighting');
    Quiz.run(stage, questions, r => { f.stop(); finish(r); }, (good, left) => { f.set(left / questions.length); row = good ? row + 1 : 0; if (good) f.hit(row); else f.miss(); });
  }
  return { scene, quiz };
})();
