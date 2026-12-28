// Block coding. A block program is plain data: a list of blocks like
//   ['say', 'Hi'], ['repeat', 3, [ ... ]], ['set', 'score', ['+', { v: 'score' }, 1]]
// SPEC describes every block once. The drag-and-drop editor (Blockly), the block pictures in
// quizzes (drawn by Blockly too, so they look just the same) and the JavaScript and Python behind the blocks are all made from it.
const Blocks = (() => {
  const COLORS = ['red', 'orange', 'gold', 'yellow', 'green', 'teal', 'skyblue', 'blue', 'navy', 'purple', 'pink', 'brown', 'gray', 'black', 'white'], KEYS = ['left', 'right', 'up', 'down', 'space'];
  // t: words, %n = argument n. a: kinds of argument. d: starting values. out: it's a value, not a step.
  const SPEC = {
    say: { c: 'talk', t: 'say %1', a: ['val'], d: ['Hello!'] }, ask: { c: 'talk', t: 'ask %1', a: ['val'], d: ['What is your name?'], out: 1 }, asknum: { c: 'talk', t: 'ask for a number %1', a: ['val'], d: ['How old are you?'], out: 1 }, beep: { c: 'talk', t: 'beep %1', a: ['num'], d: [600] },
    clear: { c: 'draw', t: 'paint the stage %1', a: ['color'], d: ['skyblue'] }, circle: { c: 'draw', t: 'circle x %1 y %2 size %3 %4', a: ['num', 'num', 'num', 'color'], d: [200, 150, 40, 'red'] }, box: { c: 'draw', t: 'box x %1 y %2 wide %3 tall %4 %5', a: ['num', 'num', 'num', 'num', 'color'], d: [100, 100, 80, 50, 'green'] }, stamp: { c: 'draw', t: 'stamp %1 x %2 y %3 size %4', a: ['val', 'num', 'num', 'num'], d: ['🚀', 200, 150, 60] },
    wait: { c: 'loop', t: 'wait %1 seconds', a: ['num'], d: [1] }, repeat: { c: 'loop', t: 'repeat %1 times %2', a: ['num', 'body'], d: [3, []] }, count: { c: 'loop', t: 'count %1 from %2 to %3 %4', a: ['var', 'num', 'num', 'body'], d: ['n', 1, 5, []] }, until: { c: 'loop', t: 'repeat until %1 %2', a: ['bool', 'body'], d: [null, []] }, forever: { c: 'loop', t: 'forever %1', a: ['body'], d: [[]], end: 1 }, stop: { c: 'loop', t: 'stop the program', a: [], d: [], end: 1 },
    if: { c: 'logic', t: 'if %1 %2', a: ['bool', 'body'], d: [null, []] }, ifelse: { c: 'logic', t: 'if %1 %2 else %3', a: ['bool', 'body', 'body'], d: [null, [], []] },
    '=': { c: 'logic', t: '%1 = %2', a: ['val', 'val'], d: ['', ''], out: 2 }, '<': { c: 'logic', t: '%1 < %2', a: ['num', 'num'], d: [1, 10], out: 2 }, '>': { c: 'logic', t: '%1 > %2', a: ['num', 'num'], d: [1, 10], out: 2 }, and: { c: 'logic', t: '%1 and %2', a: ['bool', 'bool'], d: [null, null], out: 2 }, or: { c: 'logic', t: '%1 or %2', a: ['bool', 'bool'], d: [null, null], out: 2 }, not: { c: 'logic', t: 'not %1', a: ['bool'], d: [null], out: 2 }, key: { c: 'logic', t: '%1 key held?', a: ['key'], d: ['left'], out: 2 },
    set: { c: 'vars', t: 'set %1 to %2', a: ['var', 'val'], d: ['score', '0'] }, change: { c: 'vars', t: 'change %1 by %2', a: ['var', 'num'], d: ['score', 1] },
    '+': { c: 'math', t: '%1 + %2', a: ['num', 'num'], d: [1, 1], out: 1 }, '-': { c: 'math', t: '%1 − %2', a: ['num', 'num'], d: [5, 1], out: 1 }, '*': { c: 'math', t: '%1 × %2', a: ['num', 'num'], d: [2, 2], out: 1 }, '/': { c: 'math', t: '%1 ÷ %2', a: ['num', 'num'], d: [10, 2], out: 1 }, random: { c: 'math', t: 'random %1 to %2', a: ['num', 'num'], d: [1, 6], out: 1 }, join: { c: 'math', t: 'join %1 %2', a: ['val', 'val'], d: ['Hi ', 'there'], out: 1 },
  };
  const INK = { go: '#0f4fb8', talk: '#1667e8', draw: '#7c3aed', loop: '#b45309', logic: '#15803d', vars: '#be3455', math: '#0e7490' };
  const isVar = e => e && typeof e === 'object' && !Array.isArray(e);
  /** A program can be a list of steps, or { go, loose, vars } saved by the editor, as an object or as text. */
  function read(code) {
    let p = code; if (typeof p === 'string') { try { p = JSON.parse(p); } catch (_) { p = []; } }
    return Array.isArray(p) ? { go: p, loose: [], vars: [] } : { go: Array.isArray(p?.go) ? p.go : [], loose: Array.isArray(p?.loose) ? p.loose : [], vars: Array.isArray(p?.vars) ? p.vars : [] };
  }

  // ── Turning blocks into code ──
  const TAKEN = new Set('say ask wait random pick clear circle box line write beep everyFrame onKey onTap stop keys let const if else for while function return new class var this true false null await async print input int str def global import from time range and or not in is every_frame is_pressed None True False'.split(' '));
  const ident = n => { let s = String(n).trim().replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^(?=\d)/, '_') || 'x'; if (TAKEN.has(s)) s += '_'; return s; };
  const numeric = v => typeof v === 'number' || (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v)));
  /** Every variable a block touches, itself and inside. */
  function names(b, out = []) { if (isVar(b)) out.push(b.v); else if (Array.isArray(b)) { if (['set', 'change', 'count'].includes(b[0])) out.push(b[1]); b.forEach(x => typeof x === 'object' && x && names(x, out)); } return out; }
  const uses = (b, kinds) => Array.isArray(b) && (kinds.includes(b[0]) || b.some(x => uses(x, kinds)));
  const FLIP = { '<': '>=', '>': '<=' };
  function toCode(code, py) {
    const steps = read(code).go, all = [...new Set(names(steps))], known = new Set(), lines = []; const text = v => JSON.stringify(String(v));
    const same = py ? '==' : '===', diff = py ? '!=' : '!==', no = py ? 'False' : 'false', AND = py ? 'and' : '&&', OR = py ? 'or' : '||', NOT = py ? 'not ' : '!';
    const wordy = e => typeof e === 'string' || (Array.isArray(e) && ['join', 'ask'].includes(e[0]));
    /** in: written inside another sum, so it may need brackets */
    function ex(e, inside) {
      if (e == null) return no; if (typeof e === 'number') return String(e); if (typeof e === 'boolean') return py ? (e ? 'True' : 'False') : String(e); if (typeof e === 'string') return text(e); if (isVar(e)) return ident(e.v);
      const [k, a, b] = e, br = s => (inside ? `(${s})` : s), num = x => (numeric(x) ? String(Number(x)) : ex(x, true));
      if ('+-*/'.includes(k)) return br(`${num(a)} ${k} ${num(b)}`); if (k === '<' || k === '>') return br(`${num(a)} ${k} ${num(b)}`);
      if (k === '=') { const l = numeric(a) ? num(a) : ex(a, true), r = numeric(b) ? num(b) : ex(b, true); return br(`${l} ${same} ${r}`); }
      if (k === 'and' || k === 'or') return br(`${ex(a, true)} ${k === 'and' ? AND : OR} ${ex(b, true)}`); if (k === 'not') return `${NOT}${ex(a, true)}`; if (k === 'key') return py ? `is_pressed("${a}")` : `keys.${a}`;
      if (k === 'random') return `${py ? 'random.randint' : 'random'}(${num(a)}, ${num(b)})`; if (k === 'ask') return py ? `input(${ex(a)})` : `await prompt(${ex(a)})`; if (k === 'asknum') return py ? `int(input(${ex(a)}))` : `Number(await prompt(${ex(a)}))`;
      if (k === 'join') { const s = x => (py ? (wordy(x) ? ex(x) : `str(${ex(x)})`) : ex(x, !(Array.isArray(x) && x[0] === 'join'))); return br(`${!py && !wordy(a) && !wordy(b) ? '"" + ' : ''}${s(a)} + ${s(b)}`); }
      return no;
    }
    const nope = c => { if (Array.isArray(c)) { if (FLIP[c[0]]) return ex([c[0], c[1], c[2]]).replace(` ${c[0]} `, ` ${FLIP[c[0]]} `); if (c[0] === '=') return ex(c).replace(` ${same} `, ` ${diff} `); if (c[0] === 'not') return ex(c[1]); } return c == null ? (py ? 'True' : 'true') : NOT + ex(c, true); };
    const n = v => (numeric(v) ? String(Number(v)) : ex(v)), put = (d, s) => lines.push((py ? '    ' : '  ').repeat(d) + s); let loops = 0;
    const block = (d, head, list, tail) => { put(d, head + (py ? ':' : ' {')); if (list && list.length) list.forEach(b => step(b, d + 1)); else if (py) put(d + 1, 'pass'); if (!py) put(d, '}' + (tail || '')); };
    function step(b, d) {
      const [k, a, c, e, f] = b, semi = py ? '' : ';';
      if (k === 'say') put(d, `${py ? 'print' : 'console.log'}(${ex(a)})${semi}`); else if (k === 'ask' || k === 'asknum') put(d, ex(b) + semi); else if (k === 'beep') put(d, `beep(${n(a)})${semi}`);
      else if (k === 'clear') put(d, `clear("${a}")${semi}`); else if (k === 'circle') put(d, `circle(${n(a)}, ${n(c)}, ${n(e)}, "${f}")${semi}`); else if (k === 'box') put(d, `box(${n(a)}, ${n(c)}, ${n(e)}, ${n(f)}, "${b[5]}")${semi}`); else if (k === 'stamp') put(d, `write(${ex(a)}, ${n(c)}, ${n(e)}, ${n(f)})${semi}`);
      else if (k === 'wait') put(d, py ? `time.sleep(${n(a)})` : `await wait(${n(a)});`); else if (k === 'stop') put(d, 'stop()' + semi);
      else if (k === 'set') { const v = ident(a), first = !known.has(v); known.add(v); put(d, `${first && !py ? 'let ' : ''}${v} = ${numeric(c) ? n(c) : ex(c)}${semi}`); }
      else if (k === 'change') { const neg = numeric(c) && Number(c) < 0; put(d, `${ident(a)} ${neg ? '-' : '+'}= ${neg ? -Number(c) : n(c)}${semi}`); }
      else if (k === 'repeat') { let v = ['i', 'j', 'k', 'm'][loops] || 'i' + loops; while (all.map(ident).includes(v)) v += '_'; loops++; block(d, py ? `for ${v} in range(${n(a)})` : `for (let ${v} = 0; ${v} < ${n(a)}; ${v}++)`, c); loops--; }
      else if (k === 'count') { const v = ident(a); block(d, py ? `for ${v} in range(${n(c)}, ${numeric(e) ? Number(e) + 1 : ex(e, true) + ' + 1'})` : `for (${known.has(v) ? '' : 'let '}${v} = ${n(c)}; ${v} <= ${n(e)}; ${v}++)`, f); }
      else if (k === 'until') block(d, py ? `while ${nope(a)}` : `while (${nope(a)})`, c); else if (k === 'if') block(d, py ? `if ${ex(a)}` : `if (${ex(a)})`, c);
      else if (k === 'ifelse') { block(d, py ? `if ${ex(a)}` : `if (${ex(a)})`, c); if (py) block(d, 'else', e); else { lines[lines.length - 1] += ' else {'; e.forEach(x => step(x, d + 1)); put(d, '}'); } }
      else if (k === 'forever') { if (py) { put(d, 'def forever():'); const g = [...new Set(names(a.filter(Array.isArray)))].filter(v => changes(a, v)).map(ident); if (g.length) put(d + 1, 'global ' + g.join(', ')); if (a.length) a.forEach(x => step(x, d + 1)); else put(d + 1, 'pass'); put(d, 'every_frame(forever)'); } else block(d, `everyFrame(${uses(a, ['wait', 'ask', 'asknum']) ? 'async ' : ''}() =>`, a, ');'); }
    }
    const changes = (l, v) => Array.isArray(l) && ((['set', 'change', 'count'].includes(l[0]) && l[1] === v) || l.some(x => changes(x, v)));
    // A variable is made where it's first set. If that's inside something else, it's made at the top.
    for (const v of all) {
      const at = steps.findIndex(b => names(b).includes(v)), b = steps[at]; const only = !steps.some((x, i) => i !== at && names(x).includes(v));
      if (b[0] === 'set' && b[1] === v && !names(b[2] ?? 0).includes(v)) continue; if (b[0] === 'count' && b[1] === v && only) continue;
      put(0, `${py ? '' : 'let '}${ident(v)} = 0${py ? '' : ';'}`); known.add(ident(v));
    }
    steps.forEach(b => step(b, 0));
    if (py) { const top = [uses(steps, ['random']) && 'import random', uses(steps, ['wait']) && 'import time'].filter(Boolean); if (top.length) lines.unshift(...top, ''); }
    return lines.join('\n');
  }

  // ── The drag-and-drop editor ──
  const T = 'cod_', shadow = (k, v) => (k === 'num' && (v === undefined || numeric(v)) ? { type: T + 'n', fields: { V: Number(v ?? 0) } } : { type: T + 't', fields: { V: String(v ?? '') } });
  const slot = (k, v, d) => (k === 'bool' ? (v == null ? null : { block: toBlock(v) }) : v !== null && typeof v === 'object' ? { shadow: shadow(k, isVar(d) || Array.isArray(d) ? undefined : d), block: toBlock(v) } : { shadow: shadow(k, v) });
  function toBlock(e) {
    if (isVar(e)) return { type: T + 'v', fields: { V: { id: e.v } } }; const s = SPEC[e[0]], b = { type: T + e[0], fields: {}, inputs: {} };
    s.a.forEach((k, i) => { const v = e[i + 1], n = 'A' + (i + 1); if (k === 'var') b.fields[n] = { id: v }; else if (k === 'color' || k === 'key') b.fields[n] = v; else if (k === 'body') { if (v && v.length) b.inputs[n] = { block: chain(v) }; } else { const x = slot(k, v, s.d[i]); if (x) b.inputs[n] = x; } });
    return b;
  }
  const chain = list => list.reduceRight((next, b) => { const x = toBlock(b); if (next) x.next = { block: next }; return x; }, null);
  function toState(p) {
    const list = [{ type: T + 'go', x: 24, y: 24, deletable: false, ...(p.go.length ? { next: { block: chain(p.go) } } : {}) }]; p.loose.forEach(([x, y, l]) => { if (l && l.length) list.push({ ...chain(l), x, y }); });
    return { blocks: { languageVersion: 0, blocks: list }, variables: [...new Set([...p.vars, ...names(p.go), ...p.loose.flatMap(l => names(l[2]))])].map(n => ({ name: n, id: n })) };
  }
  function fromState(st) {
    const vs = Object.fromEntries((st.variables || []).map(v => [v.id, v.name]));
    const val = b => { if (b.type === T + 'n') return Number(b.fields.V); if (b.type === T + 't') return b.fields.V; if (b.type === T + 'v') return { v: vs[b.fields.V.id] || 'x' }; return one(b); };
    const one = b => { const k = b.type.slice(T.length), s = SPEC[k]; return [k, ...s.a.map((a, i) => { const n = 'A' + (i + 1); if (a === 'var') return vs[b.fields[n].id] || 'x'; if (a === 'color' || a === 'key') return b.fields[n]; const x = b.inputs && b.inputs[n]; if (a === 'body') return x && x.block ? many(x.block) : []; return x ? val(x.block || x.shadow) : null; })]; };
    const many = b => { const out = []; for (; b; b = b.next && b.next.block) out.push(b.type === T + 'v' ? { v: vs[b.fields.V.id] } : one(b)); return out; };
    const p = { go: [], loose: [], vars: Object.values(vs) }; for (const b of (st.blocks && st.blocks.blocks) || []) { if (b.type === T + 'go') p.go = b.next ? many(b.next.block) : []; else if (![T + 'n', T + 't'].includes(b.type)) p.loose.push([Math.round(b.x), Math.round(b.y), many(b)]); }
    return p;
  }
  let ready = false;
  function setup() {
    if (ready) return; ready = true; const defs = [{ type: T + 'go', message0: '▶ when Run is pressed', nextStatement: null, style: 'go' }, { type: T + 'n', message0: '%1', args0: [{ type: 'field_number', name: 'V', value: 0 }], output: null, style: 'math' }, { type: T + 't', message0: '%1', args0: [{ type: 'field_input', name: 'V', text: '' }], output: null, style: 'talk' }, { type: T + 'v', message0: '%1', args0: [{ type: 'field_variable', name: 'V', variable: 'score' }], output: null, style: 'vars' }];
    for (const [k, s] of Object.entries(SPEC)) { const arg = i => { const a = s.a[i], name = 'A' + (i + 1); return a === 'var' ? { type: 'field_variable', name, variable: s.d[i] } : a === 'color' ? { type: 'field_dropdown', name, options: COLORS.map(c => [c, c]) } : a === 'key' ? { type: 'field_dropdown', name, options: KEYS.map(c => [c, c]) } : a === 'body' ? { type: 'input_statement', name } : { type: 'input_value', name, ...(a === 'bool' ? { check: 'Boolean' } : {}) }; }, rows = {}; let row = 0, args = [], words = '';
      const put = () => { if (words.trim()) { rows['message' + row] = words.trim(); rows['args' + row++] = args; } args = []; words = ''; }; // a block's inside gets a row of its own
      for (const part of s.t.split(/(%\d)/)) { const m = part.match(/^%(\d)$/); if (!m) { words += part; continue; } const i = m[1] - 1, body = s.a[i] === 'body'; if (body) put(); args.push(arg(i)); words += '%' + args.length; if (body) put(); } put();
      defs.push({ type: T + k, ...rows, inputsInline: true, style: s.c, ...(s.out ? { output: s.out === 2 ? 'Boolean' : null } : { previousStatement: null, ...(s.end ? {} : { nextStatement: null }) }) }); }
    Blockly.common.defineBlocksWithJsonArray(defs);
    // On phones, Blockly uses this same pop-up to fill in a box on a block, so note what kind of box it is.
    let asking = ''; for (const [F, kind] of [[Blockly.FieldNumber, 'number'], [Blockly.FieldTextInput, 'words']]) { const ask = F.prototype.showPromptEditor; F.prototype.showPromptEditor = function () { asking = kind; ask.call(this); asking = ''; }; }
    Blockly.dialog.setPrompt((msg, start, done) => {
      const kind = asking || 'name', title = { number: 'Type a number', words: 'Type your words', name: 'Name your variable' }[kind];
      const f = h('input', { class: 'field', value: start || '', 'aria-label': title, autocomplete: 'off', ...(kind === 'number' ? { type: 'number', step: 'any' } : { maxlength: kind === 'name' ? '20' : '200' }), onkeydown(e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); f.closest('dialog').querySelector('.pop-btns .btn:last-child').click(); } } });
      dialog(title, f, [{ label: 'Cancel', value: false, kind: 'ghost' }, { label: 'OK', value: true }]).then(ok => done(!ok || (kind === 'number' && !f.value) ? null : kind === 'name' ? f.value.trim().slice(0, 20) : f.value)); setTimeout(() => f.select(), 60); // spaces around words count, like in "Hi "
    });
    Blockly.dialog.setAlert((msg, done) => { toast(msg, '🧱'); done && done(); }); Blockly.dialog.setConfirm((msg, done) => dialog('Are you sure?', h('p', {}, msg), [{ label: 'Cancel', value: false, kind: 'ghost' }, { label: 'OK', value: true }]).then(done));
  }
  /** Fingers are wider than the boxes on blocks. A tap that lands near a box opens the closest one. */
  function easyTaps(host, getWs) {
    const NEAR = 20, WOBBLE = 10; let fingers = 0;
    host.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return; if (e.isPrimary) fingers = 0; fingers++;
      if (!e.isPrimary || e.target.closest('.blocklyFlyout, .blocklyTrash, .blocklyFlyoutScrollbar, .blocklyScrollbarHandle, .blocklyScrollbarBackground')) return;
      const x = e.clientX, y = e.clientY, at = e.timeStamp, id = e.pointerId, stop = () => { removeEventListener('pointerup', up, true); removeEventListener('pointercancel', stop, true); };
      const up = u => {
        if (u.pointerId !== id) return; stop(); const ws = getWs(); if (!ws || fingers > 1 || ws.isDragging() || u.timeStamp - at > 600 || Math.hypot(u.clientX - x, u.clientY - y) > WOBBLE) return;
        let best = null, gap = NEAR;
        for (const b of ws.getAllBlocks()) for (const f of b.inputList.flatMap(i => i.fieldRow)) { if (!f.EDITABLE || !f.isCurrentlyEditable()) continue;
          const r = (b.isShadow() ? b : f).getSvgRoot().getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); if (d === 0) return; if (d <= gap) { gap = d; best = f; } } // right on a box: Blockly opens it
        if (best) setTimeout(() => { if (getWs() === ws && !document.querySelector('dialog[open]')) best.showEditor(); });
      };
      addEventListener('pointerup', up, true); addEventListener('pointercancel', stop, true);
    }, true);
  }
  const mix = (hex, w) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - Math.abs(w)) + (w > 0 ? 255 * w : 0)).toString(16).padStart(2, '0')).join('');
  const theme = dark => Blockly.Theme.defineTheme('cod' + dark, { name: 'cod' + dark, base: Blockly.Themes.Zelos, startHats: false, fontStyle: { family: 'Nunito, sans-serif', weight: '700', size: 11 }, blockStyles: Object.fromEntries(Object.entries(INK).map(([k, c]) => [k, { colourPrimary: c, colourSecondary: mix(c, .25), colourTertiary: mix(c, -.25), hat: k === 'go' ? 'cap' : '' }])), componentStyles: dark ? { workspaceBackgroundColour: '#0d1f3d', flyoutBackgroundColour: '#132a52', flyoutForegroundColour: '#fff', flyoutOpacity: 1, scrollbarColour: '#5b82bd' } : { workspaceBackgroundColour: '#f6faff', flyoutBackgroundColour: '#dcebff', flyoutForegroundColour: '#0b2a5b', flyoutOpacity: 1, scrollbarColour: '#8fb3e6' } });
  const ALL = Object.keys(SPEC), zoom = () => (innerWidth < 760 ? .9 : .8);

  // ── Pictures of blocks: a hidden editor draws them, and we keep a copy ──
  let studio = null;
  function snap(code, hat) {
    setup();
    if (!studio) {
      const box = h('div', { class: 'bk-studio', 'aria-hidden': 'true' }), main = Blockly.getMainWorkspace(); document.body.append(box);
      studio = Blockly.inject(box, { renderer: 'zelos', theme: theme(false), media: 'js/lib/media/', readOnly: true, sounds: false, zoom: { startScale: 1 } }); if (main) Blockly.common.setMainWorkspace(main);
    }
    const p = read(code), state = toState(hat ? { ...p, loose: [] } : { go: [], loose: [[0, 0, p.go]], vars: p.vars }); if (!hat) state.blocks.blocks.shift(); // no "when Run is pressed"
    const on = Blockly.Events.isEnabled(); if (on) Blockly.Events.disable();
    try { studio.clear(); Blockly.serialization.workspaces.load(state, studio); Blockly.renderManagement.triggerQueuedRenders(studio); } finally { if (on) Blockly.Events.enable(); }
    const g = studio.getCanvas(), { x, y, width, height } = g.getBBox(), copy = g.cloneNode(true), w = width + 4, tall = height + 4; copy.removeAttribute('transform');
    for (const n of [copy, ...copy.querySelectorAll('*')]) for (const at of ['id', 'data-id', 'tabindex', 'role']) n.removeAttribute(at);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', [x - 2, y - 2, w, tall].join(' ')); svg.setAttribute('class', 'blocklySvg'); svg.setAttribute('aria-hidden', 'true'); svg.style.width = w * zoom() + 'px'; svg.append(copy);
    return h('div', { class: [...studio.getInjectionDiv().classList].filter(c => /-(renderer|theme)$/.test(c)).join(' ') }, svg);
  }
  let font = false; // the words decide how wide a block is, so their font has to be here first
  function view(code, hat = true) {
    const el = h('div', { class: 'blocks-pic', role: 'img', 'aria-label': 'Blocks: ' + toCode(code, true) }), draw = () => el.replaceChildren(snap(code, hat)); if (window.Blockly && font) { draw(); return el; }
    el.append(h('span', { class: 'hint' }, 'Getting the blocks...'));
    Promise.all([loadLib('blockly'), document.fonts.load('700 15px Nunito').catch(() => {})]).then(() => { font = true; draw(); }).catch(() => el.replaceChildren(h('span', { class: 'hint' }, 'I couldn’t load this picture. Check your internet and try again.')));
    return el;
  }
  /** tools: names of the blocks to offer. They grow lesson by lesson, so it never looks scary. */
  function editor(code, { tools = ALL, onChange } = {}) {
    const host = h('div', { class: 'blockly-host' }, h('p', { class: 'hint' }, 'Getting your blocks...')), peek = h('div', { class: 'block-code', hidden: true }), langs = h('div', { class: 'seg', role: 'group', 'aria-label': 'Language' }); let ws = null, now = read(code), py = false, dead = false, t = 0;
    const text = () => JSON.stringify(now), show = () => { if (peek.hidden) return; langs.replaceChildren(...[['JavaScript', false], ['Python', true]].map(([n, v]) => h('button', { type: 'button', 'aria-pressed': String(py === v), onclick: () => { py = v; show(); } }, n))); const c = toCode(now, py); peek.replaceChildren(langs, codeView(c || (py ? '# No blocks yet' : '// No blocks yet'), py ? 'py' : 'js'), h('p', { class: 'hint' }, `This is what your blocks do, written as code. ${/\b(clear|circle|box|write|beep|wait|random|stop|everyFrame|every_frame|is_pressed)\(|keys\./.test(c) ? 'Commands like circle and everyFrame are helpers that only blocks have. ' : ''}${py ? 'The Python course' : 'The JavaScript course'} teaches the real thing.`)); };
    const look = h('button', { type: 'button', class: 'btn small ghost', 'aria-expanded': 'false', onclick() { peek.hidden = !peek.hidden; this.setAttribute('aria-expanded', String(!peek.hidden)); this.textContent = peek.hidden ? '👀 See the code' : 'Hide the code'; show(); } }, '👀 See the code');
    const el = h('div', { class: 'block-editor' }, host, look, peek), narrow = () => innerWidth < 760, dark = () => document.documentElement.dataset.theme === 'dark';
    const flyout = () => ({ kind: 'flyoutToolbox', contents: [...tools.flatMap(k => { const s = SPEC[k], b = toBlock([k, ...s.d]); return [{ kind: 'block', ...b, gap: 14 }]; }), ...(tools.includes('set') ? [{ kind: 'button', text: 'New variable', callbackkey: 'newvar' }, ...ws0().map(v => ({ kind: 'block', type: T + 'v', fields: { V: { id: v } }, gap: 14 }))] : [])] });
    const ws0 = () => { const l = ws ? ws.getVariableMap().getAllVariables().map(v => v.getName()) : []; return [...new Set([...l, ...now.vars, ...names(now.go)])].slice(0, 12); };
    const byName = () => { if (!ws) return; const f = flyout(); for (const b of f.contents) if (b.fields) for (const x of Object.values(b.fields)) if (x && x.id) { const v = ws.getVariableMap().getVariable(x.id); if (v) x.id = v.getId(); else { x.name = x.id; } } ws.updateToolbox(f); };
    function load() { Blockly.Events.disable(); try { ws.clear(); Blockly.serialization.workspaces.load(toState(now), ws); } catch (_) { ws.clear(); Blockly.serialization.workspaces.load(toState({ go: [], loose: [], vars: [] }), ws); } finally { Blockly.Events.enable(); } byName(); }
    loadLib('blockly').then(() => {
      if (dead) return; setup(); const start = () => { if (dead) return; if (!host.isConnected || !host.clientWidth) { requestAnimationFrame(start); return; } host.replaceChildren();
        for (const v of [...new Set([...tools.flatMap(k => SPEC[k].a.map((a, i) => (a === 'var' ? SPEC[k].d[i] : null))).filter(Boolean)])]) if (!now.vars.includes(v)) now.vars.push(v);
        if (matchMedia('(pointer: coarse)').matches) Blockly.config.dragRadius = 10; // a finger wobbles, so don't call that a drag
        ws = Blockly.inject(host, { renderer: 'zelos', theme: theme(dark()), media: 'js/lib/media/', toolbox: { kind: 'flyoutToolbox', contents: [] }, horizontalLayout: narrow(), toolboxPosition: narrow() ? 'end' : 'start', trashcan: true, sounds: false, zoom: { startScale: zoom(), minScale: .5, maxScale: 1.4, controls: false, pinch: true }, move: { scrollbars: true, drag: true, wheel: true }, maxInstances: { [T + 'go']: 1 } });
        ws.registerButtonCallback('newvar', () => Blockly.Variables.createVariableButtonHandler(ws, () => byName(), '')); load(); if (!host.dataset.taps) { host.dataset.taps = '1'; easyTaps(host, () => ws); }
        ws.addChangeListener(e => { if (e.isUiEvent) return; if (/^var_/.test(e.type)) setTimeout(byName); clearTimeout(t); t = setTimeout(sync, 60); }); el.classList.add('ready'); }; start();
    }, () => { host.replaceChildren(h('p', { class: 'hint' }, 'I couldn’t load the blocks. Check your internet and try again.')); });
    function sync() { if (!ws || dead) return; if (ws.isDragging()) { t = setTimeout(sync, 100); return; } const was = text(); now = fromState(Blockly.serialization.workspaces.save(ws)); show(); if (text() !== was) onChange && onChange(text()); }
    const size = () => ws && Blockly.svgResize(ws); addEventListener('resize', size);
    return { el, get js() { sync(); return toCode(now); }, get value() { sync(); return text(); }, set value(v) { now = read(v); if (ws) load(); show(); }, mark() {}, blur() { if (ws) Blockly.hideChaff(); }, get ws() { return ws; }, destroy() { dead = true; clearTimeout(t); removeEventListener('resize', size); if (ws) { ws.dispose(); ws = null; } } };
  }
  return { SPEC, ALL, read, toCode, view, editor, js: c => toCode(c), py: c => toCode(c, true) };
})();
