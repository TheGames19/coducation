// The code editor, colored code, and the "bench": an editor with a Run button and a stage.
// Each language's colors. Groups: comment, string, number, keyword, built-in name.
const CODE_LANGS = {
  js: /(\/\/.*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\.|[^`\\])*`?)|\b(\d+(?:\.\d+)?)\b|\b(let|const|if|else|for|while|of|in|function|return|import|export|true|false|await|async|break|continue|new|null|undefined|class|extends|this|super|try|catch|throw|typeof|switch|case)\b|\b(console|prompt|document|setInterval|clearInterval|setTimeout|everyFrame|Number|Math)\b/g,
  py: /(#.*)|([fF]?"(?:\\.|[^"\\\n])*"?|[fF]?'(?:\\.|[^'\\\n])*'?)|\b(\d+(?:\.\d+)?)\b|\b(if|elif|else|for|while|in|def|return|True|False|None|and|or|not|import|from|global|break|continue|pass|is|class|try|except|finally|raise|lambda|as)\b|\b(print|input|int|str|float|len|range|sum|min|max|sorted|list|dict|set|enumerate|zip|round|abs|super|self|random|math|time|turtle|every_frame)\b/g,
  html: /(<!--[\s\S]*?(?:-->|$))|("[^"\n]*"?)|(&\w+;)|(<\/?[a-zA-Z][\w-]*|\/?>|<!\w+)|\b([a-zA-Z-]+)(?==)/g,
  css: /(\/\*[\s\S]*?(?:\*\/|$))|("[^"\n]*"?|#[0-9a-fA-F]{3,8}\b)|(-?\b\d+(?:\.\d+)?(?:px|%|em|rem|s|deg|fr|vh|vw)?)|(@[\w-]+|[.#]?[\w-]+(?:\s*:\s*(?:hover|active|focus))?(?=[^{};:]*\{))|([\w-]+)(?=\s*:)/g,
  txt: /(?!)/g, md: /(?!)/g,
};
const TOKEN_KIND = ['c', 's', 'n', 'k', 'f'];
/** Web lessons mix three languages. This tells which one a piece is. */
const webKind = c => (/^\s*<(?!=)/.test(c) ? 'html' : /^\s*[[{]|\b(let|const|import|export|await|return|document|console|function|addEventListener|querySelector|innerText|textContent)\b|=>|^\s*\w+\.\w+/.test(c) ? 'js' : 'css');
const isWeb = lang => lang === 'web' || lang === 'apps';
function colorCode(code, lang = 'js') {
  const out = []; let at = 0; const re = CODE_LANGS[isWeb(lang) ? webKind(code) : lang] || CODE_LANGS.js;
  for (const m of code.matchAll(re)) { if (!m[0]) continue; if (m.index > at) out.push(code.slice(at, m.index)); out.push(h('span', { class: 'tk-' + TOKEN_KIND[m.slice(1).findIndex(x => x !== undefined)] }, raw(m[0]))); at = m.index + m[0].length; }
  out.push(code.slice(at)); return out;
}
/** Code to read, not edit. Blocks show as a picture, and web pages show each file. */
function codeView(code, lang) {
  if (lang === 'blocks') return Blocks.view(code);
  if (lang === 'apps' && APP_FILE.test(code.split('\n')[0])) { const p = splitFiles(code), names = Object.keys(p.files).sort((a, b) => (b === p.open) - (a === p.open)); return h('div', { class: 'file-views' }, names.map(n => h('div', {}, h('small', {}, n), codeView(p.files[n], AppRun.kind(n))))); }
  if (lang === 'web') { const p = splitPage(code), files = [['html', 'index.html'], ['css', 'style.css'], ['js', 'script.js']].filter(([k]) => p[k]); if (files.length > 1 || p.css !== undefined || p.js !== undefined) return h('div', { class: 'file-views' }, files.map(([k, n]) => h('div', {}, h('small', {}, n), codeView(p[k], k)))); }
  return h('pre', { class: 'code', tabindex: '0', 'aria-label': 'Code' }, h('code', {}, colorCode(code, lang)));
}
/** Text where `ticks` show as code and **stars** as bold. */
const rich = text => text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).filter(Boolean).map(p => p[0] === '`' && p.length > 2 ? h('code', { class: 'in' }, p.slice(1, -1)) : p.startsWith('**') ? h('strong', {}, p.slice(2, -2)) : p);

function createEditor(code, { onRun, onChange, label = 'Your code', lang = 'js' } = {}) {
  const TAB = lang === 'py' ? '    ' : '  ';
  const area = h('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off', 'aria-label': label, 'data-gramm': 'false' });
  const view = h('code'), gutter = h('div', { class: 'gutter', 'aria-hidden': 'true' }); let bad = 0, free = false;
  const box = h('div', { class: 'editor' }, h('div', { class: 'ed-scroll' }, gutter, h('div', { class: 'ed-in' }, h('pre', { 'aria-hidden': 'true' }, view), area)));
  const draw = () => {
    view.replaceChildren(...colorCode(area.value, lang), '\n');
    gutter.replaceChildren(...area.value.split('\n').map((_, i) => h('i', { class: i + 1 === bad ? 'bad' : '' }, i + 1)));
  };
  const put = (text, back = 0) => { area.focus(); if (!document.execCommand('insertText', false, text)) area.setRangeText(text, area.selectionStart, area.selectionEnd, 'end'); if (back) area.selectionStart = area.selectionEnd = area.selectionStart - back; changed(); };
  const changed = () => { bad = 0; draw(); onChange && onChange(area.value); };
  area.addEventListener('input', () => {
    if (/[“”‘’]/.test(area.value)) { const at = area.selectionStart; area.value = area.value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'"); area.selectionStart = area.selectionEnd = at; } // phones love curly quotes, code doesn't
    changed();
  });
  area.addEventListener('keydown', e => {
    if (e.key === 'Escape') { free = true; e.stopPropagation(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun && onRun(); return; }
    if (e.isComposing || e.ctrlKey || e.metaKey) return;
    const at = area.selectionStart, line = area.value.slice(area.value.lastIndexOf('\n', at - 1) + 1, at);
    if (e.key === 'Tab' && !e.shiftKey && !free) { e.preventDefault(); put(TAB); }
    else if (e.key === 'Enter') { e.preventDefault(); const pad = line.match(/^ */)[0], open = (lang === 'py' ? /[:{([]\s*$/ : lang === 'html' ? /<(?!\/|img|br|hr|input|link|meta)[a-z][^<>]*>\s*$/i : /[{([]\s*$/).test(line), shut = open && (lang === 'html' ? /^\s*<\// : /^\s*[})\]]/).test(area.value.slice(area.selectionEnd)); put('\n' + pad + (open ? TAB : '') + (shut ? '\n' + pad : ''), shut ? pad.length + 1 : 0); }
    else if (e.key === '}' && /^ {2,}$/.test(line)) { e.preventDefault(); area.selectionStart = at - 2; put('}'); }
    free = false;
  });
  const keys = h('div', { class: 'ed-keys', role: 'group', 'aria-label': 'Handy symbols' }, (lang === 'html' ? [['< >', '<>', 1], ['</ >', '</>', 1], ['" "', '""', 1], ['=', '='], ['/', '/'], ['class', 'class=""', 1], ['⇥', TAB]] : lang === 'css' ? [['{ }', '{}', 1], [':', ':'], [';', ';'], ['px', 'px'], ['.', '.'], ['#', '#'], ['-', '-'], ['⇥', TAB]] : lang === 'py' ? [['( )', '()', 1], ['" "', '""', 1], [':', ':'], ['=', '='], ['+', '+'], ['<', '<'], ['>', '>'], ['[ ]', '[]', 1], ['{ }', '{}', 1], ['f" "', 'f""', 1], ['_', '_'], ['⇥', TAB]] : [['( )', '()', 1], ['{ }', '{}', 1], ['" "', '""', 1], ['=', '='], ['+', '+'], [';', ';'], ['<', '<'], ['>', '>'], ['[ ]', '[]', 1], ['` `', '``', 1], ['⇥', TAB]]).map(([t, v, b]) => h('button', { type: 'button', 'aria-label': t === '⇥' ? 'Indent' : null, onpointerdown: e => e.preventDefault(), onclick: () => put(v, b) }, t)));
  box.append(keys); area.value = code; draw();
  return { el: box, area, get value() { return area.value; }, set value(v) { area.value = v; bad = 0; draw(); }, put, mark(n) { if (n === bad) return; bad = n; draw(); }, blur() { area.blur(); }, destroy() {} };
}

const KEY_NAMES = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', ' ': 'space', Enter: 'enter', Escape: 'escape' };
/**
 * An editor with Run, a stage and a place for messages. lang: js, py, blocks or web.
 * goals: [text, rule] pairs ticked off after each run. onPass runs once they are all done.
 */
function createBench(opts) {
  if (opts.lang === 'web') return createWebBench(opts);
  if (opts.lang === 'apps') return createAppBench(opts);
  const { code, goals, onPass, onChange, onRun, tools, lang = 'js' } = opts, blocks = lang === 'blocks', real = blocks || lang === 'py' ? lang : 'js';
  let job = null, drew = false, run = 0;
  const ed = blocks ? Blocks.editor(code, { tools, onChange }) : createEditor(code, { onRun: start, onChange, lang });
  const get = () => (blocks ? ed.js : ed.value); // the code that runs
  const screen = createScreen((x, y) => job && job.tap(x, y));
  const out = h('div', { class: 'console', role: 'log', 'aria-label': 'Output' }), pad = h('div', { class: 'pad' }), note = h('div', { class: 'run-note', 'aria-live': 'polite' });
  const go = h('button', { class: 'btn run', onclick: () => (job ? halt() : start()) }), list = goals && h('ul', { class: 'goals' });
  const usesStage = c => (blocks ? /\b(clear|circle|box|write|everyFrame)\s*\(/ : real === 'py' ? /\bturtle\b/ : /\bgetContext\b|\bcanvas\b/).test(c), usesKeys = c => (blocks ? /\bkeys\s*\./ : real === 'py' ? /\bonkey\w*\s*\(/ : /\bkey(down|up|press)\b/).test(c);
  const face = on => { setText(go, on ? '■ Stop' : '▶ Run'); go.classList.toggle('stop', on); };
  const drawGoals = res => list && list.replaceChildren(...goals.map(([t], i) => h('li', { class: res && res[i].ok ? 'done' : '' }, h('span', { class: 'tick' }, res && res[i].ok ? '✓' : ''), h('span', {}, rich(t)))));
  const layout = () => { const c = get(); screen.el.hidden = !usesStage(c); pad.hidden = !usesKeys(c); out.hidden = !out.childNodes.length && usesStage(c); };
  const press = (k, down, again) => job && job.key(k, down, again); let held = 0; // a held button repeats, like a real key
  const hold = k => { clearInterval(held); press(k, true); let n = 0; held = setInterval(() => { if (!job) return clearInterval(held); if (n++ > 6) press(k, true, true); }, 50); }, letGo = k => { clearInterval(held); press(k, false); };
  pad.append(...[['left', '◀'], ['up', '▲'], ['down', '▼'], ['right', '▶'], ['space', 'Space']].map(([k, t]) => h('button', { type: 'button', 'aria-label': k, onpointerdown(e) { e.preventDefault(); this.setPointerCapture(e.pointerId); hold(k); }, onpointerup: () => letGo(k), onpointercancel: () => letGo(k), oncontextmenu: e => e.preventDefault() }, t)));
  const typing = () => /TEXTAREA|INPUT/.test(document.activeElement?.tagName);
  const key = down => e => { if (!job || typing() || e.ctrlKey || e.metaKey || !usesKeys(get())) return; const k = KEY_NAMES[e.key] || (e.key.length === 1 ? e.key.toLowerCase() : null); if (!k) return; e.preventDefault(); press(k, down, e.repeat); };
  const kd = key(true), ku = key(false); addEventListener('keydown', kd); addEventListener('keyup', ku);
  function halt() { if (job) job.stop(); job = null; Sound.hush(); face(false); out.querySelector('form')?.remove(); }
  const add = el => { out.hidden = false; out.append(el); out.scrollTop = out.scrollHeight; };
  function start() {
    halt(); const mine = ++run, src = get(); out.replaceChildren(); note.replaceChildren(); screen.reset(); drew = false; layout(); face(true); Sound.play('tap'); Sound.hush(); ed.mark(0); let quiet = false;
    if (usesKeys(src) || usesStage(src)) { ed.blur(); screen.el.focus({ preventScroll: true }); }
    if (!showOutput(box) && usesStage(src)) { if (screen.el.getBoundingClientRect().bottom > innerHeight) screen.el.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' }); }
    let failed = null; const finish = () => { if (mine !== run) return; job = null; face(false); if (!out.childNodes.length && !drew && !failed) add(h('p', { class: 'hint' }, `It ran, but it didn’t ${blocks ? 'say' : 'output'} or draw anything.`)); };
    job = Runner.run(src, {
      say: v => add(h('p', {}, raw(v))), draw: ops => { drew = true; screen.el.hidden = false; screen.draw(ops); }, beep: hz => { Sound.beep(hz); if (!Sound.on && !quiet) { quiet = true; add(h('p', { class: 'hint' }, 'It beeped, but sounds are off. You can turn them on in You.')); } },
      ask: (q, reply) => { const f = h('input', { class: 'field', 'aria-label': q || 'Your answer', autocomplete: 'off', placeholder: 'Type your answer' }); const form = h('form', { onsubmit(e) { e.preventDefault(); const v = f.value; form.replaceWith(h('p', { class: 'me-said' }, raw(v || '…'))); reply(v); } }, h('p', {}, raw(q)), h('div', { class: 'ask-row' }, f, h('button', { class: 'btn small' }, 'OK'))); add(form); f.focus({ preventScroll: true }); form.scrollIntoView({ block: 'nearest' }); },
      error: e => { failed = e; finish(); Sound.play('wrong'); if (!blocks) ed.mark(e.line); note.replaceChildren(h('div', { class: 'oops' }, h('div', { class: 'tell-top' }, h('b', {}, e.line && !blocks ? `Error on line ${e.line}` : 'Error'), Speak.button(`${e.line && !blocks ? `Error on line ${e.line}.` : 'Error.'}\n${e.msg}`)), h('p', {}, rich(e.msg)), !blocks && e.raw && !/^(NEED|TOO)_/.test(e.raw) && h('small', {}, `${lang === 'py' ? 'Python' : 'JavaScript'} says: ${e.raw}`))); note.scrollIntoView({ block: 'nearest' }); },
      end: finish,
    }, { lang: real });
    onRun && onRun(ed.value);
    if (goals) Runner.goals(goals, src, real).then(res => {
      if (mine !== run || !box.isConnected) return; drawGoals(res);
      if (res.every(r => r.ok)) onPass && onPass(ed.value); else if (!failed) note.replaceChildren(h('p', { class: 'hint' }, `${res.filter(r => r.ok).length} of ${res.length} goals done. Keep going!`));
    });
  }
  face(false); drawGoals(); layout();
  const box = h('div', { class: 'bench' + (blocks ? ' bench-blocks' : '') }, h('div', { class: 'bench-code' }, ed.el, h('div', { class: 'row bench-row' }, go)), h('div', { class: 'bench-out' }, list, note, screen.el, pad, out));
  return { el: box, ed, start, halt, get value() { return ed.value; }, set(v) { halt(); ed.value = v; layout(); }, destroy() { run++; halt(); ed.destroy(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); } };
}
