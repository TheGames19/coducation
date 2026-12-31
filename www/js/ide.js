// The Coducation IDE, at /ide: files on the left, tabs on top, a browser that is a tab too, and a
// terminal below. For people who have finished Web Apps. It has its own screen, without the app's header.
// A project is saved like any other web app (see joinFiles). Files whose name starts with a dot are
// hidden: .keep holds an empty folder open, and .guide is the step a guided project has reached.
const IDE_NAME = /^(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)*\.(html|css|js|json|md|txt)$/, IDE_FILES = 40;
const IDE_BLANK = { 'index.html': DOC('My App', '  <link rel="stylesheet" href="css/style.css">\n  <script type="module" src="js/main.js"></script>\n', '  <h1>My app</h1>'), 'css/style.css': 'body {\n  font-family: system-ui, sans-serif;\n}\n', 'js/main.js': '' };
const ideHidden = n => /(^|\/)\./.test(n), ideKey = (p, i) => `ide:${p.id}:${i}`;
const ideDone = p => p.steps.filter((_, i) => has2(ideKey(p, i))).length;
const ideOpen = () => openAll() || courseDone('apps') || has2('ide:ok') || IDE_PROJECTS.some(p => ideDone(p));
BADGES.push({ id: 'ide1', e: '💻', n: 'Pro Tools', d: 'Finish a project in the Coducation IDE', ok: () => IDE_PROJECTS.some(p => ideDone(p) === p.steps.length) }, { id: 'ideall', e: '🏛️', n: 'Software Engineer', d: 'Finish every project in the Coducation IDE', ok: () => IDE_PROJECTS.every(p => ideDone(p) === p.steps.length) });

Screens.ide = (page, id) => (!ideOpen() ? ideGate() : id ? ideWork(page, id) : ideStart());

const ideHome = () => h('button', { class: 'ide-home', onclick: () => App.go('home') }, '🏠 ', h('span', {}, 'Home'));
function ideGate() {
  const left = unitsOf('apps').filter(u => !bossDone(u)).length;
  return h('div', { class: 'ide ide-start' }, h('header', { class: 'ide-top' }, ideHome()), h('div', { class: 'ide-page' }, h('h1', {}, 'Coducation IDE'),
    h('p', {}, 'This is where you build bigger apps, with the kind of tools professional coders use. It’s made for people who have finished the Web Apps course.'), h('p', {}, `You have ${plural(left, 'boss', 'bosses')} to beat there first.`),
    h('div', { class: 'ide-row' }, h('button', { class: 'ide-btn main', onclick: () => { Store.course = 'apps'; App.go('learn'); } }, 'Go to Web Apps'), h('button', { class: 'ide-btn', onclick: () => { Store.setStars('ide:ok', 1); App.render(); } }, 'I already know this, let me in'))));
}
function ideStart() {
  const mine = Store.programs().filter(p => p.lang === 'apps' && !p.id.startsWith('ide-'));
  const make = files => { const id = Store.newId(); if (!Store.saveProgram(id, 'My app', joinFiles(files, 'index.html'), 'apps')) return toast('You have a lot of programs! Delete one in Build first.', '📦'); Store.bump('own'); Store.save(); checkBadges(); App.go('ide/' + id); };
  return h('div', { class: 'ide ide-start' }, h('header', { class: 'ide-top' }, ideHome()), h('div', { class: 'ide-page' }, h('h1', {}, 'Coducation IDE'), h('p', {}, 'Bigger apps, and the kind of tools professional coders use.'),
    h('h2', {}, 'Learn by building'), h('div', { class: 'ide-cards' }, IDE_PROJECTS.map(p => { const n = ideDone(p), all = p.steps.length; return h('button', { onclick: () => App.go('ide/ide-' + p.id) }, h('span', { class: 'e' }, p.e), h('b', {}, p.n), h('span', {}, p.d), h('small', {}, p.learn), h('span', { class: 'ide-bar' }, h('i', { style: `width:${n / all * 100}%` })), h('small', {}, n === all ? '✓ Finished' : n ? `${n} of ${all} steps` : `${all} steps`)); })),
    h('h2', {}, 'Your own projects'), h('div', { class: 'ide-list' }, h('button', { onclick: () => make(IDE_BLANK) }, h('b', {}, '＋ New project'), h('small', {}, 'HTML, CSS and JavaScript in folders')), mine.map(p => h('button', { onclick: () => App.go('ide/' + p.id) }, h('b', {}, p.name), h('small', {}, `${plural(Object.keys(splitFiles(p.code).files).filter(n => !ideHidden(n)).length, 'file')} · ${ago(p.t)}`))))));
}

