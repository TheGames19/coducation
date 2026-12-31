// Runs a learner's web app: as many files as they like, linked together the way real sites are.
// Pages, <link>, <script>, import/export, fetch of the app's own files and localStorage all work as
// they do in a browser. An app is kept as one piece of text: a line like "==== app.js ====" starts
// each file, and a * after it marks the file that is open in the editor.
const APP_FILE = /^==== ([\w./-]+) ====(\*?)$/;
const joinFiles = (files, open) => Object.entries(files).map(([n, c]) => `==== ${n} ====${n === open ? '*' : ''}\n${c}`).join('\n');
function splitFiles(text) {
  const files = {}; let open = '', cur = '';
  for (const line of text.split('\n')) { const m = line.match(APP_FILE); if (m) { cur = m[1]; files[cur] = []; if (m[2]) open = cur; } else if (cur) files[cur].push(line); }
  for (const n in files) files[n] = files[n].join('\n');
  if (!cur) files['index.html'] = text;
  return { files, open: open || Object.keys(files)[0] };
}
const AppRun = (() => {
  const kind = n => n.split('.').pop(), outside = u => /^(\w+:|\/\/)/.test(u);
  /** Where a link leads, from the file it is written in. */
  const path = (ref, from = '') => { try { return decodeURIComponent(new URL(ref, 'http://app/' + from).pathname.slice(1)) || 'index.html'; } catch (_) { return ref; } };
  const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')); return m ? m[1] ?? m[2] ?? m[3] : null; };
  const isStyle = tag => /stylesheet/i.test(attr(tag, 'rel') || '');
  const IMPORT = /^(\s*(?:import\s*|(?:import|export)\b[^'"`;=(]*?\bfrom\s*))(["'])([^"'\n]+)\2/gm;
  const blank = s => s.replace(/[^\n]/g, ' '), noComments = (n, s) => (kind(n) === 'html' ? s.replace(/<!--[\s\S]*?-->/g, blank) : kind(n) === 'css' ? s.replace(/\/\*[\s\S]*?\*\//g, blank) : kind(n) === 'js' ? s.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[^:"'`\\])\/\/.*/gm, '$1') : s);

  /** Links to files that aren't there. These say nothing useful in a browser, so they're explained here. */
  function problems(files, page) {
    const out = [], lineOf = (s, i) => s.slice(0, i).split('\n').length, seen = new Set();
    const look = (from, ref, line) => {
      if (outside(ref)) { out.push({ file: from, line, msg: `\`${ref}\` is on another website. Here, an app can only use its own files.` }); return null; }
      const p = path(ref, from); if (files[p] !== undefined) return p;
      const base = p.split('/').pop().toLowerCase(), like = Object.keys(files).find(f => f.split('/').pop().toLowerCase() === base);
      out.push({ file: from, line, msg: `There’s no file called \`${p}\`. ${like ? `Did you mean \`${like}\`? Folders and capital letters matter.` : 'Check the spelling and the folder, or make the file.'}` }); return null;
    };
    const visit = f => { if (!f || seen.has(f) || kind(f) !== 'js') return; seen.add(f); const src = noComments(f, files[f]); for (const m of src.matchAll(IMPORT)) if (/^[./]/.test(m[3])) visit(look(f, m[3], lineOf(src, m.index + m[0].length))); };
    const html = noComments(page, files[page] || '');
    for (const m of html.matchAll(/<(link|script)\b[^>]*>/gi)) { const css = m[1].toLowerCase() === 'link', ref = attr(m[0], css ? 'href' : 'src'); if (ref && (!css || isStyle(m[0]))) visit(look(page, ref, lineOf(html, m.index))); }
    return out;
  }
  /** The first JSON file that can't be read, and where it goes wrong. */
  function brokenJson(files) {
    for (const n in files) if (kind(n) === 'json') try { JSON.parse(files[n]); } catch (e) { const at = /position (\d+)/.exec(e.message); return { file: n, line: at ? files[n].slice(0, Number(at[1])).split('\n').length : 0, msg: 'This isn’t good JSON. Names and words need "double quotes", and there’s no comma after the last thing.', raw: e.message }; }
    return null;
  }
  function explain(m, line, file, files) {
    m = String(m).replace(/^Uncaught (\(in promise\) )?/, ''); let x;
    const say = msg => ({ msg, line, file, raw: m });
    if ((x = m.match(/module '(?:app:\/)?([^']+)' does not provide an export named '(\w+)'/))) return say(`\`${x[1].split('/').pop()}\` doesn’t share anything called \`${x[2]}\`. Put \`export\` in front of it in that file, and check the spelling.`);
    if ((x = m.match(/Failed to resolve module specifier "([^"]+)"/))) { for (const n in files) for (const i of kind(n) === 'js' ? noComments(n, files[n]).matchAll(IMPORT) : []) if (i[3] === x[1]) { file = n; line = files[n].slice(0, i.index + i[0].length).split('\n').length; } return say(`Start the file’s name with \`./\`, like \`"./${x[1]}"\`.`); }
    if (/import statement outside a module|Unexpected token 'export'/.test(m)) return say('`import` and `export` only work in a module. In the HTML, use `<script type="module" src="...">`.');
    // The browser hides what went wrong when a module stops while it's loading. It's nearly always a data file.
    if (/^Script error/.test(m)) { const bad = brokenJson(files); return bad || say('The app stopped while it was loading. Check the lines with `await`, and the files they load.'); }
    if (/is not valid JSON|JSON\.parse|Unexpected end of JSON/i.test(m)) return say('That text isn’t good JSON. Names and words need "double quotes", and there’s no comma after the last thing.');
    if (/Failed to fetch/.test(m)) return say('`fetch` can only load this app’s own files here.');
    if (/\bof null\b|null is not/.test(m)) return say('Your code looked for something that isn’t on the page. Check the name in `querySelector`, and that the script tag has `defer` or `type="module"`.');
    return { ...WebRun.explain(m, line, (files[file] || '')), file };
  }

  // Runs inside the page, before anything else does.
  function boot(app) {
    const send = m => parent.postMessage(m, '*'), names = window.__files = {}, urls = {}, where = u => new URL(u, 'http://app/' + app.page);
    for (const [n, src] of Object.entries(app.scripts)) { urls['app:/' + n] = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })); names[urls['app:/' + n]] = n; }
    const storage = (start, changed) => {
      const mem = new Map(Object.entries(start)), has = k => typeof k === 'string' && mem.has(k);
      const api = { getItem: k => (mem.has(String(k)) ? mem.get(String(k)) : null), setItem(k, v) { mem.set(String(k), String(v)); changed(mem); }, removeItem(k) { mem.delete(String(k)); changed(mem); }, clear() { mem.clear(); changed(mem); }, key: i => [...mem.keys()][i] ?? null };
      return new Proxy({}, { get: (_, k) => (k === 'length' ? mem.size : api[k] || (has(k) ? mem.get(k) : undefined)), set(_, k, v) { api.setItem(k, v); return true; }, has: (_, k) => has(k) || k in api, deleteProperty(_, k) { api.removeItem(k); return true; }, ownKeys: () => [...mem.keys()], getOwnPropertyDescriptor: (_, k) => (has(k) ? { value: mem.get(k), enumerable: true, configurable: true, writable: true } : undefined) });
    };
    Object.defineProperty(window, 'localStorage', { configurable: true, value: storage(app.saved, mem => send({ t: 'keep', v: Object.fromEntries(mem) })) });
    Object.defineProperty(window, 'sessionStorage', { configurable: true, value: storage({}, () => {}) });
    window.fetch = async u => { const at = where(typeof u === 'string' ? u : u.url || u.href), p = decodeURIComponent(at.pathname.slice(1)); if (at.host !== 'app') throw new TypeError('Failed to fetch'); return Object.hasOwn(app.files, p) ? new Response(app.files[p], { status: 200 }) : new Response('Not found', { status: 404, statusText: 'Not Found' }); };
    addEventListener('unhandledrejection', e => { e.preventDefault(); const m = /(blob:\S+?):(\d+):\d+/.exec(e.reason && e.reason.stack || ''); send({ t: 'err', m: String(e.reason && e.reason.message || e.reason), line: m ? Number(m[2]) : 0, file: m && names[m[1]] }); });
    addEventListener('submit', e => { if (!e.defaultPrevented) { e.preventDefault(); send({ t: 'reload' }); } });
    document.write('<script type="importmap">' + JSON.stringify({ imports: urls }) + '<\/script>' + app.html.replace(/app:\/[\w./-]+/g, u => urls[u] || u));
  }
  function build(files, { page = 'index.html', saved = {}, check } = {}) {
    const safe = s => s.replace(/<\/(script|style)/gi, '<\\/$1'), scripts = {}, js = v => JSON.stringify(v).replace(/</g, '\\u003c');
    for (const n in files) if (kind(n) === 'js') scripts[n] = WebRun.guard(files[n].replace(IMPORT, (all, a, q, ref) => (/^[./]/.test(ref) ? `${a}${q}app:/${path(ref, n)}${q}` : all)).replace(/\bimport\(\s*(["'])([./][^"']*)\1/g, (all, q, ref) => `import(${q}app:/${path(ref, n)}${q}`));
    const html = WebRun.pics((files[page] || '').replace(/<!--[\s\S]*?-->/g, ''))
      .replace(/<link\b[^>]*>/gi, tag => { if (!isStyle(tag)) return tag; const css = files[path(attr(tag, 'href') || '', page)]; return css === undefined ? '' : `<style>${safe(css)}</style>`; })
      .replace(/<script\b[^>]*>/gi, tag => { const ref = attr(tag, 'src'); return ref === null ? tag : tag.replace(ref, () => (outside(ref) ? 'data:,' : 'app:/' + path(ref, page))); });
    const after = check ? `addEventListener('load', () => { let waits = 0; const go = async () => { if (!document.documentElement.getBoundingClientRect().width && waits++ < 200) return setTimeout(go, 15); let ok = false; try { ok = !!(await (${check})(window.__t)); } catch (_) {} parent.postMessage({ t: 'done', ok }, '*'); }; setTimeout(go, 40); });` : '';
    return `<!DOCTYPE html><html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline' blob:; form-action 'none'"><script>(${WebRun.harness})();${after.replace(/<\/script/gi, '<\\/script')}(${boot})(${js({ page, saved, files, scripts, html })});<\/script>`;
  }
  const frame = cls => h('iframe', { class: cls, sandbox: 'allow-scripts allow-forms', title: 'Your web app' });

  /** Opens the app out of sight and runs one check in it. Resolves to { ok, saved }. */
  function once(files, page, saved, check) {
    return new Promise(done => {
      const f = frame('ghost-frame'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
      const end = ok => { clearTimeout(t); removeEventListener('message', hear); f.remove(); done({ ok, saved }); };
      const hear = e => { if (e.source !== f.contentWindow) return; if (e.data.t === 'keep') saved = kept(e.data.v); else if (e.data.t === 'reload') end(false); else if (e.data.t === 'done') end(!!e.data.ok); };
      const t = setTimeout(() => end(false), 12000); addEventListener('message', hear); f.srcdoc = build(files, { page, saved, check }); document.body.append(f);
    });
  }
  /**
   * Checks an app. A goal can use: dom (runs in the page, may be async), again (the same, after the page is opened a second
   * time), page, saved (what localStorage starts with), without (a file to take away first), swap (files to change first), has (a file that must exist), and re / no, in one file with `in`.
   */
  function goals(list, text) {
    const { files } = splitFiles(text), clean = Object.fromEntries(Object.entries(files).map(([n, s]) => [n, noComments(n, s)])), all = Object.values(clean).join('\n');
    return Promise.all(list.map(async ([label, r]) => {
      const src = r.in ? clean[r.in] : all; let ok = src !== undefined && (!r.has || files[r.has] !== undefined) && (!r.re || r.re.test(src)) && (!r.no || !r.no.test(src));
      if (ok && r.dom) { const use = { ...files }; delete use[r.without]; Object.assign(use, r.swap); const one = await once(use, r.page, r.saved || {}, r.dom.toString()); ok = one.ok; if (ok && r.again) ok = (await once(use, r.page, one.saved, r.again.toString())).ok; }
      return { text: label, ok };
    }));
  }
  /** What an app put in localStorage, kept to a sensible size. */
  const kept = v => { const out = {}; let size = 0; if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { size += k.length + String(x).length; if (size > 60000) break; out[k] = String(x); } return out; };
  return { build, goals, problems, brokenJson, explain, frame, path, kind, kept };
})();

/** The editor, files, live app and goals for a web app. saveKey: keep its localStorage under this name on this device. */
function createAppBench({ code, goals, onPass, onChange, onRun, saveKey, name = () => 'my-app' }) {
  const eds = {}, dataKey = saveKey && `appdata:${Store.me().id}:${saveKey}`; let cur = '', page = 'index.html', saved = AppRun.kept(dataKey && Store.read(dataKey)), t = 0, gone = false, turn = 0;
  const tabs = h('div', { class: 'file-tabs', role: 'group', 'aria-label': 'Files' }), host = h('div', { class: 'files' }), list = goals && h('ul', { class: 'goals' }), note = h('div', { class: 'run-note', 'aria-live': 'polite' }), out = h('div', { class: 'console', hidden: true, role: 'log', 'aria-label': 'Console' });
  const address = h('span', {}), wipe = h('button', { type: 'button', hidden: true, onclick: () => { keep({}); show(); toast('Saved data cleared.', '🧹'); } }, 'Clear saved data');
  let view = AppRun.frame('page-view'); const holder = h('div', { class: 'page-box' }, h('div', { class: 'page-bar' }, h('button', { type: 'button', 'aria-label': 'Reload the page', title: 'Reload the page', onclick: () => show() }, '↻'), address, wipe), view);
  const files = () => Object.fromEntries(Object.entries(eds).map(([k, e]) => [k, e.value])), value = () => joinFiles(files(), cur);
  const changed = () => { onChange && onChange(value()); clearTimeout(t); t = setTimeout(show, 700); };
  function keep(v) { saved = AppRun.kept(v); wipe.hidden = !Object.keys(saved).length; if (dataKey) Store.write(dataKey, saved); }
  function pick(n) {
    cur = n; Object.entries(eds).forEach(([k, e]) => { e.el.hidden = k !== n; });
    tabs.replaceChildren(...Object.keys(eds).filter(k => !/(^|\/)\./.test(k)).map(k => h('button', { type: 'button', 'aria-pressed': String(k === n), onclick: () => pick(k) }, k)), h('button', { type: 'button', class: 'plus', onclick: add }, '+ New file'), n !== 'index.html' && h('button', { type: 'button', class: 'plus', 'aria-label': `Delete ${n}`, title: `Delete ${n}`, onclick: () => drop(n) }, '🗑️') || '');
  }
  function put(n, text) { eds[n] = createEditor(text, { lang: AppRun.kind(n), onChange: changed, onRun: run, label: n }); host.append(eds[n].el); }
  function fill(text) { host.replaceChildren(); for (const k in eds) delete eds[k]; const p = splitFiles(text); for (const n in p.files) put(n, p.files[n]); page = 'index.html'; pick(p.open); }
  async function add() {
    const name = h('input', { class: 'field', placeholder: 'about.html', 'aria-label': 'File name', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: '40' });
    if (!await dialog('New file', h('div', {}, h('p', {}, 'End the name with .html, .css, .js or .json. For a folder, write it first, like js/data.js.'), name), [{ label: 'Cancel', value: false, kind: 'ghost' }, { label: 'Make it', value: true }]) || gone) return;
    const n = name.value.trim(); if (!/^([\w-]+\/)*[\w-]+\.(html|css|js|json)$/.test(n)) return toast('That name won’t work. Try something like about.html', '✏️');
    if (eds[n]) { pick(n); return toast('You already have that file.', '📄'); } if (Object.keys(eds).length >= 20) return toast('That’s a lot of files! Delete one first.', '📦');
    put(n, ''); pick(n); eds[n].area.focus(); changed();
  }
  async function drop(n) { if (await dialog(`Delete ${n}?`, h('p', {}, 'Everything in this file will be gone.'), [{ label: 'Keep it', value: false }, { label: 'Delete', value: true, kind: 'danger' }]) && !gone) { eds[n].el.remove(); delete eds[n]; if (page === n) page = 'index.html'; pick('index.html'); changed(); } }
  const drawGoals = res => list && list.replaceChildren(...goals.map(([g], i) => h('li', { class: res && res[i].ok ? 'done' : '' }, h('span', { class: 'tick' }, res && res[i].ok ? '✓' : ''), h('span', {}, rich(g)))));
  function oops(x) { if (note.querySelector('.oops')) return; if (eds[x.file]) eds[x.file].mark(x.line); note.replaceChildren(h('div', { class: 'oops' }, h('b', {}, x.file ? `Error in ${x.line ? `line ${x.line} of ` : ''}${x.file}` : 'Oops!'), h('p', {}, rich(x.msg)), x.raw && h('small', {}, `The browser says: ${x.raw}`))); }
  function open() { const f = files(), nv = AppRun.frame('page-view'); address.textContent = 'my-app.com/' + (page === 'index.html' ? '' : page); out.replaceChildren(); out.hidden = true; nv.srcdoc = AppRun.build(f, { page, saved }); view.replaceWith(nv); view = nv; }
  function show() {
    clearTimeout(t); if (gone) return; const mine = ++turn, text = value(), f = files(); note.replaceChildren(); Object.values(eds).forEach(e => e.mark(0)); if (f[page] === undefined) page = 'index.html';
    const bad = AppRun.problems(f, page); if (bad.length) oops(bad[0]); open();
    if (goals) AppRun.goals(goals, text).then(res => { if (mine !== turn || gone) return; drawGoals(res); if (res.every(r => r.ok)) onPass && onPass(text); });
  }
  function run() { onRun && onRun(value()); Sound.play('tap'); page = 'index.html'; show(); if (!showOutput(box) && holder.getBoundingClientRect().bottom > innerHeight) holder.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' }); }
  const hear = e => {
    if (e.source !== view.contentWindow) return; const d = e.data;
    if (d.t === 'say') { out.hidden = false; out.append(h('p', {}, String(d.v))); out.scrollTop = out.scrollHeight; }
    else if (d.t === 'keep') keep(d.v);
    else if (d.t === 'err') oops(AppRun.explain(d.m, Number(d.line) || 0, eds[d.file] ? d.file : '', files()));
    else if (d.t === 'reload') { open(); toast('The form reloaded the page. event.preventDefault() stops that.', '🔄'); }
    else if (d.t === 'link') { const to = String(d.v), p = AppRun.path(to, page); if (!/^(\w+:|\/\/)/.test(to) && eds[p] && AppRun.kind(p) === 'html') { page = p; note.replaceChildren(); const bad = AppRun.problems(files(), p); if (bad.length) oops(bad[0]); open(); } else toast(/^\w+:/.test(to) ? `That link goes to ${to.slice(0, 60)}` : `There’s no page called ${p.slice(0, 40)}`, '🔗'); }
  };
  addEventListener('message', hear); fill(code); drawGoals(); keep(saved); setTimeout(show);
  const box = h('div', { class: 'bench' }, h('div', { class: 'bench-code' }, tabs, host, h('div', { class: 'row bench-row' }, h('button', { class: 'btn run', onclick: run }, '▶ Run'), h('small', { class: 'hint' }, 'The app updates as you type.'), saveKey && h('button', { class: 'btn small ghost', onclick: () => Zip.download(name(), files()) }, '⬇️ Download my app'))), h('div', { class: 'bench-out' }, list, note, holder, out));
  return { el: box, get value() { return value(); }, set(v) { fill(v); keep({}); show(); }, halt() {}, destroy() { gone = true; clearTimeout(t); removeEventListener('message', hear); } };
}
