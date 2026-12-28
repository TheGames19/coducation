// Turns a question someone missed into a slightly different one, so the answer can't just be remembered.
//   Idea questions: a second version from data/twins-*.js.      Fresh questions (GENS): made again with new numbers.
//   "What does this output?": new words and numbers in the code. We run it, so the right answer is always right.
//   Bugs: new words, and the bug is on another line.            Put in order: "Which one comes first / last / next?"
const Twist = (() => {
  const POOL = 'fox owl bee ant hen kiwi frog moon lamp taco drum kite plum wolf tiger panda robot pizza lemon piano otter rocket banjo dragon cookie turtle guitar castle'.split(' '), LETTERS = 'bcdefghjkmnpqrstuvwyz'.split('');
  const flat = c => (typeof c === 'string' ? c : JSON.stringify(c)), REAL = /addEventListener|querySelector|turtle|pen\.|prompt|event\./; // here the words mean something, so they have to stay
  const BRANCH = /\b(if|elif|else|while|filter)\b|&&|\|\||\?\?|\band\b|\bor\b/, COUNT = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|first|second|third|last|once|twice|both|half|double|even|odd|big|bigger|biggest|small|smaller|smallest|more|less|true|false)\b/i;

  /** Decides what each word and number turns into. The same one always turns into the same thing. */
  function maker({ words, shift, anyLength, stay = new Set() }) {
    const map = new Map(), used = new Set(), numbers = new Map(); let nums = 0;
    const word = w => {
      if (!words || /^(true|false|none|null)$/i.test(w)) return w; const low = w.toLowerCase(); if (stay.has(low)) return w;
      if (!map.has(low)) { const free = (low.length === 1 ? LETTERS : POOL).filter(x => x !== low && !used.has(x)), same = free.filter(x => x.length === low.length), to = low.length === 2 ? one(['yo', 'um', 'ox', 'ha'].filter(x => x !== low && !used.has(x))) || low : /^(.)\1+$/.test(low) ? one(LETTERS.filter(x => !used.has(x))).repeat(low.length) : one(!anyLength && same.length ? same : free) || low; map.set(low, to); used.add(to); }
      const to = map.get(low); return w === low ? to : w === w.toUpperCase() && w.length > 1 ? to.toUpperCase() : /^[A-Z]/.test(w) ? to[0].toUpperCase() + to.slice(1) : to;
    };
    const num = s => { const n = Number(s); if (!shift || n < 2 || !Number.isInteger(n)) return s; nums++; const to = String(Math.max(2, n + (n >= 10 && n % 5 === 0 ? shift * 5 : shift))); numbers.set(s, to); return to; };
    /** What's between quotes: one word, one number, or letters with something in between (a-b-c). Whole sentences stay. */
    const text = s => (/^\d+$/.test(s) ? num(s) : /^\W*[A-Za-z]+\W*$/.test(s) || /^[A-Za-z]([^A-Za-z0-9\s{}][A-Za-z])+$/.test(s) ? s.replace(/[A-Za-z]+/g, word) : s);
    return { map, numbers, word, num, text, get nums() { return nums; } };
  }
  /** Names of variables and such. A word that's also a name has to stay: "snack" and snack is the whole point of some questions. */
  const names = c => new Set(typeof c === 'string' ? (c.replace(/(["'`])(?:(?!\1)[^\\\n])*\1|(\/\/|#).*/g, ' ').match(/[A-Za-z]\w*/g) || []).map(x => x.toLowerCase()) : [...flat(c).matchAll(/"v":"(\w+)"/g)].map(x => x[1].toLowerCase()));
  /** New words and numbers in typed code. Comments, names and `${ }` stay. */
  function typed(code, m) {
    return code.replace(/(["'])((?:(?!\1)[^\\\n])*)\1|`[^`]*`|(\/\/|#).*|([*/%]\s*)?(?<![\w.$])(\d+)(?![\w.])/g, (all, quote, inside, note, op, n, at) => {
      if (quote) return quote + (/^f$/i.test(code[at - 1] || '') && /\{/.test(inside) ? inside : m.text(inside)) + quote; if (all[0] === '`' || note) return all;
      return op && /[A-Za-z_)\]]\s*$/.test(code.slice(0, at)) ? all : (op || '') + m.num(n); // n * 2 stays n * 2, because a function may be called double
    });
  }
  /** The same for blocks. */
  function blocks(list, m) {
    const val = v => (typeof v === 'number' ? Number(m.num(String(v))) : typeof v === 'string' ? m.text(v) : Array.isArray(v) ? step(v) : v);
    const step = b => { const s = Blocks.SPEC[b[0]]; return [b[0], ...s.a.map((k, i) => (k === 'body' ? (b[i + 1] || []).map(step) : ['val', 'num', 'bool'].includes(k) ? val(b[i + 1]) : b[i + 1]))]; };
    return list.map(step);
  }
  async function output(code, lang) {
    const r = await Runner.check(lang === 'blocks' ? Blocks.js(code) : code, { lang, in: [], frames: 30 }); return r.error ? 'An error' : r.lines.length ? r.lines.join(' then ') : 'nothing';
  }

  // Wrong answers should be real mistakes. If 5 was wrong because it's 9 - 4, we do the same sum with the new numbers.
  const SUMS = [(a, b) => a + b, (a, b) => a - b, (a, b) => b - a, (a, b) => a * b, (a, b) => `${a}${b}`, (a, b) => `${a} ${b}`, a => a, a => a + 1, a => a - 1, a => a * a, a => a * 2];
  const digits = c => (flat(c).match(/\d+/g) || []).map(Number);
  function sums(wrong, was, now) { const out = []; for (let i = 0; i < was.length; i++) for (let j = 0; j < was.length; j++) for (const f of SUMS) if (i !== j || f.length === 1) if (String(f(was[i], was[j])) === wrong) out.push(String(f(now[i], now[j]))); return out; }
  function wrongOnes(w, right, code, m) {
    const mapped = w.o.map(o => o.split(' then ').map(l => l.replace(/[A-Za-z]+/g, x => (m.map.has(x.toLowerCase()) && !/^(nothing|an|error)$/i.test(o) ? m.word(x) : x))).join(' then ')), was = digits(w.c), now = digits(code);
    const lines = right.split(' then '), bump = d => right.replace(/\d+/g, n => Math.max(0, Number(n) + d)), out = [];
    const add = x => { if (x !== right && x !== '' && !out.includes(x) && out.length < 3) out.push(x); };
    if (mapped.includes(right)) mapped.filter(o => !m.nums || !/\d/.test(o)).forEach(add); // the new answer was already one of the choices
    for (const o of mapped.slice(1)) if (!m.nums || !/\d/.test(o)) add(o);
    if (was.length === now.length) for (const o of w.o.slice(1)) sums(o, was, now).slice(0, 1).forEach(add);
    if (/^(true|false)$/i.test(right)) add(right[0] === right[0].toUpperCase() ? (right === 'True' ? 'False' : 'True') : right === 'true' ? 'false' : 'true');
    if (lines.length > 1) { add(lines.slice().reverse().join(' then ')); add(lines.slice(0, -1).join(' then ')); add(lines.slice(1).join(' then ')); }
    if (/\d/.test(right)) for (const d of shuffle([1, -1, 2, 10])) add(bump(d));
    add('An error'); add('nothing'); return out;
  }
  /** "10 + 5 is 15" with the new numbers, but only if the sum is still right. */
  function redo(s, w, right, m) {
    const t = s.replace(/\d+/g, n => m.numbers.get(n) || (n === w.o[0] ? right : n)), sum = t.match(/^(?:And |Then |So )?([\d\s+*×/÷().-]*\d[\s)]*)(?:is|=) (\d+)\.$/); if (!sum) return s;
    try { return new Function(`return ${sum[1].replace(/×/g, '*').replace(/÷/g, '/')}`)() === Number(sum[2]) ? t : s; } catch (_) { return s; }
  }
  /** Keeps the parts of the explanation that are still true. */
  function why(w, right, m) {
    const keep = w.x.split(/(?<=[.!?])\s+/);
    const ok = keep.map(s => [redo(s, w, right, m), s]).filter(([s, old]) => (!m.nums || s !== old || !COUNT.test(s)) && ![...m.map.keys()].some(k => k.length < 3 && new RegExp(`(^|[^A-Za-z])${k}([^A-Za-z]|$)`, 'i').test(s))).map(([s]) => s.replace(/[A-Za-z]+/g, x => (m.map.has(x.toLowerCase()) ? m.word(x) : x)));
    return ok.length === keep.length ? ok.join(' ') : [...ok, `Go through it one ${w.lang === 'blocks' ? 'block' : 'line'} at a time, and you get ${right.split(' then ').join(', then ')}.`].join(' ');
  }
  async function program(w, lang) {
    const src = flat(w.c), stay = names(w.c), branch = lang === 'blocks' ? /"(if|ifelse|until)"/.test(src) : BRANCH.test(src), yes = /^(true|false)$/i.test(w.o[0]);
    for (let n = 0; n < 14; n++) {
      const m = maker({ words: true, shift: branch && n < 5 ? 0 : one([1, 2, 3, 4]), anyLength: n > 3, stay }), code = lang === 'blocks' ? blocks(w.c, m) : typed(w.c, m); if (flat(code) === src) continue;
      const right = await output(code, lang); if ((right === 'An error') !== (w.o[0] === 'An error') || (right === 'nothing') !== (w.o[0] === 'nothing')) continue;
      if (right === w.o[0] && !yes && !/^(nothing|An error)$/.test(right)) continue; if (right.length > w.o[0].length + 25 || /\.\d{3}/.test(right)) continue;
      const bad = wrongOnes(w, right, code, m); if (bad.length < 3) continue;
      return { ...w, c: code, o: [right, ...bad], x: why({ ...w, lang }, right, m) };
    }
    return null;
  }
  const NOTE = { js: '// My program', py: '# My program', html: '<!-- My page -->', css: '/* My style */' };
  function bug(w, lang) {
    const kind = isWeb(lang) ? webKind(w.c) : lang, m = maker({ words: !isWeb(lang) && !REAL.test(w.c), shift: 0, stay: names(w.c) });
    return { ...w, c: NOTE[kind] + '\n' + typed(w.c, m), fix: typed(w.fix, m), line: w.line + 1, x: w.x.replace(/[A-Za-z]{3,}/g, x => (m.map.has(x.toLowerCase()) ? m.word(x) : x)) };
  }
  function order(w, lang) {
    const all = w.i, label = t => (lang === 'blocks' && /^say /.test(t) ? [['say', t.slice(4)]] : t), n = all.length, ask = (q, right, rest, c) => ({ t: 'mc', q, o: [right, ...[...new Set(rest)].filter(x => x !== right).slice(0, 3)].map(label), x: w.x, c });
    const k = one(all.map((_, i) => i).filter(i => i > 0 && i < n && all.indexOf(all[i - 1]) === i - 1)), kinds = [() => ask(`${w.q} Which one comes **first**?`, all[0], all.slice(1)), () => ask(`${w.q} Which one comes **last**?`, all[n - 1], all.slice(0, -1).reverse())];
    if (n > 3 && lang !== 'blocks') kinds.push(() => ask('Which one comes right after this?', all[k], shuffle(all.filter((_, i) => i !== k && i !== k - 1)), all[k - 1])); return one(kinds)();
  }

  /** w: the question as it's written in the lesson. Gives a new one, or null if there's no other way to ask it. */
  async function make(w, lang, twin) {
    if (w.t === 'bug') return bug(w, lang); if (w.t === 'order') return order(w, lang); if (twin) return { t: 'mc', q: twin[0], o: twin[1], x: twin[2], c: twin[3] };
    return w.run ? program(w, lang) : null;
  }
  return { make, output };
})();