function ideWork(page, id) {
  const proj = IDE_PROJECTS.find(x => 'ide-' + x.id === id); let prog = Store.program(id);
  if (!prog && proj) { if (!Store.saveProgram(id, proj.n, joinFiles({ ...proj.files, '.guide': '0' }, 'index.html'), 'apps')) { toast('You have a lot of programs! Delete one in Build first.', '📦'); return null; } prog = Store.program(id); }
  if (!prog || prog.lang !== 'apps') return null;
  const WEB = '//web', small = innerWidth < 760, memoKey = `ide:${Store.me().id}:${id}`, memo = { tabs: [], shut: [], side: !small, guide: !small, split: false, panel: 'problems', ...Store.read(memoKey, {}) }, dataKey = `appdata:${Store.me().id}:${id}`, start = splitFiles(prog.code), eds = {}, hints = {};
  if (small) memo.side = memo.guide = false;
  let files = start.files, saved = AppRun.kept(Store.read(dataKey)), cur = '', picked = '', saveT = 0, runT = 0, gone = false, turn = 0, stale = false, errors = [], hist = ['index.html'], at = 0, frame = AppRun.frame('ide-frame'), job = null, naming = null, cwd = '';
  const kind = AppRun.kind, base = n => n.split('/').pop(), dir = n => n.split('/').slice(0, -1).join('/'), shown = () => Object.keys(files).filter(n => !ideHidden(n)), isDir = d => !d || Object.keys(files).some(n => n.startsWith(d + '/'));
  const btn = (label, face, go, attrs) => h('button', { type: 'button', 'aria-label': label, title: label, onclick: go, ...attrs }, face), icon = n => h('i', { class: 'ico ico-' + kind(n), 'aria-hidden': 'true' }, { html: '<>', css: '#', js: 'JS', json: '{}', md: 'M', txt: '≡' }[kind(n)] || '•');
  const remember = () => Store.write(memoKey, memo);

  // Saving
  const state = h('span', { 'aria-live': 'polite' }, 'Saved'), name = h('input', { class: 'ide-name', value: prog.name, maxlength: '40', 'aria-label': 'Project name', oninput: () => { soon(); drawTree(); } });
  function keep() {
    clearTimeout(saveT); saveT = 0; if (gone) return; const text = joinFiles(files, files[cur] === undefined ? '' : cur);
    if (text.length > Merge.MAX_CODE) { setText(state, '⚠ Too big to save'); if (!state.classList.contains('warn')) toast('This project is too big to save. Make some files shorter, or download it.', '⚠️'); state.classList.add('warn'); return; }
    Store.saveProgram(id, name.value.trim() || 'My app', text, 'apps'); state.textContent = 'Saved'; state.classList.remove('warn');
  }
  const soon = () => { state.textContent = 'Saving…'; clearTimeout(saveT); saveT = setTimeout(keep, 500); };
  const changed = () => { soon(); clearTimeout(runT); runT = setTimeout(refresh, 800); };

  // Files. Everything that changes them goes through here, from the list as well as the terminal.
  const holdOpen = d => { if (d && !isDir(d)) files[d + '/.keep'] = ''; };
  function badName(n) { if (!IDE_NAME.test(n)) return 'Use letters, numbers and dashes, and end with .html, .css, .js, .json, .md or .txt.'; if (files[n] !== undefined) return 'There’s already a file with that name.'; const d = n.split('/'); if (d.some((_, i) => i && files[d.slice(0, i).join('/')] !== undefined)) return 'A file can’t be a folder too.'; if (isDir(n)) return 'There’s already a folder with that name.'; return shown().length >= IDE_FILES ? `A project can have ${IDE_FILES} files. Delete one first.` : ''; }
  function addFile(n, text = '') { files[n] = text; delete files[(dir(n) ? dir(n) + '/' : '') + '.keep']; after(); }
  function addFolder(d) { files[d + '/.keep'] = ''; after(); }
  const inside = p => Object.keys(files).filter(n => n === p || n.startsWith(p + '/'));
  function dropEditor(n) { if (!eds[n]) return; eds[n].help.destroy(); eds[n].el.remove(); delete eds[n]; }
  function remove(p) { const list = inside(p); for (const n of list) { delete files[n]; dropEditor(n); memo.tabs = memo.tabs.filter(t => t !== n); } holdOpen(dir(p)); if (list.includes(cur)) show(memo.tabs.at(-1) || ''); after(); }
  function move(p, to) {
    const wrong = problems().length;
    const next = {}, was = inside(p), swap = n => (was.includes(n) ? to + n.slice(p.length) : n), here = swap(cur);
    for (const n in files) next[swap(n)] = files[n]; was.forEach(dropEditor); files = next; holdOpen(dir(p)); memo.tabs = memo.tabs.map(swap); hist = hist.map(swap); if (picked) picked = swap(picked); if (cur !== here) show(here); after();
    if (problems().length > wrong) toast('Links and imports to it need the new name too. Problems will show them.', '✏️');
  }
  function setFiles(more) { for (const n in more) { files[n] = more[n]; dropEditor(n); } const back = cur; cur = ''; show(back || 'index.html'); after(); }
  function after() { if (hist.some(p => files[p] === undefined)) { hist = ['index.html']; at = 0; } drawTree(); drawTabs(); remember(); changed(); }

  // The list on the left
  const tree = h('div', { class: 'ide-tree' }), side = h('aside', { class: 'ide-files', 'aria-label': 'Files' });
  function drawTree() {
    const wrong = new Set(problems().map(x => x.file));
    const level = (d, deep) => {
      const pre = d ? d + '/' : '', dirs = [...new Set(Object.keys(files).filter(n => n.startsWith(pre) && n.slice(pre.length).includes('/')).map(n => pre + n.slice(pre.length).split('/')[0]))].sort(), here = shown().filter(n => dir(n) === d).sort(), pad = `padding-left:${8 + deep * 14}px`;
      const row = (p, folder) => naming && naming.from === p ? nameBox(pad) : h('div', { class: 'ide-file' + (p === picked ? ' on' : '') + ([...wrong].some(w => w === p || folder && w && w.startsWith(p + '/')) ? ' bad' : '') },
        h('button', { type: 'button', class: 'ide-item', style: pad, 'aria-expanded': folder ? String(!memo.shut.includes(p)) : null, 'aria-current': p === cur ? 'true' : null, onclick: () => { picked = p; if (folder) { memo.shut = memo.shut.includes(p) ? memo.shut.filter(x => x !== p) : [...memo.shut, p]; remember(); drawTree(); focusRow(p); } else { show(p); if (innerWidth < 760) flip('side', false); else focusRow(p); } }, onkeydown: e => { if (e.key === 'F2') { e.preventDefault(); rename(p); } else if (e.key === 'Delete') { e.preventDefault(); ask(p, folder); } }, 'data-p': p }, folder ? h('i', { class: 'chev' + (memo.shut.includes(p) ? '' : ' open'), 'aria-hidden': 'true' }, '›') : icon(p), h('span', {}, base(p))),
        btn(`Rename ${p}`, '✎', () => rename(p)), btn(`Delete ${p}`, '✕', () => ask(p, folder)));
      return [naming && !naming.from && naming.in === d && nameBox(pad), dirs.map(x => [row(x, true), !memo.shut.includes(x) && level(x, deep + 1)]), here.map(n => row(n, false))];
    };
    tree.replaceChildren(...level('', 0).flat(9).filter(Boolean)); title.textContent = name.value || 'My app'; if (naming) { const f = tree.querySelector('input'); if (f && document.activeElement !== f) { f.focus(); const dot = f.value.lastIndexOf('.'); f.setSelectionRange(0, dot > 0 ? dot : f.value.length); } }
  }
  const focusRow = p => tree.querySelector(`[data-p="${CSS.escape(p)}"]`)?.focus();
  function nameBox(pad) {
    const now = naming, note = h('small', { role: 'alert' }), f = h('input', { value: now.from ? base(now.from) : '', placeholder: now.folder ? 'images' : 'about.html', 'aria-label': now.from ? `New name for ${now.from}` : now.folder ? 'Folder name' : 'File name', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: '60' });
    const end = ok => {
      if (naming !== now) return; const v = f.value.trim().replace(/^\/+|\/+$/g, ''); if (!ok || !v || now.from && v === base(now.from)) { naming = null; return drawTree(); }
      const d = now.from ? dir(now.from) : now.in, n = (d ? d + '/' : '') + v, bad = now.folder ? (!/^([\w-]+\/)*[\w-]+$/.test(v) ? 'Use only letters, numbers and dashes.' : isDir(n) || files[n] !== undefined ? 'That name is taken.' : '') : now.from && shown().length >= IDE_FILES && files[n] === undefined && IDE_NAME.test(n) ? '' : badName(n);
      if (bad) { note.textContent = bad; f.classList.add('bad'); return; } naming = null; picked = n;
      if (now.from) move(now.from, n); else if (now.folder) addFolder(n); else { addFile(n); show(n); eds[n].area.focus(); }
    };
    f.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') end(true); else if (e.key === 'Escape') end(false); }); f.addEventListener('blur', () => setTimeout(() => { if (naming === now && document.activeElement !== f) { end(true); if (naming === now) end(false); } }, 100));
    return h('div', { class: 'ide-naming', style: pad }, f, note);
  }
  const add = folder => { const d = !picked ? '' : files[picked] === undefined && isDir(picked) ? picked : dir(picked); naming = { in: d, folder }; memo.shut = memo.shut.filter(x => x !== d && !d.startsWith(x + '/')); drawTree(); };
  const rename = p => { if (p === 'index.html') return toast('Keep index.html. It’s the first page a browser opens.', '📄'); naming = { from: p, folder: files[p] === undefined }; drawTree(); };
  async function ask(p, folder) { if (p === 'index.html') return toast('Keep index.html. It’s the first page a browser opens.', '📄'); if (await dialog(`Delete ${base(p)}?`, h('p', {}, folder ? 'The folder and everything in it will be gone.' : 'Everything in this file will be gone.'), [{ label: 'Keep it', value: false }, { label: 'Delete', value: true, kind: 'danger' }]) && !gone) remove(p); }
  const title = h('b', {});
  side.append(h('div', { class: 'ide-head' }, title, btn('New file', '＋', () => add(false), { class: 'wide' }), btn('New folder', '📁', () => add(true)), btn('Close all folders', '⊟', () => { memo.shut = [...new Set(Object.keys(files).flatMap(n => n.split('/').slice(0, -1).map((_, i, l) => l.slice(0, i + 1).join('/'))))]; remember(); drawTree(); })), tree);
  side.querySelector('.wide').append(' New file');

  // Tabs and editors
  const tabs = h('div', { class: 'ide-tabs' }), crumbs = h('div', { class: 'ide-crumbs' }), code = h('div', { class: 'ide-code' }), empty = h('div', { class: 'ide-empty' }, h('p', {}, 'Pick a file on the left to open it.'), h('p', {}, h('kbd', {}, 'Ctrl + Enter'), ' run your app'), h('p', {}, h('kbd', {}, 'Ctrl + Space'), ' show autofill'), h('p', {}, h('kbd', {}, 'Ctrl + /'), ' turn lines into comments')), spot = h('span', {}), langName = h('span', {});
  code.append(empty);
  const pageName = () => (/<title>\s*([^<]*?)\s*<\/title>/i.exec(files[hist[at]] || '') || [])[1] || 'Browser';
  function drawTabs() {
    tabs.replaceChildren(...memo.tabs.map(t => h('div', { class: 'ide-tab' + (t === cur ? ' on' : '') }, h('button', { type: 'button', 'aria-pressed': String(t === cur), title: t === WEB ? 'Your app' : t, onclick: () => show(t), onauxclick: e => { if (e.button === 1) close(t); } }, t === WEB ? '🌐' : icon(t), h('span', {}, t === WEB ? pageName() : base(t))), btn(`Close ${t === WEB ? 'the browser' : t}`, '✕', () => close(t)))));
    tabs.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    crumbs.replaceChildren(...(cur === WEB || !cur ? [] : cur.split('/').flatMap((x, i) => [i > 0 && h('i', {}, '›'), h('span', {}, x)]).filter(Boolean))); crumbs.hidden = cur === WEB || !cur;
  }
  function close(t) { const i = memo.tabs.indexOf(t); memo.tabs = memo.tabs.filter(x => x !== t); if (t === WEB) memo.split = false; if (t === cur) show(memo.tabs[Math.min(i, memo.tabs.length - 1)] || ''); else layout(); drawTabs(); drawTree(); remember(); }
  const where = () => { const e = eds[cur]; if (!e) { spot.textContent = ''; return; } const up = e.area.value.slice(0, e.area.selectionEnd).split('\n'); spot.textContent = `Ln ${up.length}, Col ${up.at(-1).length + 1}`; };
  function editor(n) {
    if (eds[n]) return eds[n]; const ed = createEditor(files[n], { lang: kind(n), label: n, onRun: () => run(), onChange: v => { if (files[n] === v) return; files[n] = v; changed(); } });
    ed.help = Suggest.attach(ed, n, () => files); for (const e of ['keyup', 'click', 'input', 'focus']) ed.area.addEventListener(e, where); eds[n] = ed; code.append(ed.el); return ed;
  }
  /** Opens a file, or the browser, in a tab. '' shows nothing. */
  function show(t, line) {
    if (t && t !== WEB && files[t] === undefined) return; if (eds[cur]) eds[cur].help.hide();
    cur = t; if (t && !memo.tabs.includes(t)) memo.tabs.push(t); if (t && t !== WEB) { const ed = editor(t); if (line) { const pos = files[t].split('\n').slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0); ed.area.focus(); ed.area.setSelectionRange(pos, pos); ed.el.querySelector('.ed-scroll').scrollTop = Math.max(0, (line - 6) * parseFloat(getComputedStyle(ed.area).lineHeight)); } picked = t; }
    memo.cur = cur; langName.textContent = { html: 'HTML', css: 'CSS', js: 'JavaScript', json: 'JSON', md: 'Markdown', txt: 'Text' }[t && t !== WEB ? kind(t) : ''] || ''; layout(); drawTabs(); drawTree(); where(); remember();
  }
  const webSeen = () => cur === WEB || memo.split;
  function layout() {
    const only = cur === WEB && !memo.split; for (const n in eds) eds[n].el.hidden = n !== (cur === WEB ? lastFile() : cur); empty.hidden = !!(cur === WEB ? eds[lastFile()] : cur); code.hidden = only; web.hidden = !webSeen(); box.classList.toggle('split', memo.split);
    if (webSeen() && stale) load(); // an app that started out of sight measured everything as 0
  }
  const lastFile = () => [...memo.tabs].reverse().find(t => t !== WEB && eds[t]);
  function flip(k, on = !memo[k]) { memo[k] = on; if (small && on) for (const o of ['side', 'guide']) if (o !== k) memo[o] = false; if (k === 'split' && on && !memo.tabs.includes(WEB)) memo.tabs.push(WEB); face(); if (k === 'split') { if (on && cur === WEB && lastFile()) show(lastFile()); layout(); drawTabs(); } remember(); }
  function face() { side.hidden = !memo.side; if (guide) guide.hidden = !memo.guide; panel.classList.toggle('shut', !memo.panel); for (const b of box.querySelectorAll('[data-flip]')) b.setAttribute('aria-pressed', String(!!memo[b.dataset.flip])); }

  // The browser
  const address = h('input', { 'aria-label': 'Address', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }), backB = btn('Back', '←', () => step(-1)), nextB = btn('Forward', '→', () => step(1));
  const web = h('div', { class: 'ide-web' }, h('div', { class: 'ide-address' }, backB, nextB, btn('Reload the page', '↻', () => load()), h('form', { onsubmit: e => { e.preventDefault(); visit(address.value.trim().replace(/^(https?:\/\/)?(my-app\.com)?\/?/, '') || 'index.html'); } }, address), btn('Forget what this app saved in localStorage', '🧹', () => { keepData({}); load(); toast('Saved data cleared.', '🧹'); })), frame);
  function keepData(v) { saved = AppRun.kept(v); Store.write(dataKey, saved); }
  function visit(p) { const to = AppRun.path(p); hist = [...hist.slice(0, at + 1), to].slice(-30); at = hist.length - 1; load(); }
  function step(n) { if (hist[at + n]) { at += n; load(); } }
  function load() {
    if (gone) return; const p = hist[at], nv = AppRun.frame('ide-frame'), ok = files[p] !== undefined && kind(p) === 'html'; stale = !webSeen(); errors = []; out.replaceChildren(); Object.values(eds).forEach(e => e.mark(0));
    address.value = 'my-app.com/' + (p === 'index.html' ? '' : p); backB.disabled = !at; nextB.disabled = at >= hist.length - 1; nv.srcdoc = ok ? AppRun.build(files, { page: p, saved }) : `<body style="font-family:sans-serif;text-align:center;padding-top:60px"><h1>404</h1><p>There’s no page called ${p.replace(/[<&]/g, '')} in this project.</p>`; frame.replaceWith(nv); frame = nv; drawTabs(); drawProblems();
  }
  function refresh() { clearTimeout(runT); if (gone) return; load(); check(); }
  function run() { keep(); Store.bump('runs'); Sound.play('tap'); if (!memo.split) show(WEB); refresh(); frame.addEventListener('load', () => frame.focus(), { once: true }); checkBadges(); }

  // Problems, console and terminal
  const out = h('div', { class: 'ide-out', role: 'log', 'aria-label': 'Console' }), probs = h('div', { class: 'ide-out' }), term = h('div', { class: 'ide-out ide-term' }), panel = h('section', { class: 'ide-panel', 'aria-label': 'Problems, console and terminal' });
  function problems() {
    const list = [], seen = new Set(), add = x => { const k = x.file + x.line + x.msg; if (!seen.has(k)) { seen.add(k); list.push(x); } };
    for (const n of shown()) if (kind(n) === 'html') AppRun.problems(files, n).forEach(add); const json = AppRun.brokenJson(files); if (json) add(json); errors.forEach(add); return list;
  }
  function drawProblems() {
    const list = problems(); for (const x of list) if (eds[x.file] && x.line) eds[x.file].mark(x.line);
    probs.replaceChildren(...(list.length ? list.map(x => h('button', { type: 'button', class: 'ide-prob', onclick: () => x.file && show(x.file, x.line || 1) }, h('i', { 'aria-hidden': 'true' }, '⊗'), h('span', {}, rich(x.msg), x.raw && h('small', {}, `The browser says: ${x.raw}`)), h('small', {}, x.file ? x.file + (x.line ? `:${x.line}` : '') : ''))) : [h('p', { class: 'dim' }, 'No problems found.')]));
    drawPanel(list.length); drawTree();
  }
  function drawPanel(n = problems().length) {
    const view = { problems: probs, console: out, terminal: term }, all = [['problems', 'Problems', n], ['console', 'Console', out.children.length], ['terminal', 'Terminal', 0]];
    bar.replaceChildren(...all.map(([k, t, c]) => h('button', { type: 'button', 'aria-pressed': String(memo.panel === k), onclick: () => openPanel(k) }, t, c > 0 && h('em', { class: k === 'problems' ? 'bad' : '' }, c))), btn(memo.panel ? 'Close this panel' : 'Open this panel', memo.panel ? '⌄' : '⌃', () => { memo.panel = memo.panel ? '' : 'problems'; drawPanel(); face(); remember(); }));
    for (const k in view) view[k].hidden = k !== memo.panel; count.textContent = `⊗ ${n}`; count.setAttribute('aria-label', plural(n, 'problem'));
  }
  function openPanel(k) { memo.panel = k; drawPanel(); face(); remember(); if (k === 'terminal') { line.focus(); term.scrollTop = term.scrollHeight; } }
  const bar = h('div', { class: 'ide-bar-tabs' }), count = btn('Problems', '', () => openPanel('problems'));
  panel.append(bar, probs, out, term);

  // The terminal. It works on this project's files, with commands that mean the same in a real one.
  const line = h('input', { 'aria-label': 'Terminal command', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }), prompt = h('span', {}), past = []; let pastAt = 0;
  const where2 = () => `~/${name.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'my-app'}${cwd && '/' + cwd} $`;
  const form = h('form', { onsubmit: e => { e.preventDefault(); const v = line.value; line.value = ''; print(`${where2()} ${v}`, 'dim'); if (v.trim()) { past.push(v); pastAt = past.length; command(v.trim()); } prompt.textContent = where2(); term.scrollTop = term.scrollHeight; } }, prompt, line);
  term.append(h('p', { class: 'dim' }, 'This terminal works on the files in this project. Type help to see what it can do.'), form); term.addEventListener('click', e => { if (e.target === term && !String(getSelection())) line.focus(); }); prompt.textContent = where2();
  const print = (t, cls) => { form.before(h('p', { class: cls || (/^✓/.test(t) ? 'good' : /^✗/.test(t) ? 'err' : '') }, raw(t))); while (term.children.length > 400) term.firstChild.remove(); term.scrollTop = term.scrollHeight; };
  const full = a => { const to = /^[/~]/.test(a) || !cwd ? [] : cwd.split('/'); for (const x of a.replace(/^~/, '').split('/')) if (x === '..') to.pop(); else if (x && x !== '.') to.push(x); return to.join('/'); };
  const inDir = d => { const pre = d ? d + '/' : ''; return [...new Set(Object.keys(files).filter(n => n.startsWith(pre)).map(n => { const r = n.slice(pre.length); return r.includes('/') ? r.split('/')[0] + '/' : r; }))].filter(x => x[0] !== '.').sort(); };
  const HELP_TEXT = 'ls               list the files here\ncd js            go into a folder (cd .. goes back)\ncat a.js         show a file\ntouch a.js       make an empty file\nmkdir images     make a folder\nmv a.js b.js     move or rename\ncp a.js b.js     copy\nrm a.js          delete (rm -r for a folder)\necho hi > a.txt  write words into a file\ngrep word        find a word in every file\ntree             show every folder and file\nopen a.js        open a file in a tab\nrun a.js         run one JavaScript file\nstart            run your app\npwd, history, clear\n\nThe up arrow brings back old commands. Tab finishes a name.';
  function command(text) {
    const words = [...text.matchAll(/"([^"]*)"|'([^']*)'|(>>?)|([^\s>"']+)/g)].map(m => m[1] ?? m[2] ?? m[3] ?? m[4]), [cmd, ...rest] = words, flags = rest.filter(x => /^-\w/.test(x)), args = rest.filter(x => !/^-\w/.test(x)), no = m => print(`${cmd}: ${m}`, 'err'), need = (n, how) => args.length < n && (no(`try ${how}`), true), have = p => files[p] !== undefined && !ideHidden(p);
    const into = (p, to) => (to === '' || isDir(to) ? (to ? to + '/' : '') + base(p) : to);
    const CMD = {
      help: () => print(HELP_TEXT), pwd: () => print('/' + cwd), clear: () => term.querySelectorAll('p').forEach(p => p.remove()), history: () => print(past.map((x, i) => `${i + 1}  ${x}`).join('\n')), start: () => run(),
      ls: () => { const d = full(args[0] || ''); if (have(d)) print(args[0]); else if (!isDir(d)) no(`there's no folder called ${args[0]}`); else print(inDir(d).join('   ') || '(empty)', inDir(d).length ? '' : 'dim'); },
      cd: () => { const d = full(args[0] || '~'); if (have(d)) no(`${args[0]} is a file, not a folder`); else if (!isDir(d)) no(`there's no folder called ${args[0]}`); else cwd = d; },
      cat: () => { if (need(1, 'cat index.html')) return; for (const a of args) if (have(full(a))) print(files[full(a)] || '(empty)', files[full(a)] ? 'plain' : 'dim'); else no(isDir(full(a)) ? `${a} is a folder` : `there's no file called ${a}`); },
      touch: () => { if (need(1, 'touch js/new.js')) return; for (const a of args) { const p = full(a); if (have(p)) continue; const bad = badName(p); if (bad) no(bad); else addFile(p); } },
      mkdir: () => { if (need(1, 'mkdir images')) return; for (const a of args) { const p = full(a); if (isDir(p) || have(p)) no(`${a} is already there`); else if (!/^([\w-]+\/)*[\w-]+$/.test(p)) no('use only letters, numbers and dashes'); else if (p.split('/').some((_, i, l) => have(l.slice(0, i).join('/')))) no("a file can't be a folder too"); else addFolder(p); } },
      rm: () => { if (need(1, 'rm old.js')) return; for (const a of args) { const p = full(a); if (p === 'index.html') no('keep index.html, it’s the first page a browser opens'); else if (have(p)) remove(p); else if (!p || !isDir(p)) no(`there's no file called ${a}`); else if (!flags.some(f => /r/i.test(f))) no(`${a} is a folder. To delete it with everything in it, use rm -r ${a}`); else if ((cwd + '/').startsWith(p + '/')) no("you're inside that folder. Go out first with cd .."); else remove(p); } },
      mv: () => { if (need(2, 'mv old.js new.js')) return; const p = full(args[0]), to = into(p, full(args[1])), folder = !have(p) && p && isDir(p); if (!have(p) && !folder) return no(`there's no file called ${args[0]}`); if (p === 'index.html') return no('keep index.html, it’s the first page a browser opens'); if (folder ? to === p || to.startsWith(p + '/') || isDir(to) || have(to) || !/^([\w-]+\/)*[\w-]+$/.test(to) : files[to] !== undefined || !IDE_NAME.test(to)) return no(`can't move it to ${args[1]}`); if (folder && (cwd + '/').startsWith(p + '/')) return no("you're inside that folder. Go out first with cd .."); move(p, to); },
      cp: () => { if (need(2, 'cp a.js b.js')) return; const p = full(args[0]), to = into(p, full(args[1])); if (!have(p)) return no(isDir(p) ? 'it only copies files here' : `there's no file called ${args[0]}`); const bad = badName(to); if (bad) no(bad); else addFile(to, files[p]); },
      echo: () => { const i = rest.findIndex(x => x === '>' || x === '>>'); if (i < 0) return print(rest.join(' ')); const p = rest[i + 1] && full(rest[i + 1]), t = rest.slice(0, i).join(' ') + '\n'; if (!p) return no('try echo hello > notes.txt'); const bad = !have(p) && badName(p); if (bad) return no(bad); if (have(p)) setFiles({ [p]: rest[i] === '>>' ? files[p].replace(/([^\n])$/, '$1\n') + t : t }); else addFile(p, t); },
      grep: () => { if (need(1, 'grep addEventListener')) return; const only = args[1] && full(args[1]); let n = 0; for (const f of shown()) if (!only || f === only || f.startsWith(only + '/')) files[f].split('\n').forEach((l, i) => { if (l.includes(args[0]) && n++ < 100) print(`${f}:${i + 1}: ${l.trim()}`); }); if (!n) print('Nothing found.', 'dim'); },
      tree: () => { const walk = (d, pre) => inDir(d).flatMap((x, i, l) => { const last = i === l.length - 1; return [`${pre}${last ? '└─ ' : '├─ '}${x}`, ...(x.endsWith('/') ? walk((d ? d + '/' : '') + x.slice(0, -1), pre + (last ? '   ' : '│  ')) : [])]; }); print(['.', ...walk(cwd, '')].join('\n')); },
      open: () => { if (need(1, 'open index.html')) return; const p = full(args[0]); if (have(p)) show(p); else no(`there's no file called ${args[0]}`); }, run: () => { if (need(1, 'run js/main.js')) return; const p = full(args[0]); if (!have(p)) return no(`there's no file called ${args[0]}`); if (kind(p) !== 'js') return no('only JavaScript files can run on their own. To see your app, type start'); runFile(p); },
    }; Object.assign(CMD, { code: CMD.open, dir: CMD.ls, cls: CMD.clear });
    if (Object.hasOwn(CMD, cmd)) CMD[cmd](); else if (cmd === 'node') no(`this terminal lives in your browser, so there's no Node.js. To run a file here, type run ${args[0] || 'js/main.js'}`); else if (/^(npm|npx|git|python3?|pip|yarn|deno|bun|sudo|curl|ssh)$/.test(cmd)) no('that’s a real program, but it needs a real computer’s terminal. It isn’t here.'); else no('I don’t know that command. Type help to see them all.');
  }
  /** Runs one file on an empty page and prints what it logs. What it saves is thrown away. */
  function runFile(n) {
    stopJob(); const f = AppRun.frame('ghost-frame'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; job = { f, n, t: setTimeout(stopJob, 15000) };
    f.srcdoc = AppRun.build({ ...files, '.run.html': '<!DOCTYPE html><body></body>' }, { page: '.run.html', check: `async t => { try { await import('app:/${n}'); } catch (e) { Promise.reject(e); } await t.wait(60); return true; }` }); document.body.append(f);
  }
  function stopJob() { if (job) { clearTimeout(job.t); job.f.remove(); job = null; } }
  line.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); pastAt = clamp(pastAt + (e.key === 'ArrowUp' ? -1 : 1), 0, past.length); line.value = past[pastAt] || ''; line.setSelectionRange(999, 999); }
    else if (e.key === 'Tab' && !e.shiftKey && line.value) {
      e.preventDefault(); const typed = line.value.match(/[^\s]*$/)[0], first = !/\s/.test(line.value.trimStart()), cut = typed.lastIndexOf('/') + 1, list = first ? HELP_TEXT.match(/^[a-z]+(?= )/gm).filter(x => x.startsWith(typed)) : inDir(full(typed.slice(0, cut) || '.')).filter(x => x.startsWith(typed.slice(cut))); if (!list.length) return;
      let same = list[0]; for (const x of list) while (!x.startsWith(same)) same = same.slice(0, -1); line.value = line.value.slice(0, line.value.length - typed.length) + (first ? '' : typed.slice(0, cut)) + same + (list.length === 1 && !same.endsWith('/') ? ' ' : ''); if (list.length > 1 && same === (first ? typed : typed.slice(cut))) print(list.join('   '), 'dim');
    } else if (e.ctrlKey && e.key === 'l') { e.preventDefault(); command('clear'); }
  });

  // The guide, for projects that teach
  const guide = proj && h('aside', { class: 'ide-guide', 'aria-label': 'Guide' }), steps = proj ? proj.steps : []; let now = proj ? clamp(Number(files['.guide']) || 0, 0, steps.length) : 0, look = now, won = false, results = null;
  function drawGuide(top) {
    if (!guide) return; const s = steps[look], past = look < now, n = steps.length, y = guide.scrollTop;
    if (guide.querySelector('.say.on')) Speak.stop();
    guide.replaceChildren(h('div', { class: 'ide-head' }, h('b', {}, `${proj.e} ${proj.n}`), btn('Earlier step', '‹', () => { look--; drawGuide(true); }, { disabled: !look }), btn('Later step', '›', () => { look++; drawGuide(true); }, { disabled: look >= now }), btn('Close the guide', '✕', () => flip('guide', false))),
      h('span', { class: 'ide-bar' }, h('i', { style: `width:${(now + (won ? 1 : 0)) / n * 100}%` })),
      !s ? h('div', { class: 'ide-step' }, byteFace('wow'), h('h2', {}, 'You built it!'), h('p', {}, `${proj.n} is finished, and it’s yours to keep changing. Some ideas:`), h('ul', {}, proj.ideas.map(x => h('li', {}, x))), h('div', { class: 'ide-row' }, h('button', { class: 'ide-btn main', onclick: () => App.go('ide') }, 'More projects'), h('button', { class: 'ide-btn', onclick: () => Zip.download(name.value, files) }, '⬇ Download my app')))
        : h('div', { class: 'ide-step' }, h('small', {}, `Step ${look + 1} of ${n}`), h('div', { class: 'tell-top' }, h('h2', {}, s.n), Speak.button(`${s.n}.\n${s.t.filter(x => !Array.isArray(x)).join('\n')}\nGoals:\n${s.goals.map(g => g[0] + '.').join('\n')}`)), s.t.map(x => (Array.isArray(x) ? codeView(x[1], x[0]) : h('p', {}, rich(x)))),
          h('h3', {}, 'Goals'), h('ul', { class: 'ide-goals' }, s.goals.map(([g], i) => { const ok = past || won || results && results[i].ok; return h('li', { class: ok ? 'done' : '' }, h('span', { 'aria-label': ok ? 'Done' : 'Not done yet' }, ok ? '✓' : ''), h('span', {}, rich(g))); })),
          !past && won && h('div', { class: 'ide-won', role: 'status' }, h('b', {}, one(['You did it!', 'It works!', 'Great coding!'])), h('button', { class: 'ide-btn main', onclick: next }, look === n - 1 ? 'Finish' : 'Next step')),
          !past && !won && h('div', { class: 'ide-row' }, h('button', { class: 'ide-btn', onclick: () => { hints[look] = (hints[look] || 0) + 1; drawGuide(); }, disabled: hints[look] > 1 }, hints[look] ? '👀 Show the answer' : '💡 Hint')), (hints[look] || past) && h('div', { class: 'ide-hint' }, h('div', { class: 'tell-top' }, h('b', {}, 'Hint'), Speak.button(s.hint)), h('p', {}, rich(s.hint))),
          (hints[look] > 1 || past) && h('details', { class: 'ide-answer', open: !past }, h('summary', {}, 'One way to do it'), Object.entries(s.sol).map(([f, c]) => h('div', {}, h('small', {}, f), codeView(c, kind(f)))), !past && !won && h('button', { class: 'ide-btn', onclick: useAnswer }, 'Put this in my files'))),
      s && h('button', { class: 'ide-link', onclick: again }, 'Start this project over'), h('button', { class: 'ide-link', onclick: () => App.go('ide') }, 'All projects'));
    guide.scrollTop = top ? 0 : y;
  }
  async function useAnswer() { if (await dialog('Use this answer?', h('p', {}, `It replaces ${Object.keys(steps.slice(0, now + 1).reduce((a, s) => ({ ...a, ...s.sol }), {})).join(', ')} with a working version. Read it before you go on!`), [{ label: 'Keep mine', value: false, kind: 'ghost' }, { label: 'Use the answer', value: true }]) && !gone) { hints[now] = 3; setFiles(steps.slice(0, now + 1).reduce((a, s) => ({ ...a, ...s.sol }), {})); refresh(); } }
  async function again() { if (await dialog('Start over?', h('p', {}, 'Your files in this project go back to how they were at the start. You keep your XP.'), [{ label: 'Keep my files', value: false }, { label: 'Start over', value: true, kind: 'danger' }]) && !gone) { Object.keys(eds).forEach(dropEditor); files = { ...proj.files, '.guide': '0' }; now = look = 0; won = false; results = null; for (const k in hints) delete hints[k]; memo.tabs = []; cwd = ''; prompt.textContent = where2(); cur = ''; hist = ['index.html']; at = 0; keepData({}); show('index.html'); after(); refresh(); drawGuide(true); } }
  function next() { now++; look = now; won = false; results = null; files['.guide'] = String(now); keep(); drawGuide(true); if (now === steps.length) { confetti(); Sound.play('level'); } else check(); }
  function check() {
    const mine = ++turn, i = now, s = steps[i]; if (!s || won) return;
    AppRun.goals(s.goals, joinFiles(files)).then(res => {
      if (mine !== turn || gone || i !== now) return; const was = JSON.stringify(results); results = res; if (!res.every(r => r.ok)) { if (was !== JSON.stringify(res)) drawGuide(); return; }
      won = true; look = now; if (!has2(ideKey(proj, i))) { const xp = hints[i] > 2 ? 10 : 30; Store.setStars(ideKey(proj, i), 1); Store.addXp(xp); toast(`Step done! +${xp} XP`, '⭐'); checkBadges(); } Sound.play('right'); drawGuide(); guide.querySelector('.ide-won').scrollIntoView({ block: 'nearest' }); if (guide.hidden) flip('guide', true);
    });
  }

  // Messages from the running app, or from a file run in the terminal
  const hear = e => {
    const d = e.data; if (!d || !d.t) return;
    if (job && e.source === job.f.contentWindow) { if (d.t === 'say') print(String(d.v), d.k === 'error' ? 'err' : ''); else if (d.t === 'err') { const x = AppRun.explain(d.m, Number(d.line) || 0, files[d.file] !== undefined ? d.file : '', files); print(`✗ ${x.file || job.n}${x.line ? ':' + x.line : ''}  ${x.raw || ''}\n  ${x.msg.replace(/`/g, '')}`, 'err'); } return; }
    if (e.source !== frame.contentWindow) return;
    if (d.t === 'say') { out.append(h('p', { class: d.k === 'error' ? 'err' : d.k === 'warn' ? 'warn' : '' }, String(d.v))); out.scrollTop = out.scrollHeight; drawPanel(); }
    else if (d.t === 'keep') keepData(d.v);
    else if (d.t === 'err') { if (errors.length < 20) errors.push(AppRun.explain(d.m, Number(d.line) || 0, files[d.file] !== undefined ? d.file : '', files)); drawProblems(); }
    else if (d.t === 'reload') { load(); toast('The form reloaded the page. event.preventDefault() stops that.', '🔄'); }
    else if (d.t === 'link') { const to = String(d.v); if (/^(\w+:|\/\/)/.test(to)) toast(`That link goes to ${to.slice(0, 60)}`, '🔗'); else visit(AppRun.path(to, hist[at])); }
  };
  addEventListener('message', hear);

  const onKey = e => { if (!(e.ctrlKey || e.metaKey) || e.altKey || document.querySelector('dialog[open]')) return; const go = { s: () => { keep(); toast('Saved. It also saves by itself.', '💾'); }, Enter: () => { if (!e.defaultPrevented) run(); }, b: () => flip('side'), '`': () => openPanel('terminal') }[e.key]; if (go) { const was = e.defaultPrevented; e.preventDefault(); if (!was) go(); } };
  addEventListener('keydown', onKey);
  /** A line that can be dragged to make something bigger. */
  const grip = (key, axis, dirn, lo, hi, first, label) => { memo[key] = memo[key] || first; return h('i', { class: 'ide-grip ' + axis, role: 'separator', title: label, onpointerdown(e) { e.preventDefault(); const from = axis === 'x' ? e.clientX : e.clientY, size = memo[key]; this.setPointerCapture(e.pointerId); this.onpointermove = m => { memo[key] = clamp(size + ((axis === 'x' ? m.clientX : m.clientY) - from) * dirn, lo, hi); box.style.setProperty('--' + key, memo[key] + 'px'); }; this.onpointerup = this.onpointercancel = () => { this.onpointermove = null; remember(); }; } }); };
  const flipB = (k, label, faceOf) => btn(label, faceOf, () => flip(k), { 'data-flip': k });
  const box = h('div', { class: 'ide' },
    h('header', { class: 'ide-top' }, ideHome(), flipB('side', 'Show or hide the files', '☰'), name, h('button', { type: 'button', class: 'ide-run', title: 'Run (Ctrl + Enter)', onclick: () => run() }, '▶ Run'), flipB('split', 'Browser next to the code', '◫'), guide && flipB('guide', 'Show or hide the guide', '📖'), btn('Share', '🔗', () => { keep(); shareDialog({ name: name.value.trim() || 'My app', code: joinFiles(files, 'index.html'), lang: 'apps' }); }), btn('Download my app', '⬇', () => Zip.download(name.value, files))),
    h('div', { class: 'ide-mid' }, side, grip('wide', 'x', 1, 150, 420, 230, 'Drag to change the width'), h('div', { class: 'ide-main' }, tabs, crumbs, h('div', { class: 'ide-panes' }, code, web), grip('tall', 'y', -1, 80, 500, 170, 'Drag to change the height'), panel), guide && grip('book', 'x', -1, 240, 560, 340, 'Drag to change the width'), guide),
    h('footer', { class: 'ide-status' }, count, state, h('span', { class: 'gap' }), spot, langName));
  for (const k of ['wide', 'tall', 'book']) if (memo[k]) box.style.setProperty('--' + k, memo[k] + 'px');
  memo.tabs = memo.tabs.filter(t => t === WEB || files[t] !== undefined); if (!memo.tabs.includes(WEB)) memo.split = false;
  const first = memo.tabs.includes(memo.cur) ? memo.cur : files[start.open] !== undefined && !ideHidden(start.open) ? start.open : 'index.html'; for (const t of memo.tabs) if (t !== WEB) editor(t);
  page.after(() => { show(files[first] !== undefined || first === WEB ? first : ''); face(); drawPanel(); drawGuide(); refresh(); return () => { if (saveT) keep(); gone = true; clearTimeout(runT); stopJob(); for (const n in eds) eds[n].help.destroy(); removeEventListener('message', hear); removeEventListener('keydown', onKey); }; });
  return box;
}
