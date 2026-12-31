// Shows a learner's web page in a sandboxed frame, and checks it. A page is kept as one piece of
// text: the HTML, then the CSS and JavaScript after marker lines (see joinPage / splitPage).
const PAGE_CSS = '/*== style.css ==*/', PAGE_JS = '/*== script.js ==*/';
const joinPage = ({ html = '', css, js }) => html + (css !== undefined ? `\n${PAGE_CSS}\n${css}` : '') + (js !== undefined ? `\n${PAGE_JS}\n${js}` : '');
function splitPage(text) {
  const out = {}; let rest = text; const j = rest.lastIndexOf(`\n${PAGE_JS}\n`); if (j >= 0) { out.js = rest.slice(j + PAGE_JS.length + 2); rest = rest.slice(0, j); }
  const c = rest.lastIndexOf(`\n${PAGE_CSS}\n`); if (c >= 0) { out.css = rest.slice(c + PAGE_CSS.length + 2); rest = rest.slice(0, c); }
  return { html: rest, ...out };
}
const WebRun = (() => {
  const PICS = { cat: '🐱', dog: '🐶', pizza: '🍕', rocket: '🚀', robot: '🤖', dragon: '🐉', beach: '🏖️', cake: '🎂' };
  const pic = e => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"><rect width="120" height="120" rx="14" fill="#cfe6ff"/><text x="60" y="84" font-size="66" text-anchor="middle">${e}</text></svg>`);
  // Runs inside the page, before anything the learner wrote.
  function harness() {
    const send = m => parent.postMessage(m, '*'); let lines = 0, t0 = 0;
    const show = v => (typeof v === 'string' ? v : v instanceof Element ? `<${v.tagName.toLowerCase()}>` : (() => { try { return JSON.stringify(v) ?? String(v); } catch (_) { return String(v); } })());
    window.__tick = () => { const n = performance.now(); if (!t0) { t0 = n; setTimeout(() => { t0 = 0; }); } else if (n - t0 > 2000) { t0 = 0; throw new Error('STUCK'); } };
    const say = k => (...a) => { if (++lines <= 200) send({ t: 'say', k, v: a.map(show).join(' ').slice(0, 2000) }); }; console.log = console.info = window.alert = say(); console.warn = say('warn'); console.error = say('error');
    addEventListener('error', e => { if (e.target === window) { e.preventDefault(); send({ t: 'err', m: e.message, line: /^blob:/.test(e.filename) ? e.lineno : 0, file: (window.__files || {})[e.filename] }); } });
    addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented) return; e.preventDefault(); if (a.getAttribute('href')[0] === '#') { const to = document.getElementById(a.getAttribute('href').slice(1)); if (to) to.scrollIntoView(); else scrollTo(0, 0); } else { send({ t: 'link', v: a.getAttribute('href') }); } });
    if (window.__page) addEventListener('submit', e => { e.preventDefault(); send({ t: 'sent' }); }); // web apps handle this themselves (see apprun.js)
    const all = s => /^(html|body)$/.test(s) ? [s === 'body' ? document.body : document.documentElement] : [...document.body.querySelectorAll(s)].filter(x => x.tagName !== 'SCRIPT'), one = s => all(s)[0];
    const rules = l => [...l].flatMap(r => [r, ...(r.cssRules ? rules(r.cssRules) : [])]);
    window.__t = { one, all, text: s => (one(s) ? one(s).textContent.trim() : ''), css: (s, p) => { const el = typeof s === 'string' ? one(s) : s; return el ? getComputedStyle(el)[p] : ''; }, px: (s, p) => parseFloat(window.__t.css(s, p)) || 0,
      color: c => { const d = document.createElement('i'); d.style.color = c; document.body.append(d); const v = getComputedStyle(d).color; d.remove(); return v; },
      rule: re => rules([...document.styleSheets].flatMap(s => [...s.cssRules])).find(r => re.test(r.selectorText || r.cssText)), click: s => { const e = typeof s === 'string' ? one(s) : s; if (e) e.click(); }, type: (s, v) => { const e = one(s); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } },
      submit: s => { const f = one(s); if (f) f.requestSubmit(); }, wait: ms => new Promise(r => setTimeout(r, ms)) };
  }
  /** Adds a check inside every loop, so one that never ends can't freeze the page. */
  function guard(js) {
    let out = '', i = 0; const skip = /\/\/.*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\b(?:for|while)\s*(?=\()|\bdo\s*\{/g;
    for (let m; (m = skip.exec(js));) {
      if (/^do/.test(m[0])) { out += js.slice(i, skip.lastIndex) + '__tick();'; i = skip.lastIndex; continue; } if (!/^(for|while)/.test(m[0])) continue;
      let d = 0, k = skip.lastIndex; for (; k < js.length; k++) { if (js[k] === '(') d++; else if (js[k] === ')' && !--d) { k++; break; } }
      const b = js.slice(k).match(/^\s*\{/); if (b) { k += b[0].length; out += js.slice(i, k) + '__tick();'; i = k; skip.lastIndex = k; }
    }
    return out + js.slice(i);
  }
  /** Swaps names like cat.png for pictures that come with the app. */
  const pics = html => html.replace(/(<img\b[^>]*?\bsrc\s*=\s*["']?)(?:images\/)?(\w+)\.(?:png|jpg|jpeg|gif|svg)/gi, (all, pre, n) => (PICS[n.toLowerCase()] ? pre + pic(PICS[n.toLowerCase()]) : all));
  function build(page, checks) {
    const { html, css = '', js } = splitPage(page), safe = s => s.replace(/<\/(script|style)/gi, '<\\/$1');
    const body = pics(html);
    const after = `// A new frame can finish loading before anything on it is laid out, and then every box measures 0.
addEventListener('load', () => { let waits = 0; const check = () => { if (!document.documentElement.getBoundingClientRect().width && waits++ < 200) return setTimeout(check, 15); const f = [${(checks || []).map(c => (c ? `(${c})` : 'null')).join(',')}]; parent.postMessage({ t: 'done', ok: f.map(g => { try { return g ? !!g(window.__t) : true; } catch (_) { return false; } }) }, '*'); };
${js ? `const s = document.createElement('script'); s.src = URL.createObjectURL(new Blob([${JSON.stringify(guard(js)).replace(/</g, '\\u003c')}], { type: 'text/javascript' })); s.onload = s.onerror = () => setTimeout(check, 30); document.body.append(s);` : 'check();'} });`;
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline' blob:; form-action 'none'"><script>window.__page = 1;(${harness})();${after}<\/script><style>${safe(css)}</style></head><body>${body}</body></html>`;
  }
  const frame = cls => { const f = h('iframe', { class: cls, sandbox: 'allow-scripts allow-forms', title: 'Your web page' }); return f; };
  function explain(m, line, js = '') { return m && /STUCK/.test(m) ? { msg: 'A loop never ends, so I stopped it.', line: 0 } : /\bof null\b|null is not/.test(m) ? { msg: 'Your code looked for something that isn’t on the page. Check the name in `querySelector`. A class starts with a dot and an id with `#`.', line, raw: String(m) } : Runner.explain(String(m), line, js.split('\n').length); }
  /** Checks a page out of sight. Resolves to [{ text, ok, error }]. Goals with `at` are checked on a page that wide. */
  async function goals(list, page) {
    const sizes = [...new Set(list.map(([, r]) => r.at || 0))], out = []; if (!sizes.length) return out;
    await Promise.all(sizes.map(async at => { const mine = list.filter(([, r]) => (r.at || 0) === at), res = await check(mine, page, at); mine.forEach((g, i) => { out[list.indexOf(g)] = res[i]; }); }));
    return out;
  }
  function check(list, page, at) {
    return new Promise(done => {
      const parts = splitPage(page), src = { html: parts.html.replace(/<!--[\s\S]*?-->/g, ''), css: (parts.css || '').replace(/\/\*[\s\S]*?\*\//g, ''), js: (parts.js || '').replace(/\/\/.*/g, '') }, text = src.html + '\n' + src.css + '\n' + src.js; const f = frame('ghost-frame'); let error = null; if (at) f.style.width = at + 'px'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
      const end = ok => { clearTimeout(t); removeEventListener('message', hear); f.remove(); done(list.map(([g, r], i) => ({ text: g, ok: !!(ok && ok[i]) && (!r.re || r.re.test(text)) && (!r.no || !r.no.test(text)), error }))); };
      const hear = e => { if (e.source !== f.contentWindow) return; if (e.data.t === 'err') error = explain(e.data.m, e.data.line, parts.js); else if (e.data.t === 'done') end(Array.isArray(e.data.ok) ? e.data.ok : null); };
      const t = setTimeout(() => end(null), 15000); addEventListener('message', hear); f.srcdoc = build(page, list.map(([, r]) => r.dom && r.dom.toString())); document.body.append(f);
    });
  }
  /** The picture for a name like images/cat.png, if there is one. */
  const picture = ref => { const e = PICS[ref.split('/').pop().replace(/\.\w+$/, '').toLowerCase()]; return e && pic(e); };
  return { build, goals, explain, frame, guard, harness, pics, picture };
})();
/** The editor, live page and goals for HTML, CSS and page JavaScript. */
function createWebBench({ code, goals, onPass, onChange, onRun }) {
  const parts = splitPage(code), names = { html: 'index.html', css: 'style.css', js: 'script.js' }, eds = {}; let cur = parts.js !== undefined && goals && /script/.test(goals.at) ? 'js' : 'html', t = 0, gone = false, turn = 0;
  const tabs = h('div', { class: 'file-tabs', role: 'group', 'aria-label': 'Files' }), host = h('div', { class: 'files' }), list = goals && h('ul', { class: 'goals' }), note = h('div', { class: 'run-note', 'aria-live': 'polite' }), out = h('div', { class: 'console', hidden: true, role: 'log' });
  // Pages that change with the screen can be seen the size of a phone or a computer.
  let size = ''; const sizes = h('div', { class: 'page-sizes', role: 'group', 'aria-label': 'Screen size', hidden: true });
  const fit = () => { const room = holder.clientWidth, w = sizes.hidden ? 0 : { phone: 360, computer: 960 }[size] || 0, by = w && room ? Math.min(1, room / w) : 1; view.style.cssText = w ? `width:${w}px;height:${Math.round(340 / by)}px;transform:scale(${by});transform-origin:0 0;margin:0 ${Math.max(0, (room - w * by) / 2)}px ${by < 1 ? Math.round(340 - 340 / by) : 0}px` : ''; };
  const drawSizes = () => { sizes.replaceChildren(...[['phone', '📱 Phone'], ['computer', '💻 Computer']].map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(size === k), onclick: () => { size = size === k ? '' : k; drawSizes(); fit(); } }, t))); }; drawSizes();
  let view = WebRun.frame('page-view'); const holder = h('div', { class: 'page-box' }, h('div', { class: 'page-bar' }, h('i'), h('i'), h('i'), h('span', { 'aria-hidden': 'true' }, 'my-page.com'), sizes), view);
  const value = () => joinPage(Object.fromEntries(Object.entries(eds).map(([k, e]) => [k, e.value])));
  const pickTab = k => { cur = k; Object.entries(eds).forEach(([n, e]) => { e.el.hidden = n !== k; }); tabs.replaceChildren(...Object.keys(eds).map(n => h('button', { 'aria-pressed': String(n === k), onclick: () => pickTab(n) }, names[n]))); };
  const soon = () => { onChange && onChange(value()); clearTimeout(t); t = setTimeout(show, 600); };
  function fill(p) { host.replaceChildren(); for (const k of Object.keys(eds)) delete eds[k]; for (const k of ['html', 'css', 'js']) if (p[k] !== undefined) { eds[k] = createEditor(p[k], { lang: k, onChange: soon, onRun: run, label: names[k] }); host.append(eds[k].el); } pickTab(eds[cur] ? cur : 'html'); }
  fill(parts); if (eds.css) pickTab(eds.js ? 'js' : 'css');
  const drawGoals = res => list && list.replaceChildren(...goals.map(([g], i) => h('li', { class: res && res[i].ok ? 'done' : '' }, h('span', { class: 'tick' }, res && res[i].ok ? '✓' : ''), h('span', {}, rich(g)))));
  function show() {
    clearTimeout(t); if (gone) return; const mine = ++turn, page = value(); out.replaceChildren(); out.hidden = true; note.replaceChildren(); if (eds.js) eds.js.mark(0);
    const nv = WebRun.frame('page-view'); nv.srcdoc = WebRun.build(page); view.replaceWith(nv); view = nv; sizes.hidden = !/@media|(max|min)-width|\d(%|vw)\s*;|sticky/.test(eds.css ? eds.css.value : ''); fit();
    if (goals) WebRun.goals(goals, page).then(res => { if (mine !== turn || gone) return; drawGoals(res); if (res.every(r => r.ok)) onPass && onPass(page); });
  }
  function run() { onRun && onRun(value()); Sound.play('tap'); show(); if (!showOutput(box) && holder.getBoundingClientRect().bottom > innerHeight) holder.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' }); }
  const hear = e => { if (e.source !== view.contentWindow) return; const d = e.data;
    if (d.t === 'say') { out.hidden = false; out.append(h('p', {}, String(d.v))); out.scrollTop = out.scrollHeight; } else if (d.t === 'link') toast(`That link goes to ${String(d.v).slice(0, 60)}`, '🔗');
    else if (d.t === 'sent') toast('Sent! Everything was filled in right. (Here it doesn’t really go anywhere.)', '📨');
    else if (d.t === 'err') { const x = WebRun.explain(d.m, d.line, eds.js && eds.js.value); if (eds.js) eds.js.mark(x.line); note.replaceChildren(h('div', { class: 'oops' }, h('b', {}, x.line ? `Error on line ${x.line} of script.js` : 'Oops!'), h('p', {}, rich(x.msg)))); } };
  const watch = new ResizeObserver(fit); watch.observe(holder);
  addEventListener('message', hear); drawGoals(); setTimeout(show);
  const box = h('div', { class: 'bench' }, h('div', { class: 'bench-code' }, tabs, host, h('div', { class: 'row bench-row' }, h('button', { class: 'btn run', onclick: run }, '▶ Run'), h('small', { class: 'hint' }, 'The page updates as you type.'))), h('div', { class: 'bench-out' }, list, note, holder, out));
  return { el: box, get value() { return value(); }, set(v) { fill(splitPage(v)); show(); }, halt() {}, destroy() { gone = true; clearTimeout(t); watch.disconnect(); removeEventListener('message', hear); } };
}
