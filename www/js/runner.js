// Runs a learner's code safely. It runs in a Web Worker (so an endless loop can't freeze
// the page) inside a sandboxed frame (so it can't see accounts, saves or the internet).
//
// JavaScript and Python get what they have everywhere: canvas, prompt, setInterval, key and click
// events, turtle. So what's learned here works outside Coducation too. Only programs made of blocks
// (lang 'blocks') get our own helpers, like circle and everyFrame, because blocks need something short to run.
const Runner = (() => {
  const W = 400, H = 300;

  // This function is turned into text and runs inside the worker, before the learner's code.
  function kit() {
    const post = self.postMessage.bind(self), later = self.setTimeout.bind(self), every = self.setInterval.bind(self);
    let lines = 0, ops = [], frame = 0, timer = 0, cfg = {}, dead = false, mainDone = false, busy = 0, ended = false, cv = null;
    const real = { random: Math.random, now: Date.now };
    const frames = [], onKeys = [], onTaps = [], asks = new Map();
    const show = (v, inside) => {
      if (typeof v === 'string') return inside ? JSON.stringify(v) : v;
      if (Array.isArray(v)) return '[' + v.map(x => show(x, true)).join(', ') + ']';
      if (typeof v === 'function') return 'a function called ' + (v.name || 'nothing');
      if (v instanceof Error) return String(v);
      if (v instanceof Promise) return 'an answer that isn’t ready (did you forget await?)';
      if (v && typeof v === 'object') return '{ ' + Object.entries(v).map(([k, x]) => k + ': ' + show(x, true)).join(', ') + ' }';
      return String(v);
    };
    // prompt has to give its answer right away, but a worker can't wait for one. So the program stops at the
    // question, and once there's an answer it starts again from the top with everything it already did kept quiet.
    let sent = 0, at = 0, need = null; const answers = [], luck = [], times = []; let nA = 0, nL = 0, nT = 0;
    const out = m => { if (!mainDone && at++ < sent) return; sent++; post(m); };
    const flush = () => { if (ops.length) { out({ t: 'draw', f: frame, ops }); ops = []; } };
    const draw = (...op) => { ops.push(op); if (ops.length > 6000) throw new Error('TOO_MUCH_DRAWING'); };
    const num = (v, what) => { if (typeof v !== 'number' || Number.isNaN(v)) throw new Error('NEED_NUMBER ' + what + '|' + show(v, true)); return v; };
    const fn = (f, what) => { if (typeof f !== 'function') throw new Error('NEED_FUNCTION ' + what); return f; };
    const fail = e => { if (dead) return; const tb = (e && e.traceback) || [], at = tb.find(x => /stdin/.test(x.filename)) || tb[0]; if (e && e.nativeError) e = Object.assign(e.nativeError, { pyLine: at && at.lineno }); if (e && e.tp$name) { e = { message: 'PY ' + e.tp$name + ': ' + ((e.args && e.args.v && e.args.v[0] && String(e.args.v[0].v)) || ''), stack: '', pyLine: at && at.lineno }; } dead = true; clearInterval(timer); flush(); post({ t: 'err', m: String(e && e.message || e), n: e && e.name || '', s: String(e && e.stack || ''), py: e && e.pyLine || 0 }); };
    const guard = f => (...a) => { if (dead) return; try { const r = f(...a); if (r && r.then) { busy++; r.then(() => { busy--; flush(); settle(); }, fail); } } catch (e) { fail(e); } };
    const api = {
      say(...v) { if (++lines > 300) throw new Error('TOO_MUCH_SAYING'); flush(); out({ t: 'say', v: v.map(x => show(x)).join(' ').slice(0, 2000) }); },
      ask(q) { flush(); return new Promise(r => { if (cfg.test) { const a = cfg.in.shift(); return r(a === undefined ? '' : String(a)); } const id = asks.size + 1; asks.set(id, r); post({ t: 'ask', id, q: show(q === undefined ? '' : q).slice(0, 500) }); }); },
      wait(s) { flush(); return new Promise(r => later(r, cfg.test ? 0 : num(s, 'wait') * 1000)); },
      random(a, b) { num(a, 'random'); num(b, 'random'); return Math.floor(Math.random() * (b - a + 1)) + a; },
      pick(list) { return list[Math.floor(Math.random() * list.length)]; },
      clear(c = 'white') { ops = []; draw('clear', String(c)); },
      circle(x, y, r, c = 'black') { draw('circle', num(x, 'circle'), num(y, 'circle'), Math.abs(num(r, 'circle')), String(c)); },
      box(x, y, w, h, c = 'black') { draw('box', num(x, 'box'), num(y, 'box'), num(w, 'box'), num(h, 'box'), String(c)); },
      line(x, y, x2, y2, c = 'black', w = 4) { draw('line', num(x, 'line'), num(y, 'line'), num(x2, 'line'), num(y2, 'line'), String(c), num(w, 'line')); },
      write(t, x, y, size = 24, c = 'black') { draw('write', show(t).slice(0, 200), num(x, 'write'), num(y, 'write'), num(size, 'write'), String(c)); },
      beep(n = 440) { out({ t: 'beep', n: num(n, 'beep') }); },
      everyFrame(f) { frames.push(fn(f, 'everyFrame')); if (!cfg.test && !timer) timer = every(guard(tick), 33); },
      onKey(f) { onKeys.push(fn(f, 'onKey')); }, onTap(f) { onTaps.push(fn(f, 'onTap')); },
      stop() { clearInterval(timer); frames.length = onKeys.length = onTaps.length = 0; flush(); post({ t: 'end' }); },
      keys: { left: false, right: false, up: false, down: false, space: false },
    };
    const tick = () => { frame++; for (const f of [...frames]) { if (f.busy) continue; const r = f(frame); if (r && r.then) { f.busy = true; r.then(() => { f.busy = false; flush(); }, fail); } } flush(); }; // a frame that waits isn't started twice
    const key = (k, down, again) => { if (plain) { send(down ? 'keydown' : 'keyup', { key: KEYS[k] || k, code: KEYS[k] === ' ' ? 'Space' : KEYS[k] || (/^[a-z]$/i.test(k) ? 'Key' + k.toUpperCase() : k), repeat: !!again }); if (api.onPyKey) api.onPyKey(k, down); flush(); return; } if (again) return; api.keys[k] = down; if (down) { onKeys.forEach(f => guard(f)(k)); flush(); } };
    const tap = (x, y) => { if (plain) { for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) send(t, { offsetX: x, offsetY: y, clientX: x, clientY: y, x, y, button: 0 }); if (api.onPyTap) api.onPyTap(x, y); flush(); return; } onTaps.forEach(f => guard(f)(x, y)); flush(); };
    // ── Timers ── (in a test the clock is pretend, so nothing has to wait)
    const timers = new Map(); let lastId = 0, clock = 0;
    const fire = id => { const t = timers.get(id); if (!t || dead || ended) return; if (!t.every) timers.delete(id); clock = Math.max(clock, t.at); t.at = clock + t.ms; frame++; guard(t.f)(...t.a); flush(); settle(); };
    const addTimer = (f, ms, every, a = []) => { fn(f, every ? 'setInterval' : 'setTimeout'); const id = ++lastId; ms = Math.max(every ? 4 : 0, Number(ms) || 0); timers.set(id, { f, ms, every, a, at: clock + ms, h: cfg.test ? 0 : every ? self.setInterval0(() => fire(id), ms) : later(() => fire(id), !mainDone && at < sent ? 0 : ms) }); return id; };
    const dropTimer = id => { const t = timers.get(id); if (!t) return; timers.delete(id); if (t.h) { clearTimeout0(t.h); } later(settle); };
    const nextTimer = () => { let best = null; for (const [id, t] of timers) if (best === null || t.at < timers.get(best).at) best = id; return best; };
    self.setInterval0 = every; const clearTimeout0 = self.clearTimeout.bind(self);
    // ── Keys and clicks ──
    const events = {}, listen = (t, f) => { fn(f, 'addEventListener'); (events[t] = events[t] || []).push(f); }, unlisten = (t, f) => { events[t] = (events[t] || []).filter(x => x !== f); later(settle); };
    const send = (t, e) => { for (const f of [...(events[t] || []), ...[cv, self.document].map(o => o && o['on' + t]).filter(Boolean)]) guard(f)({ type: t, preventDefault() {}, stopPropagation() {}, target: cv, ...e }); };
    /** Ends the program when there's nothing left that could still happen. */
    const waiting = () => timers.size || busy || timer || frames.length || onKeys.length || onTaps.length || Object.values(events).some(l => l.length) || [cv, self.document].some(o => o && (o.onclick || o.onkeydown || o.onkeyup));
    function settle() { if (mainDone && !dead && !ended && !cfg.test && !waiting()) { ended = true; flush(); post({ t: 'end' }); } }
    // ── Canvas ── every call is passed on to the page's canvas; in a test, only the shapes it makes
    function makeCanvas() {
      const NEED = { fillRect: 4, strokeRect: 4, clearRect: 4, fillText: 3, strokeText: 3, moveTo: 2, lineTo: 2, arc: 5, rect: 4, ellipse: 7, quadraticCurveTo: 4, bezierCurveTo: 6, arcTo: 5, roundRect: 4, translate: 2, rotate: 1, scale: 2, setLineDash: 1, setTransform: 1, transform: 6, beginPath: 0, closePath: 0, fill: 0, stroke: 0, clip: 0, save: 0, restore: 0, resetTransform: 0 };
      const st = { fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic', lineCap: 'butt', lineJoin: 'miter', globalAlpha: 1, shadowColor: 'rgba(0, 0, 0, 0)', shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0, globalCompositeOperation: 'source-over', filter: 'none' };
      let path = [], grads = 0; const css = v => (v && v.__g ? 'gradient' : String(v)), note = (...a) => { if (cfg.test) draw(...a); };
      const seen = {
        fillRect(x, y, w, h) { if (x <= 0 && y <= 0 && x + w >= 400 && y + h >= 300) note('clear', css(st.fillStyle)); else note('box', x, y, w, h, css(st.fillStyle)); }, strokeRect(x, y, w, h) { note('box', x, y, w, h, css(st.strokeStyle)); }, clearRect(x, y, w, h) { if (w >= 400 && h >= 300) note('clear', 'white'); },
        fillText(t, x, y) { note('write', String(t), x, y, parseFloat((st.font.match(/[\d.]+(?=px)/) || [10])[0]), css(st.fillStyle)); }, beginPath() { path = []; }, moveTo(x, y) { path.push(['m', x, y]); }, lineTo(x, y) { path.push(['l', x, y]); }, arc(x, y, r) { path.push(['c', x, y, r]); }, rect(x, y, w, h) { path.push(['r', x, y, w, h]); }, ellipse(x, y, r) { path.push(['c', x, y, r]); },
        fill() { shapes(css(st.fillStyle)); const pts = path.filter(p => p[0] === 'm' || p[0] === 'l'); if (pts.length > 2) note('poly', pts[0][1], pts[0][2], css(st.fillStyle)); },
        stroke() { shapes(css(st.strokeStyle)); let last = null; for (const p of path) { if (p[0] === 'l' && last) note('line', last[1], last[2], p[1], p[2], css(st.strokeStyle), st.lineWidth); if (p[0] === 'm' || p[0] === 'l') last = p; } },
      };
      const shapes = c => path.forEach(p => { if (p[0] === 'c') note('circle', p[1], p[2], p[3], c); if (p[0] === 'r') note('box', p[1], p[2], p[3], p[4], c); });
      const grad = (kind, a) => { const id = ++grads; if (!cfg.test) draw('grad', id, kind, a); return { __g: id, addColorStop(n, c) { if (!cfg.test) draw('stop', id, n, String(c)); } }; };
      const more = { measureText: t => { try { const c = new OffscreenCanvas(1, 1).getContext('2d'); c.font = st.font; return c.measureText(t); } catch (_) { return { width: String(t).length * parseFloat(st.font) * .55 }; } }, createLinearGradient: (...a) => grad('createLinearGradient', a), createRadialGradient: (...a) => grad('createRadialGradient', a), getLineDash: () => [] };
      const ctx = new Proxy({}, {
        get(_, k) {
          if (k === 'canvas') return el; if (k in st) return st[k]; if (k in more) return more[k]; if (!Object.hasOwn(NEED, k)) return undefined;
          return (...a) => { if (a.length < NEED[k]) throw new Error('NEED_ARGS ' + k + '|' + NEED[k] + '|' + a.length); if (cfg.test) { if (seen[k]) seen[k](...a); } else draw('call', k, a.map(v => (typeof v === 'number' || typeof v === 'boolean' || Array.isArray(v) ? v : String(v)))); };
        },
        set(_, k, v) { if (k in st) { if (k === 'font' && !/\dpx|\d(em|rem|pt|%)/.test(v)) return true; st[k] = v; if (!cfg.test) draw('put', k, v && v.__g ? { g: v.__g } : typeof v === 'number' ? v : String(v)); } return true; },
      });
      const el = { width: 400, height: 300, style: {}, getContext: () => ctx, addEventListener: listen, removeEventListener: unlisten, focus() {}, getBoundingClientRect: () => ({ left: 0, top: 0, x: 0, y: 0, width: 400, height: 300, right: 400, bottom: 300 }) };
      return el;
    }
    const plain = !self.__helpers;
    if (plain) {
      self.setTimeout = (f, ms, ...a) => addTimer(f, ms, false, a); self.setInterval = (f, ms, ...a) => addTimer(f, ms, true, a); self.clearTimeout = self.clearInterval = dropTimer;
      self.requestAnimationFrame = f => addTimer(() => f(clock), 16, false); self.cancelAnimationFrame = dropTimer; self.window = self;
      const find = q => (/canvas/.test(q) ? cv : null);
      self.document = { querySelector: find, getElementById: find, addEventListener: listen, removeEventListener: unlisten, title: '' }; self.addEventListener0 = self.addEventListener.bind(self);
      self.prompt = q => { flush(); if (cfg.test) { if (++nA > 200) throw new Error('TOO_MUCH_ASKING'); const a = cfg.in.shift(); return a === undefined ? '' : String(a); } if (nA < answers.length) return answers[nA++]; if (mainDone) throw new Error('LATE_PROMPT'); need = show(q === undefined ? '' : q).slice(0, 500); throw new Error('ASKING'); };
      Math.random = () => { if (mainDone) return real.random(); if (nL === luck.length) luck.push(real.random()); return luck[nL++]; }; Date.now = () => { if (mainDone) return real.now(); if (nT === times.length) times.push(real.now()); return times[nT++]; };
    } else { for (const k in api) self[k] = api[k]; self.prompt = api.ask; }
    self.console = { log: api.say, warn: api.say, error: api.say, info: api.say }; self.alert = api.say;
    Object.assign(api, { addTimer, fn, out, flush, listen, draw, note: (...a) => { if (cfg.test) draw(...a); }, testing: () => !!cfg.test, end() { ended = true; timers.forEach((t, id) => dropTimer(id)); flush(); post({ t: 'end' }); } });
    self.addEventListener('unhandledrejection', e => { e.preventDefault(); fail(e.reason); });
    api.fail = fail; self.__api = api; if (plain) self.addEventListener = listen, self.removeEventListener = unlisten;
    const KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', space: ' ', enter: 'Enter', escape: 'Escape', shift: 'Shift' };
    let go; const started = new Promise(r => { go = r; });
    (self.addEventListener0 || self.addEventListener)('message', ({ data: d }) => {
      if (d.t === 'ping') post({ t: 'pong' });
      else if (d.t === 'go') { cfg = d.cfg; go(); }
      else if (d.t === 'key') key(d.k, d.down, d.again);
      else if (d.t === 'tap') tap(d.x, d.y);
      else if (d.t === 'answer' && !asks.has(d.id)) { if (self.__resume) self.__resume(d.v); }
      else if (d.t === 'answer') { const r = asks.get(d.id); if (r) r(d.v); }
    });
    if (plain) cv = makeCanvas();
    return async main => {
      post({ t: 'ready' }); await started;
      try {
        for (;;) {
          let over = false; const run = (async () => main())(); run.then(() => { over = true; }, () => { over = true; });
          if (cfg.test && plain) for (let i = 0; !over; i++) { await new Promise(r => later(r)); if (over || i > 5000) break; const id = nextTimer(); if (id !== null) fire(id); } // a test that waits for a timer gets it at once
          try { await run; } catch (e) { if (need === null) throw e; }
          if (need === null) break;
          const q = need; need = null; ops = []; const a = await new Promise(r => { self.__resume = r; post({ t: 'ask', id: 0, q }); });
          answers.push(a); timers.forEach((t, id) => dropTimer(id)); for (const k in events) delete events[k]; cv = makeCanvas(); lines = at = nA = nL = nT = frame = clock = 0; post({ t: 'again' });
        }
        flush(); mainDone = true; if (api.onMain) api.onMain();
        if (cfg.test && plain) {
          (cfg.taps || []).forEach(([x, y]) => tap(x, y)); (cfg.press || []).forEach(k => { key(k, true); key(k, false); });
          const n = cfg.frames || ([...timers.values()].some(t => t.every) ? 0 : 200);
          for (let i = 0; i < n && !dead && !ended; i++) { (cfg.hold || []).forEach(k => key(k, true, i > 0)); const id = nextTimer(); if (id === null) break; fire(id); }
        } else if (cfg.test) {
          (cfg.taps || []).forEach(([x, y]) => tap(x, y)); (cfg.press || []).forEach(k => { key(k, true); key(k, false); }); (cfg.hold || []).forEach(k => { api.keys[k] = true; });
          for (let i = 0; i < (cfg.frames || 0) && frames.length; i++) tick();
        }
        flush(); if (!dead && !ended) { if (cfg.test || !waiting()) { ended = true; post({ t: 'end' }); } else post({ t: 'live' }); }
      } catch (e) { fail(e); }
    };
  }
  const PRELUDE = `"use strict";\nself.__helpers = __HELP__;\nconst __start = (${kit})();\nasync function __main() {\n`;
  /** Runs Python with Skulpt. Its helper names use underscores, the way Python names do. */
  function python(code) {
    const api = self.__api, js = Sk.ffi.remapToJs, py = Sk.ffi.remapToPy; let buf = '';
    const spill = () => { if (buf) { const b = buf; buf = ''; api.say(b); } };
    Sk.configure({ __future__: Sk.python3, inputfunTakesPrompt: true, inputfun: q => { spill(); return api.ask(String(q || '')); }, read: f => { if (Sk.builtinFiles.files[f] === undefined) throw 'no file ' + f; return Sk.builtinFiles.files[f]; },
      output: t => { buf += t; for (let i; (i = buf.indexOf('\n')) >= 0;) { const l = buf.slice(0, i); buf = buf.slice(i + 1); api.say(l); } } });
    const give = (name, f) => { Sk.builtins[name] = new Sk.builtin.func((...a) => { const r = f(...a); return r === undefined ? Sk.builtin.none.none$ : py(r); }); };
    const call = (f, ...a) => { const r = Sk.misceval.callsimArray(f, a.map(py)); spill(); return r; };
    if (!self.__helpers) turtle(); else {
    for (const n of ['clear', 'circle', 'box', 'line', 'write', 'beep', 'stop']) give(n, (...a) => api[n](...a.map(js)));
    give('every_frame', f => api.everyFrame(() => { call(f); })); give('on_tap', f => api.onTap((x, y) => { call(f, x, y); })); give('on_key', f => api.onKey(k => { call(f, k); })); give('is_pressed', k => !!api.keys[js(k)]); }
    /** What turtle.py asks for. The picture is a list of things, drawn again after each change. */
    function turtle() {
      Sk.builtinFiles.files['src/lib/turtle.py'] = TURTLE_PY; let items = [], bg = 'white', auto = true, dirty = false, first = true, listening = false; const pens = [], keys = {}, taps = [], holes = {};
      const add = (id, ...a) => { items.push([id, ...a]); dirty = true; if (items.length > 20000) throw new Error('TOO_MUCH_DRAWING'); };
      const show = () => { if (!dirty || api.testing()) return; dirty = false; api.draw('scene', bg, items.map(x => x.slice(1)), pens.filter(p => p && p[6]), first); first = false; api.flush(); };
      const wrap = f => (...a) => { call(f, ...a); if (auto) show(); }, isF = f => f && f !== Sk.builtin.none.none$;
      const does = {
        pen(id, ...a) { pens[id] = a; dirty = true; }, line(id, ...a) { add(id, 'line', ...a); api.note('line', ...a); }, dot(id, x, y, size, c) { add(id, 'dot', x, y, size, c); api.note('circle', x, y, size / 2, c); }, write(id, t, x, y, align, face, size, style, c) { add(id, 'write', t, x, y, align, face, size, style, c); api.note('write', t, x, y, size, c); },
        stamp(id, ...a) { add(id, 'stamp', ...a); api.note('stamp', a[0], a[1], a[4]); }, hole(id) { holes[id] = items.length; }, fill(id, pts, c) { items.splice(Math.min(holes[id] || 0, items.length), 0, [id, 'fill', pts, c]); dirty = true; api.note('poly', pts[0][0], pts[0][1], c); }, // under its own outline
        wipe(id) { items = items.filter(x => x[0] !== id); dirty = true; api.note('wipe', id); }, bg(c) { bg = c; dirty = true; api.note('clear', c); }, tracer(on) { auto = on; }, update() { show(); }, listen() { listening = true; }, bye() { api.end(); },
      };
      const raw = { key(f, k, press) { const n = js(k); (keys[press ? 'd' : 'u'] = keys[press ? 'd' : 'u'] || {})[n === null || n === undefined ? '*' : n] = isF(f) ? wrap(f) : null; api.listen('keydown', () => {}); }, click(f) { taps.length = 0; if (isF(f)) { taps.push(wrap(f)); api.listen('click', () => {}); } }, timer(f, t) { api.addTimer(wrap(f), js(t), false); } };
      const safe = f => { try { f(); } catch (e) { api.fail(e); } }, NAMES = { left: 'Left', right: 'Right', up: 'Up', down: 'Down', enter: 'Return', escape: 'Escape' };
      api.onPyKey = (k, down) => { if (!listening) return; const m = keys[down ? 'd' : 'u'] || {}, f = m[NAMES[k] || k] || m['*']; if (f) safe(f); }; api.onPyTap = (x, y) => taps.forEach(f => safe(() => f(x - 200, 150 - y))); api.onMain = () => { if (auto) show(); };
      give('_turtle_do', (name, ...a) => { const n = js(name); if (raw[n]) raw[n](...a); else return does[n](...a.map(js)); });
    }
    __start(async () => { await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, code, true)); spill(); });
  }
  const SKIP = PRELUDE.split('\n').length - 1;

  // Python needs eval to run. JavaScript lessons do without it.
  const frameFor = py => `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'${py ? " 'unsafe-eval'" : ''} blob:; worker-src blob:"><script>
let w; addEventListener('message', e => { const d = e.data; if (d.t === 'src') { w = new Worker(URL.createObjectURL(new Blob([d.src], { type: 'text/javascript' }))); w.onmessage = m => parent.postMessage(m.data, '*'); w.onerror = x => { x.preventDefault(); parent.postMessage({ t: 'err', m: x.message || 'SyntaxError', line: x.lineno, n: 'SyntaxError' }, '*'); }; } else if (w) w.postMessage(d); });
parent.postMessage({ t: 'frame' }, '*');<\/script>`;

  /**
   * Starts some code. on: { say(text), draw(ops, frame), ask(question, reply), error({ msg, line, raw }), end(), live(), beep(hz) }.
   * opts.test: no waiting, answers come from opts.in, and it plays opts.frames frames.
   */
  function run(code, on, opts = {}) {
    let over = false, ready = false, pinged = 0, live = false; const py = opts.lang === 'py', help = !!opts.helpers || opts.lang === 'blocks';
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts'); frame.setAttribute('aria-hidden', 'true'); frame.tabIndex = -1;
    frame.style.cssText = 'position:fixed;width:1px;height:1px;left:0;top:0;border:0;opacity:0;pointer-events:none'; frame.srcdoc = frameFor(py);
    const send = m => { if (!over) frame.contentWindow.postMessage(m, '*'); };
    const born = Date.now(), total = code.split('\n').length;
    const watch = setInterval(() => {
      if (!ready) { if (Date.now() - born > 20000) error({ msg: 'I couldn’t start your program. Try running it again.', line: 0 }); return; }
      if (pinged && Date.now() - pinged > 2500) return error({ msg: 'Your program got stuck in a loop that never ends, so I stopped it. Check that something inside the loop changes, so it can finish.', line: 0, stuck: true });
      if (!pinged) { pinged = Date.now(); send({ t: 'ping' }); }
    }, 300);
    function stop() { if (over) return; over = true; clearInterval(watch); removeEventListener('message', hear); frame.remove(); }
    function error(e) { if (over) return; stop(); on.error && on.error(e); }
    function hear(e) {
      if (e.source !== frame.contentWindow || over) return; const d = e.data;
      if (d.t === 'frame') { if (py) loadLib('skulpt').then(() => send({ t: 'src', src: window.SKULPT_SRC + `\nself.__helpers = ${help}; const TURTLE_PY = ${JSON.stringify(window.TURTLE_PY)};\nconst __start = (${kit})();\n(${python})(${JSON.stringify(code)});` }), () => error({ msg: 'I couldn’t load Python. Check your internet and try again.', line: 0 })); else send({ t: 'src', src: PRELUDE.replace('__HELP__', help) + code + '\n}\n__start(__main);' }); }
      else if (d.t === 'ready') { ready = true; send({ t: 'go', cfg: { test: !!opts.test, in: opts.in || [], frames: opts.frames || 0, hold: opts.hold, taps: opts.taps, press: opts.press } }); }
      else if (d.t === 'pong') pinged = 0;
      else if (d.t === 'say') on.say && on.say(String(d.v));
      else if (d.t === 'draw') { if (Array.isArray(d.ops)) on.draw && on.draw(d.ops, d.f); }
      else if (d.t === 'ask') { if (on.ask) on.ask(String(d.q), v => send({ t: 'answer', id: d.id, v })); }
      else if (d.t === 'beep') on.beep && on.beep(Number(d.n));
      else if (d.t === 'again') return;
      else if (d.t === 'live') { live = true; on.live && on.live(); }
      else if (d.t === 'end') { stop(); on.end && on.end(); }
      else if (d.t === 'err') error(/^PY /.test(d.m) || (py && d.py && !/^(NEED|TOO)_/.test(d.m)) ? explainPy(String(d.m).slice(3), Number(d.py) || 0, total, code) : explain(String(d.m), py ? Number(d.py) || 0 : whichLine(d), total, help));
    }
    addEventListener('message', hear); document.body.append(frame);
    return { stop, key: (k, down, again) => send({ t: 'key', k, down, again }), tap: (x, y) => send({ t: 'tap', x, y }), get live() { return live; }, get over() { return over; } };
  }
  function whichLine(d) {
    if (d.line) return d.line - SKIP;
    for (const m of String(d.s || '').matchAll(/:(\d+):\d+/g)) if (Number(m[1]) > SKIP) return m[1] - SKIP;
    return 0;
  }

  /** Turns the browser's error into something a beginner can use. */
  function explain(raw, line, total, helpers) {
    raw = raw.replace(/^Uncaught (\(in promise\) )?/, ''); const past = line > total; line = Math.max(0, Math.min(line, total));
    const old = !helpers && raw.match(/(\w+) is not defined|find variable: (\w+)/), ours = old && OURS.js[old[1] || old[2]]; if (ours) return { msg: `\`${old[1] || old[2]}\` only works in Blocks. In JavaScript, use ${ours}.`, line, raw };
    const rules = [
      [/^NEED_ARGS (\w+)\|(\d+)\|(\d+)/, m => `\`${m[1]}\` needs ${m[2]} things in its ( ), with commas between them. It got ${m[3]}.`], [/^LATE_PROMPT/, () => 'Here, `prompt` only works before your clicks, keys and timers start. Ask your question at the top of the program.'], [/^TOO_MUCH_ASKING/, () => 'Your program keeps asking and never stops. Check the question in your loop.'],
      [/^NEED_NUMBER (\w+)\|(.*)/, m => `\`${m[1]}\` needs a number there, but it got \`${m[2]}\`.`],
      [/^NEED_FUNCTION (\w+)/, m => `\`${m[1]}\` needs a function inside its ( ).`],
      [/TOO_MUCH_SAYING/, () => 'That’s over 300 messages! I stopped it. Is a loop running too many times?'],
      [/TOO_MUCH_DRAWING/, () => 'That’s a LOT of drawing at once, so I stopped it. Is a loop running too many times?'],
      [/(?:ReferenceError: )?Can(?:no|')t (?:find variable: |access )'?(\w+)'? before/, m => `You used \`${m[1]}\` before the line that makes it. Move \`let ${m[1]}\` higher up.`],
      [/(\w+) is not defined|find variable: (\w+)/, m => { const n = m[1] || m[2]; return near(n) ? `I don’t know the name \`${n}\`. Did you mean \`${near(n)}\`?` : `I don’t know the name \`${n}\`. Check the spelling. If it’s text, it needs "quotes". If it’s a new variable, make it with \`let\`.`; }],
      [/Assignment to constant|read-?only/i, () => 'A `const` can’t change. Use `let` for a value that changes.'],
      [/'?([\w.]+)'? is not a function/, m => `\`${m[1]}\` isn’t a function, so it can’t be used with ( ).`],
      [/Identifier '(\w+)' has already|redeclaration of \w* ?(\w+)/, m => `\`${m[1] || m[2]}\` already exists. Use \`let\` only the first time. After that, just write its name.`],
      [/\(?reading '(\w+)'|undefined is not an object|null is not an object/, m => m[1] ? `I looked for \`${m[1]}\` on something that isn’t there. Check the name or list position just before it.` : 'Something here doesn’t exist yet. Check the names and list positions.'],
      [/missing \) after|expected.*\)/i, () => 'I expected a closing `)` or a comma. Check your brackets and quotes.'],
      [/Unexpected end|end of (input|script)/i, () => 'Something was opened but never closed. Count your { } and ( ).'],
      [/Invalid or unexpected token|unterminated|unescaped|string literal/i, () => 'There’s a character I can’t read. Is a quote mark missing?'],
      [/Unexpected token '?([^'\s]+)'?/, m => m[1] === '}' ? 'There’s an extra `}` that doesn’t belong to anything.' : `I didn’t expect \`${m[1]}\` here. Look for a missing or extra bracket, comma or quote just before it.`],
      [/Unexpected (identifier|string|number|strict)/, () => 'Two things are side by side with nothing joining them. Look for a missing `+`, comma, quote or bracket.'],
      [/await is only valid/, () => '`await` needs an `async` function around it.'],
      [/Maximum call stack|too much recursion/, () => 'A function keeps calling itself forever.'],
      [/Missing initializer/, () => 'A `const` needs a value right away, like `const size = 5;`.'],
    ];
    for (const [re, f] of rules) { const m = raw.match(re); if (m) return { msg: f(m), line: past ? 0 : line, raw }; }
    return { msg: 'Something went wrong. Read this line slowly and check every symbol.', line: past ? 0 : line, raw };
  }
  /** The same idea for Python. */
  function explainPy(raw, line, total, code = '') {
    line = Math.max(0, Math.min(line, total));
    if (/^(Syntax|Indentation|Tab)Error/.test(raw)) { // Skulpt only says "bad input", so look at the line itself
      const all = strip(code, 'py').split('\n'), pad = s => s.match(/^\s*/)[0].length, head = /^\s*(if|elif|else|for|while|def)\b/;
      let k = line - 1, up = k - 1; while (up >= 0 && !all[up].trim()) up--; const s = all[k] || '', p = all[up] || '', hit = (msg, n = line) => ({ msg, line: n, raw, py: true });
      const odd = t => (t.replace(/\\./g, '').replace(/"[^"]*"|'[^']*'/g, '').match(/["']/) || [])[0]; if (odd(s)) return hit('A quote mark is missing. Text needs one at the start **and** one at the end.');
      const open = t => { const q = t.replace(/"[^"]*"|'[^']*'/g, ''); return (q.match(/[([{]/g) || []).length - (q.match(/[)\]}]/g) || []).length; };
      if (open(p) > 0 && !/[,([{]\s*$/.test(p)) return hit('A closing bracket is missing on this line.', up + 1); if (open(s) > 0 && !/[,([{]\s*$/.test(s)) return hit('A closing bracket is missing on this line.');
      if (head.test(p) && /:\s*$/.test(p) && s.trim() && pad(s) <= pad(p)) return hit('This line belongs to the one above it, so it needs 4 spaces at the start. Press Tab to add them.');
      if (s.trim() && pad(s) > pad(p) && !/[:,([{]\s*$/.test(p) && !head.test(p)) return hit('There are extra spaces at the start of this line. Delete them.');
      if (head.test(s) && !/:\s*$/.test(s)) return hit('This line needs a colon `:` at the end.'); if (head.test(p) && !/:\s*$/.test(p)) return hit('This line needs a colon `:` at the end.', up + 1);
      if (/^\s*(if|elif|while)\b[^=!<>]*[^=!<>]=[^=]/.test(s)) return hit('To compare, use two equals signs: `==`. One `=` is for setting a variable.');
    }
    const old = raw.match(/^NameError: name '(\w+)'/), ours = old && OURS.py[old[1]]; if (ours) return { msg: `\`${old[1]}\` only works in Blocks. In Python, use ${ours}.`, line, raw, py: true };
    const rules = [
      [/^NameError: name '(\w+)'/, m => near(m[1], PY_WORDS) ? `I don’t know the name \`${m[1]}\`. Did you mean \`${near(m[1], PY_WORDS)}\`?` : `I don’t know the name \`${m[1]}\`. Check the spelling. If it’s text, it needs "quotes".`],
      [/^(IndentationError|.*(unindent|expected an indented|unexpected indent))/i, () => 'Check the spaces at the start of the line. Lines inside an `if`, loop or function need 4 spaces, and they all have to match.'],
      [/^UnboundLocalError|referenced before assignment/, () => 'A function can’t change an outside variable unless you add a line like `global score` at its top.'],
      [/must be str, not int|can(?:not|'t) concat|unsupported operand.*(str|int)/i, () => 'You can’t mix text and numbers with `+` here. Use `str( )`, `int( )` or an f-string.'],
      [/^ValueError: .*(int|float)\(\)|invalid literal/, () => 'That text can’t be turned into a number.'],
      [/^IndexError/, () => 'That position isn’t in the list. Remember that counting starts at 0.'],
      [/^KeyError: ?(.*)/, m => `There’s no key ${m[1] ? '`' + m[1] + '`' : 'like that'} in the dictionary.`],
      [/^ZeroDivisionError/, () => 'You can’t divide by zero.'],
      [/^AttributeError: (.*)/, () => 'That thing doesn’t have what you wrote after the dot. Check the spelling.'],
      [/^TypeError: .*not callable/, () => 'You used ( ) on something that isn’t a function.'],
      [/^TypeError: .*(argument|takes|positional)/, () => 'That function got too many or too few values in its ( ).'],
      [/^RecursionError/, () => 'This function calls itself forever. Give it a way to stop, like `if n == 0:` and `return`.'],
      [/tuple.*item assignment/, () => 'A tuple can’t be changed. Use a list with `[ ]` if you need to change it.'],
      [/^(Import|ModuleNotFound)Error/, () => 'I can’t find that module. Check the spelling. `random`, `math`, `time` and `turtle` work here.'],
      [/EOF|EOL|unterminated|end of (file|input)/i, () => 'Something isn’t closed. Look for a missing quote mark or bracket.'],
      [/^SyntaxError/, () => 'Python can’t read this line. Look for a missing `:` at the end, a missing quote or a bracket.'],
    ];
    for (const [re, f] of rules) { const m = raw.match(re); if (m) return { msg: f(m), line, raw, py: true }; }
    return { msg: 'Something went wrong here. Read this line slowly and check every symbol.', line, raw, py: true };
  }
  const PY_WORDS = ['print', 'input', 'int', 'str', 'float', 'range', 'len', 'import', 'random', 'sum', 'max', 'min', 'True', 'False', 'turtle', 'append', 'score', 'time', 'math'].filter(w => w !== 'score');
  // Names people may bring along from Blocks, and what to use instead
  const OURS = { js: { circle: '`pen.arc( )` and `pen.fill( )` on a canvas', box: '`pen.fillRect( )` on a canvas', write: '`pen.fillText( )` on a canvas', line: '`pen.lineTo( )` and `pen.stroke( )` on a canvas', clear: '`pen.fillRect(0, 0, 400, 300)` on a canvas', everyFrame: '`setInterval( )`', keys: '`document.addEventListener("keydown", ...)`', onKey: '`document.addEventListener("keydown", ...)`', onTap: '`canvas.addEventListener("click", ...)`', random: '`Math.random( )`', pick: '`Math.random( )` to choose from a list', wait: '`setTimeout( )`', stop: '`clearInterval( )`', beep: 'a canvas or a message instead' },
    py: { circle: '`turtle.dot( )` or `turtle.circle( )`', box: '`turtle.forward( )` and `turtle.left( )`', write: '`turtle.write( )`', line: '`turtle.goto( )`', clear: '`turtle.bgcolor( )` or `turtle.clear( )`', every_frame: '`turtle.ontimer( )`', is_pressed: '`turtle.onkeypress( )`', on_key: '`turtle.onkeypress( )`', on_tap: '`turtle.onscreenclick( )`', stop: '`turtle.bye( )`', beep: 'a message instead' } };
  const WORDS = ['prompt', 'document', 'setInterval', 'clearInterval', 'setTimeout', 'addEventListener', 'let', 'const', 'function', 'true', 'false', 'Math', 'Number', 'console'];
  function near(n, words = WORDS) {
    const far = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = t; } } return d[b.length]; }, swap = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join() && [...a].filter((c, i) => c !== b[i]).length === 2;
    return words.find(w => w.toLowerCase() === n.toLowerCase()) || (n.length > 2 && words.find(w => (far(w.toLowerCase(), n.toLowerCase()) === 1 || swap(w.toLowerCase(), n.toLowerCase())))) || null;
  }

  /** Runs code out of sight and gives back what it did: { lines, ops, error }. */
  function check(code, opts = {}) {
    return new Promise(done => {
      const lines = [], ops = []; const end = error => done({ lines, ops, error });
      run(code + (opts.add ? (opts.lang === 'py' ? '\n' : '\n;') + opts.add : ''), { say: v => lines.push(v), draw: (o, f) => o.forEach(op => ops.push({ f, k: op[0], a: op.slice(1) })), error: end, end: () => end(null) }, { ...opts, test: true });
    });
  }
  const strip = (code, lang) => lang === 'py' ? code.replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|#.*/g, (_, str) => str || '') : code.replace(/\/\*[\s\S]*?\*\/|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\/\/.*/g, (_, str) => str || ' ');
  const tidy = t => t.trim().replace(/\s+/g, ' ');
  /**
   * Checks goals: [text, rule]. A rule can hold re (the code must match), no (must not),
   * out (exactly these lines), has (these lines, among others), draw(ops) and see(lines).
   */
  async function goals(list, code, lang) {
    const src = strip(code, lang), runs = {};
    const out = [];
    for (const [text, g] of list) {
      let ok = (!g.re || g.re.test(src)) && (!g.no || !g.no.test(src)), error = null, lines, ops;
      if (g.out || g.has || g.draw || g.see) {
        const o = { lang, in: g.in, add: g.add, frames: g.frames, hold: g.hold, taps: g.taps, press: g.press };
        const r = await (runs[JSON.stringify(o)] = runs[JSON.stringify(o)] || check(code, { ...o, in: [...(g.in || [])] }));
        const said = r.lines.map(tidy); error = r.error; lines = said; ops = r.ops;
        if (r.error) ok = false;
        if (g.out) ok = ok && said.length === g.out.length && g.out.every((l, i) => said[i] === tidy(l));
        if (g.has) ok = ok && g.has.every(l => said.includes(tidy(l)));
        try { if (g.see) ok = ok && !!g.see(said); if (g.draw) ok = ok && !!g.draw(r.ops); } catch (_) { ok = false; } // nothing there yet to look at
      }
      out.push({ text, ok, error, lines, ops });
    }
    return out;
  }
  return { run, check, goals, explain, explainPy, W, H };
})();

/** The 400 × 300 stage that programs draw on. */
function createScreen(onTap) {
  const { W, H } = Runner, el = h('canvas', { class: 'screen', role: 'img', 'aria-label': 'What your program draws', tabindex: '0' });
  el.width = W * 2; el.height = H * 2; const c = el.getContext('2d'); c.scale(2, 2);
  let grads = {}, reveal = 0; const reset = () => { cancelAnimationFrame(reveal); grads = {}; el.width = W * 2; c.scale(2, 2); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = '#000'; }; reset();
  const paint = {
    clear(col) { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = col; c.fillRect(0, 0, W, H); },
    circle(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
    box(x, y, w, hh, col) { c.fillStyle = col; c.fillRect(x, y, w, hh); },
    line(x, y, x2, y2, col, w) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); },
    write(t, x, y, size, col) { c.fillStyle = col; c.font = `600 ${size}px Space Grotesk, sans-serif`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(t, x, y); },
  };
  // A real canvas program: the same calls, one by one
  const real = {
    call(k, a) { if (k === 'setTransform' || k === 'resetTransform') { c.setTransform(2, 0, 0, 2, 0, 0); if (k === 'setTransform' && a.length > 5) c.transform(...a); } else if (typeof c[k] === 'function') c[k](...a); },
    put(k, v) { c[k] = v && v.g ? grads[v.g] : v; }, grad(id, k, a) { grads[id] = c[k](...a); }, stop(id, n, col) { grads[id]?.addColorStop(n, col); },
    scene(bg, items, pens, first) { cancelAnimationFrame(reveal); const all = items.length; if (!first || all < 3 || reducedMotion()) return scene(bg, items, pens); const t0 = performance.now(), long = Math.min(2500, all * 60); const go = t => { const n = Math.ceil((t - t0) / long * all); if (n >= all) return scene(bg, items, pens); scene(bg, items.slice(0, Math.max(0, n)), []); reveal = requestAnimationFrame(go); }; go(t0); }, // the first picture appears bit by bit, the way a turtle draws
  };
  const X = x => W / 2 + x, Y = y => H / 2 - y;
  const SHAPES = { classic: [[0, 0], [-9, 5], [-7, 0], [-9, -5]], arrow: [[0, 0], [-10, 10], [-10, -10]], triangle: [[11, 0], [-6, 10], [-6, -10]], square: [[10, 10], [-10, 10], [-10, -10], [10, -10]] };
  function stamp(x, y, dir, shape, fill, edge, size) {
    if (shape === 'blank') return; c.save(); c.translate(X(x), Y(y)); c.rotate(-dir * Math.PI / 180); c.scale(size, size); c.fillStyle = fill; c.strokeStyle = edge; c.lineWidth = 1; c.beginPath();
    if (shape === 'circle') c.arc(0, 0, 10, 0, 7); else if (shape === 'turtle') { for (const [a, b, r] of [[14, 0, 4], [7, 8, 3], [7, -8, 3], [-7, 8, 3], [-7, -8, 3]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); } c.moveTo(11, 0); c.ellipse(0, 0, 11, 9, 0, 0, 7); } else (SHAPES[shape] || SHAPES.classic).forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
    c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function scene(bg, items, pens) {
    paint.clear(bg); c.lineCap = 'round'; c.lineJoin = 'round'; c.textBaseline = 'alphabetic';
    for (const [k, ...a] of items) {
      if (k === 'line') { c.strokeStyle = a[4]; c.lineWidth = a[5]; c.beginPath(); c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(a[2]), Y(a[3])); c.stroke(); } else if (k === 'dot') { c.fillStyle = a[3]; c.beginPath(); c.arc(X(a[0]), Y(a[1]), Math.abs(a[2] / 2), 0, 7); c.fill(); }
      else if (k === 'fill') { c.fillStyle = a[1]; c.beginPath(); a[0].forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.fill(); } else if (k === 'stamp') stamp(...a);
      else if (k === 'write') { c.fillStyle = a[7]; c.font = `${/italic/.test(a[6]) ? 'italic ' : ''}${/bold/.test(a[6]) ? 'bold ' : ''}${a[5] * 4 / 3}px "${String(a[4]).replace(/["\\]/g, '')}", sans-serif`; c.textAlign = /^(center|right)$/.test(a[3]) ? a[3] : 'left'; c.fillText(a[0], X(a[1]), Y(a[2])); }
    }
    for (const p of pens) stamp(...p.slice(0, 6), p[7]);
  }
  el.addEventListener('pointerdown', e => { const b = el.getBoundingClientRect(); onTap && onTap(Math.round((e.clientX - b.x) / b.width * W), Math.round((e.clientY - b.y) / b.height * H)); });
  return { el, reset, draw(ops) { for (const [k, ...a] of ops) { if (Object.hasOwn(real, k)) { try { real[k](...a); } catch (_) { /* a real canvas skips what it can't draw */ } } else { c.fillStyle = '#000'; c.strokeStyle = '#000'; if (Object.hasOwn(paint, k)) paint[k](...a); } } } };
}
