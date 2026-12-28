// Autofill for the Coducation IDE: a list of ways to finish what's being typed, and brackets,
// quotes and tags that close themselves. It looks at the learner's own files too.
const Suggest = (() => {
  const VOID = /^(img|br|hr|input|link|meta)$/;
  // name: [what goes in after the name, how far to step back from the end, what it's for]
  const TAGS = {
    h1: 0, h2: 0, h3: 0, p: 0, div: 0, span: 0, button: 0, ul: 0, ol: 0, li: 0, main: 0, header: 0, footer: 0, nav: 0, section: 0, article: 0, form: 0, strong: 0, em: 0, b: 0, table: 0, tr: 0, td: 0, th: 0, textarea: 0, title: 0, head: 0, body: 0, style: 0,
    a: [' href=""></a>', 6, 'A link'], img: [' src="" alt="">', 9, 'A picture'], input: ['>', 1, 'A box to type in'], label: [' for=""></label>', 10, 'Words for an input'], select: ['></select>', 9, 'A list to choose from'], option: [' value=""></option>', 11, 'One choice in a select'],
    canvas: [' id="" width="400" height="300"></canvas>', 35, 'A place to draw'], link: [' rel="stylesheet" href="">', 2, 'Use a CSS file'], script: [' type="module" src=""></script>', 11, 'Use a JavaScript file'], br: ['>', 0, 'A new line'], hr: ['>', 0, 'A line across'], meta: [' charset="utf-8">', 0],
  };
  const ATTRS = { '': ['class', 'id', 'style', 'title', 'hidden', 'aria-label', 'data-'], a: ['href'], img: ['src', 'alt', 'width', 'height'], input: ['type', 'placeholder', 'value', 'name', 'checked', 'min', 'max', 'maxlength', 'required'], button: ['type', 'disabled'], link: ['rel', 'href'], script: ['src', 'type', 'defer'], label: ['for'], canvas: ['width', 'height'], option: ['value', 'selected'], textarea: ['placeholder', 'rows'], html: ['lang'], meta: ['charset', 'name', 'content'] };
  const VALUES = { 'input type': ['text', 'number', 'checkbox', 'radio', 'range', 'color', 'date', 'email', 'password', 'search'], 'button type': ['button', 'submit'], 'link rel': ['stylesheet', 'icon'], 'script type': ['module'] };
  const colors = 'black white gray red tomato orange gold yellow green seagreen teal skyblue aliceblue dodgerblue royalblue blue navy purple rebeccapurple violet pink hotpink brown transparent'.split(' ');
  const sizes = ['px', '%', 'rem', 'auto', '0'], CSS = {
    color: colors, background: [...colors, 'linear-gradient(white, skyblue)'], 'background-color': colors, 'border-color': colors, font: ['inherit'], 'font-family': ['system-ui, sans-serif', 'sans-serif', 'serif', 'monospace'], 'font-size': ['16px', '20px', '32px', '2rem'], 'font-weight': ['bold', 'normal'], 'text-align': ['center', 'left', 'right'], 'text-decoration': ['none', 'underline', 'line-through'], 'line-height': ['1.5'],
    display: ['flex', 'grid', 'block', 'inline-block', 'inline', 'none'], 'flex-direction': ['row', 'column'], 'flex-wrap': ['wrap', 'nowrap'], flex: ['1'], 'justify-content': ['center', 'space-between', 'space-around', 'flex-start', 'flex-end'], 'align-items': ['center', 'stretch', 'flex-start', 'flex-end'], gap: ['8px', '16px'], 'grid-template-columns': ['repeat(3, 1fr)', '1fr 1fr', 'repeat(auto-fit, minmax(160px, 1fr))'],
    margin: ['0', '0 auto', '16px'], 'margin-top': ['16px'], 'margin-bottom': ['16px'], 'margin-left': ['auto', '16px'], 'margin-right': ['auto', '16px'], padding: ['0', '8px 16px', '16px'], width: ['100%', 'auto', '200px'], height: ['100%', 'auto', '200px'], 'max-width': ['100%', '600px'], 'min-height': ['100vh'],
    border: ['none', '1px solid black', '2px solid royalblue'], 'border-radius': ['8px', '16px', '50%'], 'box-shadow': ['0 4px 12px lightgray'], opacity: ['0.5', '1', '0'], cursor: ['pointer', 'default'], position: ['relative', 'absolute', 'fixed', 'sticky'], top: ['0'], left: ['0'], right: ['0'], bottom: ['0'], 'z-index': ['1'], overflow: ['hidden', 'auto'], 'list-style': ['none'], transition: ['0.2s', 'transform 0.2s'], transform: ['scale(1.1)', 'rotate(10deg)', 'translateY(-4px)'], animation: ['spin 1s infinite'], 'box-sizing': ['border-box'], 'user-select': ['none'],
  };
  const PSEUDO = ['hover', 'focus', 'active', 'checked', 'disabled', 'first-child', 'last-child', 'nth-child(2)', 'root'];
  // JavaScript. A | shows where the cursor goes.
  const SNIPS = { function: ['function name|() {\n  \n}', 'Make a function'], for: ['for (const item of |) {\n  \n}', 'Go through a list'], if: ['if (|) {\n  \n}', 'Only do this when...'], while: ['while (|) {\n  \n}', 'Repeat while...'], class: ['class Name| {\n  constructor() {\n    \n  }\n}', 'A blueprint for things'], try: ['try {\n  |\n} catch (error) {\n  \n}', 'Do something that might fail'], import: ['import { | } from "./";', 'Use another file'], constructor: ['constructor(|) {\n  \n}', 'Sets up a new one'] };
  const WORDS = 'const let return else export new true false null undefined await async break continue extends super this throw typeof catch switch case default of in'.split(' ');
  const GLOBALS = ['console', 'document', 'localStorage', 'window', 'Math', 'JSON', 'Object', 'Array', 'Number(|)', 'String(|)', 'Set', 'Map', 'Date', 'Promise', 'Error', 'fetch(|)', 'setTimeout(|)', 'setInterval(|)', 'clearInterval(|)', 'requestAnimationFrame(|)', 'addEventListener("|")'];
  const LIST = ['push(|)', 'pop()', 'map(|)', 'filter(|)', 'find(|)', 'some(|)', 'every(|)', 'forEach(|)', 'reduce(|)', 'includes(|)', 'indexOf(|)', 'join(|)', 'slice(|)', 'splice(|)', 'sort(|)', 'reverse()', 'at(|)', 'length'], TEXT = ['toLowerCase()', 'toUpperCase()', 'trim()', 'split(|)', 'replace(|)', 'startsWith(|)', 'endsWith(|)', 'padStart(|)', 'toFixed(|)'];
  const NODE = ['textContent', 'value', 'addEventListener("|")', 'classList', 'querySelector("|")', 'querySelectorAll("|")', 'append(|)', 'replaceChildren(|)', 'remove()', 'closest("|")', 'dataset', 'style', 'hidden', 'id', 'className', 'src', 'href', 'checked', 'disabled', 'focus()', 'innerHTML', 'getContext("2d")', 'width', 'height'];
  const OF = {
    console: ['log(|)', 'error(|)', 'warn(|)'], Math: ['random()', 'floor(|)', 'round(|)', 'ceil(|)', 'max(|)', 'min(|)', 'abs(|)', 'sqrt(|)', 'sin(|)', 'cos(|)', 'PI'], JSON: ['stringify(|)', 'parse(|)'], Object: ['keys(|)', 'values(|)', 'entries(|)'], Array: ['from(|)', 'isArray(|)'], Promise: ['all([|])'], Date: ['now()'],
    localStorage: ['getItem("|")', 'setItem("|")', 'removeItem("|")', 'clear()'], document: ['querySelector("|")', 'querySelectorAll("|")', 'createElement("|")', 'getElementById("|")', 'addEventListener("|")', 'body', 'title'], window: ['innerWidth', 'innerHeight', 'addEventListener("|")'],
    classList: ['add("|")', 'remove("|")', 'toggle("|")', 'contains("|")'], style: ['color', 'background', 'display', 'fontSize', 'width', 'height', 'left', 'top', 'opacity', 'transform'], event: ['preventDefault()', 'target', 'key', 'offsetX', 'offsetY', 'clientX', 'clientY'], target: ['closest("|")', 'value', 'dataset', 'textContent', 'matches("|")', 'checked'], response: ['ok', 'json()', 'text()', 'status'], error: ['message', 'name'],
    pen: ['fillStyle', 'fillRect(|)', 'clearRect(|)', 'strokeRect(|)', 'strokeStyle', 'lineWidth', 'beginPath()', 'arc(|)', 'moveTo(|)', 'lineTo(|)', 'fill()', 'stroke()', 'font', 'fillText(|)', 'textAlign', 'drawImage(|)', 'save()', 'restore()', 'translate(|)', 'rotate(|)'],
  }; Object.assign(OF, { ctx: OF.pen, context: OF.pen, c: OF.pen, e: OF.event, evt: OF.event });
  const EVENTS = ['click', 'input', 'change', 'submit', 'keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'load'];

  const kind = n => n.split('.').pop(), uniq = l => [...new Set(l)], hits = (s, re) => [...s.matchAll(re)].map(m => m[1]);
  const ofKind = (files, k) => Object.entries(files).filter(([n]) => kind(n) === k).map(([, s]) => s).join('\n');
  const inUse = (files, a) => uniq(hits(ofKind(files, 'html'), new RegExp(`\\s${a}\\s*=\\s*["']([^"']+)`, 'gi')).flatMap(x => x.split(/\s+/)));
  const classes = files => uniq([...inUse(files, 'class'), ...hits(ofKind(files, 'css').replace(/\{[^}]*\}/g, '{}'), /\.([a-zA-Z][\w-]*)/g), ...hits(ofKind(files, 'js'), /classList\.\w+\(\s*["']([\w-]+)/g), ...hits(ofKind(files, 'js'), /className\s*=\s*["']([\w-]+)/g)]);
  const ids = files => uniq([...inUse(files, 'id'), ...hits(ofKind(files, 'js') + ofKind(files, 'css').replace(/\{[^}]*\}/g, '{}'), /["'\s]#([a-zA-Z][\w-]*)/g)]);
  const tagsUsed = files => uniq(hits(ofKind(files, 'html'), /<([a-z][a-z0-9]*)/g)).filter(t => TAGS[t] !== undefined && !/^(meta|link|script|title|head|style)$/.test(t));
  /** The files this one could use, written the way it has to write them. */
  function paths(files, from, want, dot) {
    const here = from.split('/').slice(0, -1);
    return Object.keys(files).filter(n => n !== from && want.test(n) && !/(^|\/)\./.test(n)).map(n => { const to = n.split('/'); let i = 0; while (i < here.length && i < to.length - 1 && here[i] === to[i]) i++; const up = '../'.repeat(here.length - i); return (up || (dot ? './' : '')) + to.slice(i).join('/'); });
  }
  const EXPORT = /^\s*export\s+(?:default\s+)?(?:async\s+)?(?:const|let|function|class)\s+(\w+)/gm;
  const names = src => uniq([...hits(src, /\b(?:const|let|function|class)\s+(\w+)/g), ...hits(src, /\b(?:const|let)\s*[[{]([^\]}=]+)[\]}]\s*=/g).flatMap(x => x.split(',').map(y => y.split(':').pop().trim())), ...hits(src, /\bimport\s*\{([^}]*)\}/g).flatMap(x => x.split(',').map(y => y.trim().split(/\s+as\s+/).pop())), ...hits(src, /(?:function\s*\w*|\b(?:constructor|\w+))\s*\(([^()]*)\)\s*\{/g).flatMap(x => x.split(',').map(y => y.trim())), ...hits(src, /\(([\w\s,]+)\)\s*=>/g).flatMap(x => x.split(',').map(y => y.trim())), ...hits(src, /\b(\w+)\s*=>/g)]).filter(x => /^[a-zA-Z_$][\w$]*$/.test(x));

  // An item: what the list shows (n), what goes in (put, with | for the cursor), what it's for (d), a letter (k),
  // more: look for suggestions again afterwards, use: the file it has to be imported from.
  const item = (k, put, d, extra) => ({ k, n: put.replace(/\|/, '').replace(/\n[^]*/, ' ...').replace(/\(["[\]]*\)$/, '()'), put, d, ...extra });
  const plain = (k, l, d, extra) => l.map(n => ({ k, n, put: n, d, ...extra }));

  /** What could go at this spot. Gives { from, items }: the items replace everything from there to the cursor. */
  function at(file, text, pos, files, asked) {
    let k = kind(file), before = text.slice(0, pos); const after = text.slice(pos);
    if (k === 'html') for (const t of ['script', 'style']) { const open = before.toLowerCase().lastIndexOf('<' + t), end = before.indexOf('>', open); if (open >= 0 && end >= 0 && before.toLowerCase().indexOf('</' + t, open) < 0) { k = t === 'script' ? 'js' : 'css'; before = before.slice(end + 1); } }
    const found = (typed, items, loose) => {
      const w = typed.toLowerCase(); if (!w && !asked && !loose) return null;
      const list = items.filter(x => x.n.toLowerCase().includes(w)).sort((a, b) => b.n.toLowerCase().startsWith(w) - a.n.toLowerCase().startsWith(w)), seen = new Set(), out = list.filter(x => !seen.has(x.n) && seen.add(x.n) && (w.length > 1 || !w || x.n.toLowerCase().startsWith(w))).slice(0, 40);
      return out.length && !(out.length === 1 && out[0].put === typed) ? { from: pos - typed.length, typed, items: out } : null;
    };
    return k === 'html' ? html() : k === 'css' ? css() : k === 'js' ? js() : null;

    function html() {
      let m;
      if ((m = before.match(/<\/([\w-]*)$/))) { const open = openTag(before.slice(0, m.index)); return open ? found(m[1], [{ k: '<', n: open, put: open + (after[0] === '>' ? '' : '>'), d: 'Close the tag' }], true) : null; }
      if ((m = before.match(/<([a-zA-Z][\w-]*)?$/))) return found(m[1] || '', tags(''), true);
      if ((m = before.match(/<([a-zA-Z][\w-]*)\s([^<>]*)$/))) {
        const tag = m[1].toLowerCase(), v = m[2].match(/([\w-]+)\s*=\s*"([^"]*)$/);
        if (v) {
          const [, name, typed] = v;
          if (/^(src|href)$/.test(name)) return found(typed, tag === 'img' ? [...plain('f', paths(files, file, /\.(png|jpg|svg)$/)), ...plain('🖼', ['cat.png', 'dog.png', 'pizza.png', 'rocket.png', 'robot.png', 'dragon.png', 'beach.png', 'cake.png'], 'Comes with Coducation')] : plain('f', paths(files, file, tag === 'script' ? /\.js$/ : tag === 'link' ? /\.css$/ : /\.html$/), 'Your file'), true);
          if (name === 'class') return found(typed.split(/\s+/).pop(), plain('.', classes(files), 'Class'), true);
          if (name === 'id' || name === 'for') return found(typed, plain('#', ids(files), 'Id'), true);
          return found(typed, plain('=', VALUES[tag + ' ' + name] || []), true);
        }
        if (/["']$/.test(m[2]) || /=\s*\S*$/.test(m[2])) return null;
        return found(m[2].match(/[\w-]*$/)[0], [...(ATTRS[tag] || []), ...ATTRS['']].map(a => ({ k: '=', n: a, put: /^(hidden|defer|checked|disabled|required|selected|data-)$/.test(a) ? a : a + '="|"', more: true })));
      }
      if ((m = before.match(/(?:^|\n)\s*(!)$/)) && !/<html/i.test(text)) return { from: pos - 1, typed: '!', items: [{ k: '!', n: '! A whole page', put: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>My App</title>\n</head>\n<body>\n  |\n</body>\n</html>', d: 'Everything a page needs' }] };
      if ((m = before.match(/(?:^|\n)\s*([a-z][a-z0-9]*)$/))) return found(m[1], tags('<').filter(x => x.n.startsWith(m[1])));
      return null;
    }
    function tags(lead) { return Object.entries(TAGS).map(([t, x]) => { const end = x ? x[0] : `></${t}>`, stop = x ? end.length - x[1] : 1; return { k: '<', n: t, put: lead + t + end.slice(0, stop) + '|' + end.slice(stop), d: x ? x[2] : '', more: /"\|"/.test(end.slice(0, stop) + '|' + end.slice(stop)) }; }); }
    function css() {
      const s = before.replace(/\/\*[^]*?\*\//g, c => ' '.repeat(c.length)); if (s.includes('/*')) return null; let m;
      if (s.lastIndexOf('{') > s.lastIndexOf('}') && !/@(media|keyframes|supports)[^{}]*\{\s*[^{}]*$/.test(s)) {
        if ((m = s.match(/var\(\s*(-[\w-]*)?$/))) return found(m[1] || '', plain('v', uniq(hits(ofKind(files, 'css'), /(--[\w-]+)\s*:/g)), 'Your variable'), true);
        if ((m = s.match(/(?:^|[;{])\s*([\w-]+)\s*:\s*([^;{}]*)$/))) return found(/^\s*$/.test(m[2]) ? '' : m[2].split(/\s+/).pop(), [...plain('=', CSS[m[1]] || []), ...plain('=', ['inherit', 'var(|)'])].map(x => ({ ...x, n: x.n.replace('|', '') })), true);
        if ((m = s.match(/(?:^|[;{}\n])\s*([a-z-]*)$/))) return found(m[1], Object.keys(CSS).map(p => ({ k: ':', n: p, put: p + (/^\s*:/.test(after) ? '' : /^[ \t]*(\n|$|\})/.test(after) ? ': |;' : ': '), more: true })));
        return null;
      }
      if ((m = s.match(/:([a-z-]*)$/))) return found(m[1], plain(':', PSEUDO), true);
      if ((m = s.match(/\.([\w-]*)$/))) return found(m[1], plain('.', classes(files), 'Class'), true);
      if ((m = s.match(/#([\w-]*)$/))) return found(m[1], plain('#', ids(files), 'Id'), true);
      if ((m = s.match(/(?:^|[\s,>}])(@?[a-z][\w-]*)$/))) return found(m[1], [...plain('<', uniq([...tagsUsed(files), 'body'])), item('@', '@media (max-width: 600px) {\n  |\n}', 'Only on small screens'), item('@', '@keyframes name| {\n  to {\n    \n  }\n}', 'An animation')]);
      return null;
    }
    function js() {
      const line = before.slice(before.lastIndexOf('\n') + 1), str = openString(line); let m;
      if (str === '//' || before.replace(/\/\*[^]*?\*\//g, '').includes('/*')) return null;
      if (str && !(str.q === '`' && /\$\{[^}]*$/.test(str.text))) {
        const lead = line.slice(0, line.length - str.text.length - 1), t = str.text;
        if (/\b(from|import)\s*\(?\s*$/.test(lead)) return found(t, plain('f', paths(files, file, /\.js$/, true), 'Your file'), true);
        if (/\b(fetch|loadJson)\(\s*$/.test(lead)) return found(t, plain('f', paths(files, 'index.html', /\.(json|txt|md)$/), 'Your file'), true);
        if (/(querySelector(All)?|closest|matches)\(\s*$/.test(lead)) return found(t.split(/\s+/).pop(), [...plain('#', ids(files).map(x => '#' + x), 'Id'), ...plain('.', classes(files).map(x => '.' + x), 'Class'), ...plain('<', tagsUsed(files), 'Tag')], true);
        if (/classList\.\w+\(\s*$|className\s*=\s*$/.test(lead)) return found(t, plain('.', classes(files), 'Class'), true);
        if (/getElementById\(\s*$/.test(lead)) return found(t, plain('#', ids(files), 'Id'), true);
        if (/addEventListener\(\s*$/.test(lead)) return found(t, plain('⚡', EVENTS, 'Event'), true);
        if (/createElement\(\s*$/.test(lead)) return found(t, plain('<', Object.keys(TAGS).slice(0, 24)), true);
        if (/\.key\s*={2,3}\s*$/.test(lead)) return found(t, plain('⌨', ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Escape', ' ']), true);
        return null;
      }
      if ((m = before.match(/\bimport\s*\{([^}]*?)(\w*)$/)) && !m[1].includes(';')) { const from = after.match(/^[^\n;]*?from\s*["']([^"']+)/), src = from && files[AppRun.path(from[1], file)]; return found(m[2], plain('ƒ', src !== undefined && src !== null ? hits(src, EXPORT) : Object.entries(files).filter(([n]) => n !== file && kind(n) === 'js').flatMap(([, s]) => hits(s, EXPORT))), true); }
      if ((m = before.match(/(\w+)?(\)|\])?\s*\.(\w*)$/)) && !/\d\.\d*$/.test(before)) {
        const own = m[1] === 'this' && uniq([...hits(before + after, /\bthis\.(\w+)/g).filter(x => x !== m[3]), ...hits(before + after, /^\s{2,}(?!if|for|while|switch|catch|constructor)(\w+)\([^)]*\)\s*\{/gm).map(x => x + '(|)')]), list = own || (OF[m[1]] && !m[2] ? OF[m[1]] : [...NODE, ...LIST, ...TEXT]);
        return found(m[3], list.map(x => item(/\(/.test(x) ? 'ƒ' : '·', x, own ? 'In this class' : '', { more: /"\|"/.test(x) })), true);
      }
      if ((m = before.match(/(?:^|[^\w$.])([a-zA-Z_$][\w$]*)$/))) {
        if (/\b(const|let|function|class)\s+\w*$/.test(before)) return null; // they're making up a name
        const start = /(?:^|\n)\s*(export\s+)?\w+$/.test(before), mine = names(before.slice(0, -m[1].length) + ' ' + after);
        const theirs = Object.entries(files).filter(([n]) => n !== file && kind(n) === 'js').flatMap(([n, s]) => hits(s, EXPORT).filter(x => !mine.includes(x)).map(x => ({ k: '↗', n: x, put: x, d: 'From ' + n, use: n })));
        return found(m[1], [...plain('x', mine.filter(x => x !== m[1])), ...theirs, ...Object.entries(SNIPS).filter(([n]) => start || n === 'function').map(([n, [put, d]]) => ({ k: '⧉', n, put, d })), ...plain('k', WORDS), ...GLOBALS.map(g => item(/\(/.test(g) ? 'ƒ' : 'x', g, '', { more: /"\|"/.test(g) }))]);
      }
      return null;
    }
  }
  /** The string this line is in the middle of, '//' for a comment, or null. */
  function openString(line) {
    let q = '', from = 0;
    for (let i = 0; i < line.length; i++) { const c = line[i]; if (q) { if (c === '\\') i++; else if (c === q) q = ''; } else if (/["'`]/.test(c)) { q = c; from = i + 1; } else if (c === '/' && line[i + 1] === '/') return '//'; }
    return q ? { q, text: line.slice(from) } : null;
  }
  /** The innermost tag that is still open. */
  function openTag(s) {
    const open = []; for (const m of s.replace(/<!--[^]*?-->/g, '').matchAll(/<(\/?)([a-zA-Z][\w-]*)(?:"[^"]*"|'[^']*'|[^"'>])*?(\/?)>/g)) { const t = m[2].toLowerCase(); if (m[1]) { const i = open.lastIndexOf(t); if (i >= 0) open.length = i; } else if (!m[3] && !VOID.test(t)) open.push(t); }
    return open.at(-1);
  }
  /** Adds a name to the import for that file, or writes a new one. */
  function addImport(src, name, ref) {
    const esc = ref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), m = src.match(new RegExp(`import\\s*\\{([^}]*)\\}\\s*from\\s*["']${esc}["']`));
    if (m) { const at = m.index + m[0].indexOf('}'), list = m[1].trimEnd(); return { at: m.index + m[0].indexOf('{') + 1 + list.length, end: at, text: `${list.trim() && !list.endsWith(',') ? ',' : ''} ${name} ` }; }
    const all = [...src.matchAll(/^import\b[^;\n]*;?[^\n]*\n/gm)], at = all.length ? all.at(-1).index + all.at(-1)[0].length : 0;
    return { at, end: at, text: `import { ${name} } from "${ref}";\n${all.length ? '' : '\n'}` };
  }

  /** Turns it on for an editor. files: gives every file of the app, by name. */
  function attach(ed, file, files) {
    const { area } = ed, k = kind(file), box = h('div', { class: 'suggest', role: 'listbox', id: 'suggest-' + Math.random().toString(36).slice(2, 8), 'aria-label': 'Suggestions', hidden: true }), pen = document.createElement('canvas').getContext('2d'); let now = null, on = 0, quiet = false;
    area.setAttribute('aria-autocomplete', 'list'); area.setAttribute('aria-controls', box.id);
    const hide = () => { now = null; box.hidden = true; area.removeAttribute('aria-activedescendant'); };
    const put = (text, back) => { quiet = true; ed.put(text, back); quiet = false; };
    const select = (a, b = a) => { area.selectionStart = a; area.selectionEnd = b; };
    function mark(i) { on = (i + now.items.length) % now.items.length; [...box.children].forEach((el, n) => el.setAttribute('aria-selected', String(n === on))); const el = box.children[on]; area.setAttribute('aria-activedescendant', el.id); if (el.offsetTop < box.scrollTop) box.scrollTop = el.offsetTop; else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight; }
    function look(asked) {
      const pos = area.selectionStart; if (pos !== area.selectionEnd || /\w/.test(area.value[pos] || '')) return hide();
      now = at(file, area.value, pos, files(), asked); if (!now) return hide();
      box.replaceChildren(...now.items.map((x, i) => h('div', { role: 'option', id: `${box.id}-${i}`, onpointerdown: e => e.preventDefault(), onclick: () => { on = i; accept(); } }, h('i', { 'aria-hidden': 'true' }, x.k), h('b', {}, x.n), x.d && h('small', {}, x.d))));
      if (!box.isConnected) (area.closest('.ide') || document.body).append(box);
      box.hidden = false; mark(0); place();
    }
    function place() {
      const st = getComputedStyle(area), r = area.getBoundingClientRect(), up = area.value.slice(0, now.from).split('\n'), high = parseFloat(st.lineHeight); pen.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
      const x = r.left + parseFloat(st.paddingLeft) + pen.measureText(up.at(-1)).width, y = r.top + parseFloat(st.paddingTop) + up.length * high;
      box.style.left = clamp(x - 28, 4, Math.max(4, innerWidth - box.offsetWidth - 4)) + 'px'; box.style.top = (y + box.offsetHeight > innerHeight - 4 && y - high > box.offsetHeight ? y - high - box.offsetHeight : y) + 'px';
    }
    function accept() {
      const x = now.items[on], from = now.from, pad = area.value.slice(0, from).match(/[^\n]*$/)[0].match(/^ */)[0], text = x.put.replace(/\n/g, '\n' + pad), cut = text.indexOf('|');
      area.focus(); const next = area.value[area.selectionEnd], call = /\(\|?\)$/.test(text) && next === '(';
      select(from, area.selectionEnd); hide();
      if (call) put(text.replace(/\(\|?\)$/, '')); else put(cut < 0 ? text : text.slice(0, cut) + text.slice(cut + 1), cut < 0 ? 0 : text.length - cut - 1);
      if (x.use) { const add = addImport(area.value, x.n, paths({ [x.use]: '' }, file, /./, true)[0]), at = area.selectionStart; select(add.at, add.end); put(add.text); select(at + add.text.length - (add.end - add.at)); }
      if (x.more) look();
    }
    const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
    ed.el.addEventListener('keydown', e => {
      if (e.target !== area || e.isComposing) return; const done = () => { e.preventDefault(); e.stopPropagation(); };
      if (e.ctrlKey || e.metaKey) { if (e.key === ' ') { done(); look(true); } else if (e.key === '/') { done(); comment(); } return; }
      if (now) {
        if (e.key === 'ArrowDown') { done(); return mark(on + 1); } if (e.key === 'ArrowUp') { done(); return mark(on - 1); }
        if (e.key === 'Escape') { done(); return hide(); }
        // Enter on a word that's already finished should just start a new line.
        if (e.key === 'Tab' && !e.shiftKey || e.key === 'Enter' && !now.items.some(x => x.n === now.typed)) { done(); return accept(); }
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter'].includes(e.key)) hide();
      }
      const a = area.selectionStart, b = area.selectionEnd, v = area.value, prev = v[a - 1] || '', next = v[b] || '';
      if (e.key === 'Backspace' && a === b && PAIRS[prev] && PAIRS[prev] === next) { done(); select(a - 1, a + 1); document.execCommand('delete'); return; }
      if (e.key.length !== 1 || e.altKey) return;
      const quote = /["'`]/.test(e.key), inTag = k !== 'html' || /<[^<>]*$/.test(v.slice(0, a));
      if (a === b && next === e.key && (/[)\]}]/.test(e.key) || quote && prev !== '\\')) { done(); select(a + 1); hide(); return; }
      if (PAIRS[e.key] && k !== 'md' && k !== 'txt') {
        if (a !== b) { done(); const mid = v.slice(a, b); put(e.key + mid + PAIRS[e.key]); select(a + 1, a + 1 + mid.length); return; }
        if (/^$|[\s)\]},;>]/.test(next) && (!quote || inTag && !/[\w"'`\\]/.test(prev)) && !(quote && k === 'js' && openString(v.slice(v.lastIndexOf('\n', a - 1) + 1, a)))) { done(); put(e.key + PAIRS[e.key], 1); if (quote) look(); return; }
      }
      if (e.key === '>' && k === 'html' && a === b) { const m = v.slice(0, a).match(/<([a-zA-Z][\w-]*)(?:\s(?:"[^"]*"|'[^']*'|[^"'<>])*)?$/); if (m && !/\/$/.test(m[0]) && !VOID.test(m[1].toLowerCase()) && !v.slice(b).startsWith('</' + m[1])) { done(); put(`></${m[1]}>`, m[1].length + 3); hide(); } }
    }, true);
    /** Ctrl + /: turns lines into comments, and back. */
    function comment() {
      const [o, c] = k === 'html' ? ['<!-- ', ' -->'] : k === 'css' ? ['/* ', ' */'] : k === 'js' ? ['// ', ''] : ['', '']; if (!o) return;
      const v = area.value, a = v.lastIndexOf('\n', area.selectionStart - 1) + 1, z = v.indexOf('\n', area.selectionEnd), b = z < 0 ? v.length : z, lines = v.slice(a, b).split('\n'), all = lines.every(l => !l.trim() || l.trim().startsWith(o.trim()));
      const out = lines.map(l => (!l.trim() ? l : all ? l.replace(o.trim() + (l.includes(o) ? ' ' : ''), '').replace(c && l.trimEnd().endsWith(c) ? c : /$^/, '') : l.replace(/^(\s*)(.*)$/, (_, s, t) => s + o + t + c))).join('\n');
      select(a, b); put(out); select(a, a + out.length); if (lines.length < 2) select(a + out.length);
    }
    area.addEventListener('input', e => { if (quiet) return; if (e.inputType && /^(delete|history)/.test(e.inputType) && !now) return; look(); });
    area.addEventListener('blur', hide); area.addEventListener('pointerdown', hide); ed.el.querySelector('.ed-scroll').addEventListener('scroll', () => { if (now) place(); });
    return { hide, look, destroy: () => box.remove() };
  }
  return { at, attach, addImport, openTag };
})();
