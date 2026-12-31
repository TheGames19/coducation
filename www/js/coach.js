// "Help me": looks at what a learner has written so far and gives one next hint. It compares their code
// with the goals and with one working answer, and it never says the same thing twice.
//
// Everything it could say is a list of clues, most urgent first: a program that stops, a slip like a
// missing ; or a word that isn't snapped on, output that's nearly right, then a part that's still missing.
// A clue is { id, steps }. Its steps go from a nudge to nearly the answer, one for each time they ask.
const Coach = (() => {
  // ── What the parts of a program are for ── [how to spot it, a nudge, its name]
  const LOOP = 'Something here has to happen again and again. Which word starts a loop?';
  const PARTS = {
    js: [
      [/\bfunction\b|=>/, 'This needs a command of your own, with a name. How do you make one?', '`function`'], [/\breturn\b/, 'Your function works something out. How does it give the answer back?', '`return`'],
      [/\b(for|while)\s*\(/, LOOP, 'a loop, like `for` or `while`'], [/\bif\s*\(/, 'Your program has to choose what to do. Which word asks a question?', '`if`'], [/\belse\s+if\b/, 'There are more than two things that could happen. What goes between `if` and `else`?', '`else if`'], [/\belse\b/, 'What should happen when the answer is no?', '`else`'],
      [/===/, 'You need to check if two things are the same. How many equals signs is that?', '`===`'], [/&&/, 'Two things both have to be true. How do you write “and”?', '`&&`'], [/\|\|/, 'Either one is enough. How do you write “or”?', '`||`'], [/%/, 'You need what’s left over after dividing. Which sign does that?', '`%`'],
      [/\bprompt\s*\(/, 'The program needs to ask the player something.', '`prompt( )`'], [/\bNumber\s*\(/, 'What people type is text. How do you turn it into a number?', '`Number( )`'], [/\$\{/, 'You can drop a value right into your text.', 'a template: backticks with `${ }` inside'],
      [/\blet\b|\bconst\b/, 'You need a box with a name, to remember something.', '`let`'], [/\.push\s*\(/, 'Something has to go on the end of the list.', '`.push( )`'], [/\.length\b/, 'How can the program find out how many there are?', '`.length`'], [/\.filter\s*\(/, 'You only want some of the things in the list.', '`.filter( )`'], [/\.map\s*\(/, 'Each thing in the list has to change in the same way.', '`.map( )`'], [/=\s*\[/, 'You have several things to keep together. What holds more than one value?', 'a list, with `[ ]`'],
      [/Math\.random/, 'The computer should pick something by chance.', '`Math.random( )`'], [/Math\.floor/, 'You need a whole number, with nothing after the dot.', '`Math.floor( )`'],
      [/getContext/, 'Before you can draw, you need a pen for the canvas.', '`getContext("2d")`'], [/\.beginPath/, 'A new shape has to start fresh.', '`beginPath( )`'], [/\.arc\s*\(/, 'Something round is missing.', '`arc( )`'], [/\.fillRect\s*\(/, 'A box or a background is missing.', '`fillRect( )`'], [/\.fillText\s*\(/, 'There should be words or an emoji on the canvas.', '`fillText( )`'], [/\.fillStyle/, 'Which color does the pen have right now? You can change it.', '`fillStyle`'], [/\.fill\s*\(\)/, 'The shape is there, but it isn’t filled in.', '`fill( )`'], [/\.stroke\s*\(/, 'The line is planned, but it isn’t drawn yet.', '`stroke( )`'],
      [/setInterval/, 'This has to happen many times a second.', '`setInterval( )`'], [/clearInterval/, 'The movement has to stop at some point.', '`clearInterval( )`'], [/setTimeout/, 'Something should happen a bit later.', '`setTimeout( )`'],
      [/querySelector\s*\(/, 'JavaScript has to find the thing on the page first.', '`document.querySelector( )`'], [/querySelectorAll/, 'You need all of them, not just the first one.', '`querySelectorAll( )`'], [/addEventListener/, 'The program has to wait until something happens, like a click.', '`addEventListener( )`'], [/preventDefault/, 'When a form is sent, the page loads again. Something has to stop that.', '`event.preventDefault( )`'], [/\.textContent/, 'You found it. Now which part of it holds the words?', '`textContent`'], [/\.value\b/, 'Where does an input keep what someone typed?', '`.value`'],
      [/classList\.\w+/, 'The CSS has a class ready. JavaScript can switch it on and off.', '`classList`'], [/\.style\./, 'JavaScript can change how something looks, too.', '`.style`'], [/createElement/, 'You need a brand new thing on the page.', '`document.createElement( )`'], [/\.append\s*\(/, 'You made it, but it isn’t on the page yet.', '`append( )`'], [/replaceChildren/, 'The old things have to go before you draw the new ones.', '`replaceChildren( )`'], [/\.trim\s*\(/, 'What if someone types only spaces?', '`trim( )`'],
      [/^\s*export\b/m, 'Other files can’t use this yet. It has to be shared.', '`export`'], [/^\s*import\b/m, 'This file needs something from another file.', '`import`'], [/localStorage\.setItem/, 'It should still be there after the page is closed.', '`localStorage.setItem( )`'], [/localStorage\.getItem/, 'You saved it. Now get it back when the page opens.', '`localStorage.getItem( )`'], [/JSON\.stringify/, 'The browser can only save text. How does a list turn into text?', '`JSON.stringify( )`'], [/JSON\.parse/, 'You get text back. How does it turn into a list again?', '`JSON.parse( )`'], [/\bfetch\s*\(/, 'The data is in another file. How do you load it?', '`fetch( )`'], [/\bawait\b/, 'Loading takes a moment, and your code has to wait for it.', '`await`'],
      [/console\.log\s*\(/, 'How does the program show something?', '`console.log( )`'],
    ],
    py: [
      [/^\s*class\b/m, 'You need a plan for making objects.', '`class`'], [/__init__/, 'What does each new object need to know from the start?', '`__init__`'], [/\bself\./, 'Inside a class, how does an object talk about its own things?', '`self`'], [/super\s*\(/, 'The parent class already does part of the work.', '`super( )`'],
      [/^\s*def\b/m, 'This needs a command of your own, with a name. How do you make one?', '`def`'], [/\breturn\b/, 'Your function works something out. How does it give the answer back?', '`return`'], [/\bglobal\b/, 'A function can’t change an outside variable unless it says so.', '`global`'],
      [/^\s*(for|while)\b/m, LOOP, 'a loop, like `for` or `while`'], [/\brange\s*\(/, 'The loop needs numbers to count with.', '`range( )`'], [/^\s*if\b/m, 'Your program has to choose what to do. Which word asks a question?', '`if`'], [/^\s*elif\b/m, 'There are more than two things that could happen. What goes between `if` and `else`?', '`elif`'], [/^\s*else\b/m, 'What should happen when the answer is no?', '`else`'],
      [/==/, 'You need to check if two things are the same. How many equals signs is that?', '`==`'], [/\band\b/, 'Two things both have to be true.', '`and`'], [/\bor\b/, 'Either one is enough.', '`or`'], [/%/, 'You need what’s left over after dividing. Which sign does that?', '`%`'],
      [/\binput\s*\(/, 'The program needs to ask the player something.', '`input( )`'], [/\bint\s*\(/, 'What people type is text. How do you turn it into a number?', '`int( )`'], [/\bf["']/, 'You can drop a value right into your text.', 'an f-string: an `f` before the quotes, and `{ }` inside'],
      [/import\s+random/, 'The computer should pick something by chance. Python needs a toolbox for that.', '`import random`'], [/random\.\w+/, 'Now use the toolbox to pick something.', '`random.randint( )` or `random.choice( )`'], [/import\s+turtle/, 'To draw, Python needs its turtle.', '`import turtle`'], [/turtle\.dot/, 'Something round is missing.', '`turtle.dot( )`'], [/turtle\.write/, 'There should be words or an emoji in the picture.', '`turtle.write( )`'], [/turtle\.goto/, 'The turtle is in the wrong spot. How does it go somewhere?', '`turtle.goto( )`'], [/turtle\.penup/, 'The turtle leaves a line when it moves. Lift the pen first.', '`turtle.penup( )`'], [/turtle\.(left|right)/, 'The turtle has to turn at the corners.', '`turtle.left( )`'], [/turtle\.forward/, 'The turtle has to walk to draw a line.', '`turtle.forward( )`'], [/begin_fill/, 'The shape has to be filled in with color.', '`turtle.begin_fill( )` and `turtle.end_fill( )`'], [/ontimer/, 'This has to happen again and again, a moment later.', '`turtle.ontimer( )`'], [/onkeypress/, 'The program has to notice when a key is pressed.', '`turtle.onkeypress( )`'], [/\.listen/, 'The turtle isn’t listening to the keyboard yet.', '`turtle.listen( )`'],
      [/\.append\s*\(/, 'Something has to go on the end of the list.', '`.append( )`'], [/\blen\s*\(/, 'How can the program find out how many there are?', '`len( )`'], [/\.split\s*\(/, 'You have one long text, and you need the pieces.', '`.split( )`'], [/\.join\s*\(/, 'You have pieces, and you need one text.', '`.join( )`'], [/\bsorted\s*\(|\.sort\s*\(/, 'Things have to go in order.', '`sorted( )`'], [/\[[^\]\n]*:[^\]\n]*\]/, 'You need just a piece of it, from here to there.', 'a slice, like `word[0:3]`'], [/\btry\b/, 'This line could go wrong. How do you get ready for that?', '`try` and `except`'], [/\bin\b/, 'You need to look through all the things, or check if one is there.', '`in`'], [/=\s*\{/, 'You want to look things up by name.', 'a dictionary, with `{ }`'], [/=\s*\[/, 'You have several things to keep together. What holds more than one value?', 'a list, with `[ ]`'],
      [/\bprint\s*\(/, 'How does the program show something?', '`print( )`'],
    ],
  };
  const TAGS = { h1: 'a big title', h2: 'a smaller title', h3: 'a small title', p: 'a paragraph of words', ul: 'a list with bullets', ol: 'a list with numbers', li: 'the things in the list', img: 'a picture', a: 'a link to click', strong: 'an important word', em: 'a word with extra feeling', div: 'a box that keeps things together', span: 'a small box around a few words', header: 'the top part of a page', main: 'the middle part of a page', footer: 'the bottom part of a page', nav: 'a menu', button: 'something to press', input: 'something to fill in', label: 'the words that say what a box is for', form: 'the part that holds all the boxes to fill in', select: 'a menu that drops down', option: 'a choice in the menu', fieldset: 'a frame around things that belong together', legend: 'the title of the frame', br: 'a new line', hr: 'a line across the page', link: 'the line that brings in a CSS file', script: 'the line that brings in a JavaScript file', title: 'the name on the browser tab', table: 'a table' };
  const ATTRS = { src: 'It has to know which file to use.', href: 'It has to know where to go.', alt: 'Someone who can’t see it needs a few words about it.', class: 'The CSS can’t find it yet. It needs a name.', id: 'It needs a name of its own.', type: 'It has to know what kind of box it is.', name: 'It has to know which group it’s in.', required: 'Right now it can be left empty.', min: 'What’s the smallest number that’s OK?', max: 'What’s the biggest number that’s OK?', maxlength: 'Right now a word can be as long as you like.', placeholder: 'A gray hint could show what to type.', rel: 'It has to say what kind of file this is.', defer: 'The script has to wait until the page is there.' };
  const PROPS = { color: 'the color of the words', background: 'the color behind something', 'background-color': 'the color behind something', 'font-size': 'how big the words are', 'font-family': 'what the letters look like', font: 'what the letters look like', 'text-align': 'where the words line up', padding: 'the space inside a box', margin: 'the space outside a box', border: 'the line around a box', 'border-radius': 'how round the corners are', width: 'how wide it is', 'max-width': 'how wide it may get', height: 'how tall it is', display: 'how the things inside are laid out', gap: 'the space between things', 'justify-content': 'where the row sits', 'align-items': 'how the row lines up', 'flex-direction': 'if things go across or down', 'flex-wrap': 'what happens when there’s no more room', 'grid-template-columns': 'how many columns there are', transform: 'turning, growing or moving', transition: 'making a change smooth', animation: 'playing an animation', position: 'how it’s put in its place', top: 'how far it is from the top', right: 'how far it is from the right', bottom: 'how far it is from the bottom', left: 'how far it is from the left', 'z-index': 'what’s on top', opacity: 'how see-through it is', 'box-shadow': 'its shadow', outline: 'a line around the outside', 'letter-spacing': 'the space between letters' };

  // ── Small tools ──
  const count = (s, re) => (s.match(new RegExp(re.source, re.flags.replace('g', '') + 'g')) || []).length;
  const tidy = s => s.trim().replace(/\s+/g, ' '), loose = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const show = s => { const t = tidy(String(s)).replace(/`/g, 'ˋ'); return t ? '`' + (t.length > 70 ? t.slice(0, 68) + '…' : t) + '`' : '(nothing)'; };
  /** How many letters are different. */
  function apart(a, b) { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = t; } } return d[b.length]; }
  const alike = (a, b) => 1 - apart(a, b) / Math.max(a.length, b.length, 1);
  const clean = (code, kind) => (kind === 'html' ? code.replace(/<!--[\s\S]*?-->/g, s => s.replace(/[^\n]/g, ' ')) : kind === 'css' ? code.replace(/\/\*[\s\S]*?\*\//g, s => s.replace(/[^\n]/g, ' ')) : kind === 'py' ? code.replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|#.*/g, (_, s) => s || '') : code.replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\/\/.*|\/\*[\s\S]*?\*\//g, (m, s) => s || m.replace(/[^\n]/g, ' ')));
  /** Code with what's inside the quotes taken out, so words in a text don't count as code. */
  const bare = s => s.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, '""');
  /** The shape of a line, with the details left out for them to fill in. */
  const shape = l => l.trim().replace(/`/g, '"').replace(/"[^"]*"|'[^']*'/g, '"…"').replace(/(^|[^\w#.-])-?\d+(\.\d+)?(px|%|s|deg|fr)?(?![\w.])/g, '$1…').replace(/(…\s*,\s*)+…/g, '…, …');
  const lineAt = (s, i) => s.slice(0, i).split('\n').length;
  const lineWith = (code, re) => code.split('\n').find(l => new RegExp(re.source, re.flags.replace('g', '')).test(l)) || '';
  const inFile = f => (f ? ` in ${f}` : '');

  // ── Clues for each kind of code ──
  /** Parts the answer has and their code doesn't, in the order the answer uses them. */
  function missing(code, sol, kind, f) {
    const a = bare(clean(code, kind)), b = bare(clean(sol, kind)), raw = clean(sol, kind), out = [];
    for (const [re, nudge, name] of PARTS[kind === 'py' ? 'py' : 'js']) {
      const use = /f\["'\]|\$\\\{/.test(re.source) ? [clean(code, kind), raw] : [a, b], has = count(use[0], re), want = count(use[1], re); if (!want || has) continue;
      const line = lineWith(use[1] === b ? raw : raw, re), at = use[1].search(re);
      out.push({ id: 'part:' + f + re.source, at, steps: [nudge, `You’ll need ${name}${inFile(f)} for this part.`, line && `It could look like this. Fill in the … yourself: \`${shape(line).replace(/`/g, '')}\``] });
    }
    return out.sort((x, y) => x.at - y.at);
  }
  /** Slips in JavaScript and Python that run without an error. */
  function slips(code, kind, f) {
    const src = clean(code, kind), b = bare(src), out = [], ls = b.split('\n'), add = (id, i, ...steps) => out.push({ id: id + f + ls[i].trim(), steps });
    if (kind !== 'py') ls.forEach((l, i) => {
      if (/\bif\s*\(([^()]|\([^()]*\))*[^=!<>]=(?![=>])/.test(l)) add('one=', i, `Look at the \`if\` on line ${i + 1}${inFile(f)}. Does it ask a question, or does it change something?`, 'One `=` puts a value in a box. To ask “are these the same?”, you need three of them.');
      if (/\b(for|while|if)\s*\(([^()]|\([^()]*\))*\)\s*;/.test(l) && !/^\s*\}\s*while/.test(l)) add('semi', i, `There’s a sign at the end of line ${i + 1}${inFile(f)} that cuts it off from the lines below.`, `Take away the \`;\` right after the \`)\` on line ${i + 1}. The \`{\` has to come next.`);
    });
    const funcs = [...b.matchAll(kind === 'py' ? /^( *)def\s+(\w+)/gm : /\bfunction\s+(\w+)/g)].filter(m => kind !== 'py' || !m[1]).map(m => m[kind === 'py' ? 2 : 1]);
    for (const n of funcs) if (count(src, new RegExp(`\\b${n}\\b`)) === 1 && !new RegExp(`export\\s+(default\\s+)?(async\\s+)?function\\s+${n}\\b`).test(b)) out.push({ id: 'uncalled' + n, steps: [`You made the function \`${n}\`. But does anybody use it?`, `A function waits until you call it. Write its name with ( ) on a line of its own, outside the function: \`${n}(…)\``] });
    const vars = [...b.matchAll(kind === 'py' ? /^( *)([A-Za-z_]\w*)\s*=(?!=)/gm : /\b(let|const)\s+(\w+)\s*=/g)].map(m => m[2]);
    for (const n of new Set(vars)) if (count(src, new RegExp(`(?<![\\w$])${n}(?![\\w$])`)) === 1) out.push({ id: 'unused' + n, late: true, steps: [`You made \`${n}\`, but nothing uses it yet. What is it for?`, `Use the name \`${n}\` in another line, without quotes around it.`] });
    return out;
  }
  function brackets(code, kind, f) {
    const b = bare(clean(code, kind)), out = [];
    for (const [o, c, n] of [['(', ')', 'round brackets'], ['{', '}', 'curly brackets'], ['[', ']', 'square brackets']]) {
      const x = b.split(o).length - 1, y = b.split(c).length - 1; if (x === y) continue;
      out.push({ id: `pair${f}${o}${x - y}`, steps: [`Count the ${n}${inFile(f)}. Each one that opens has to close.`, `I count ${x} \`${o}\` and ${y} \`${c}\`. ${x > y ? `A \`${c}\` is missing.` : `There’s one \`${c}\` too many.`}`, ...(x > y ? [`Start at each \`${o}\` and look for its partner. ${lonely(b, o, c)}`] : [])] });
    }
    return out;
  }
  function lonely(b, o, c) { const open = []; for (let i = 0; i < b.length; i++) { if (b[i] === o) open.push(i); else if (b[i] === c) open.pop(); } return open.length ? `The one on line ${lineAt(b, open[open.length - 1])} never finds it.` : ''; }

  const VOID = /^(img|br|hr|input|link|meta|source|wbr|col)$/;
  function htmlSlips(code, f) {
    const src = clean(code, 'html'), out = [], open = []; const name = f || 'the HTML', add = (id, ...steps) => out.push({ id: 'html' + f + id, steps });
    src.split('\n').forEach((l, i) => {
      for (const m of l.matchAll(/<\/?[a-zA-Z][^<>]*(?=<|$)/g)) add('cut' + m[0].trim(), `One tag in ${name} isn’t finished. Look at the end of line ${i + 1}.`, `On line ${i + 1}, \`${m[0].trim().slice(0, 40)}\` needs a \`>\`.`);
      for (const m of l.matchAll(/<[a-zA-Z][^<>]*>/g)) if ((m[0].match(/"/g) || []).length % 2) add('quote' + m[0], `Look at the quotes on line ${i + 1} of ${name}. They come in pairs.`, `One \`"\` is missing in \`${m[0]}\`.`);
    });
    for (const m of src.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^<>"'])*)>/g)) {
      const tag = m[2].toLowerCase(), line = lineAt(src, m.index); if (tag === 'script' || tag === 'style') continue;
      if (!TAGS[tag] && !/^(html|head|body|meta|section|article|small|b|i|u|h[4-6]|code|pre|table|tr|td|th|thead|tbody|textarea|video|audio|source|datalist|output|progress|aside|figure|figcaption|dialog|details|summary|time|sup|sub|canvas|iframe|svg|path|circle|blockquote|q|mark|del|ins|wbr|col|colgroup|caption|abbr|address|meter|picture|template|noscript|base|dl|dt|dd|kbd|menu|hgroup|search|optgroup|area|map|object|embed|s)$/.test(tag)) { const like = Object.keys(TAGS).filter(t => t.length > 1).find(t => apart(t, tag) === 1); add('name' + tag, `There’s a tag on line ${line} of ${name} that browsers don’t know.`, `\`<${tag}>\` isn’t a tag. ${like ? `Did you mean \`<${like}>\`?` : 'Check how it’s spelled.'}`); continue; }
      if (VOID.test(tag)) { if (m[1]) add('void' + tag, `One closing tag in ${name} doesn’t belong there.`, `\`<${tag}>\` has nothing inside, so it never gets a closing tag.`); continue; }
      if (!m[1]) { if (open.length && open[open.length - 1].tag === tag && /^(p|h[1-6]|strong|em|button|a|title|label|option|li)$/.test(tag)) { const was = open.pop(); add('twice' + tag + was.line, `Look at the \`${tag}\` tags in ${name}. Does each one that opens also close?`, `On line ${was.line}, \`<${tag}>\` opens, and then the next \`<${tag}>\` comes before it’s closed. Closing tags have a \`/\`.`); } if (!/\/$/.test(m[3])) open.push({ tag, line }); continue; }
      const at = open.map(o => o.tag).lastIndexOf(tag); if (at < 0) { add('extra' + tag, `There’s a closing tag in ${name} with nothing to close.`, `Line ${line} has \`</${tag}>\`, but no \`<${tag}>\` is open there.`); continue; }
      if (at < open.length - 1) { const inner = open[open.length - 1]; add('order' + tag + inner.tag, `Two tags in ${name} are closed in the wrong order.`, `The \`<${inner.tag}>\` from line ${inner.line} is still open when \`</${tag}>\` comes on line ${line}. Close the one you opened last first.`); }
      open.length = at;
    }
    for (const o of open) if (!/^(html|head|body)$/.test(o.tag)) add('open' + o.tag, `Something in ${name} is opened and never closed.`, `The \`<${o.tag}>\` on line ${o.line} still needs its closing tag: \`</${o.tag}>\`.`);
    return out;
  }
  const doc = html => new DOMParser().parseFromString(html, 'text/html');
  function htmlMissing(code, sol, f) {
    const a = doc(clean(code, 'html')), b = doc(clean(sol, 'html')), out = [], seen = new Set(), name = f ? ` in ${f}` : '';
    for (const el of b.querySelectorAll('body *, title, head link, head script')) {
      const tag = el.tagName.toLowerCase(), mine = [...a.querySelectorAll(tag)]; if (!TAGS[tag]) continue;
      const looks = shape(el.outerHTML.split('\n')[0]).replace(/>([^<>…]+)</g, '>…<').replace(/`/g, '');
      if (!mine.length) { if (!seen.has(tag)) { seen.add(tag); out.push({ id: 'tag' + f + tag, steps: [`Something is missing${name}: ${TAGS[tag]}. Which tag makes that?`, `The tag you need is \`<${tag}>\`.`, `It could look like this: \`${looks}\``] }); } continue; }
      for (const at of el.attributes) { const key = tag + '.' + at.name; if (seen.has(key) || !ATTRS[at.name]) continue; if (mine.some(x => x.hasAttribute(at.name))) { const same = mine.some(x => x.getAttribute(at.name) === at.value); if (!same && ['class', 'id', 'type', 'name', 'href', 'src', 'rel'].includes(at.name) && at.name !== 'href') { seen.add(key + at.value); out.push({ id: 'val' + f + key + at.value, late: true, steps: [`Look at the \`${at.name}\` of your \`<${tag}>\`${name}. Is it the right one for this challenge?`] }); } continue; }
        seen.add(key); out.push({ id: 'attr' + f + key, steps: [`Your \`<${tag}>\` is there${name}, but it’s missing something. ${ATTRS[at.name]}`, `Give \`<${tag}>\` the attribute \`${at.name}\`. It goes inside the opening tag.`, `Like this: \`<${tag} ${at.value ? `${at.name}="…"` : at.name}>\``] }); }
      const need = [...b.querySelectorAll(tag)].length; if (mine.length < need && !seen.has('n' + tag)) { seen.add('n' + tag); out.push({ id: `more${f}${tag}${mine.length}`, late: true, steps: [`You have ${mine.length} \`<${tag}>\`${name}. Read the challenge again: is that enough?`] }); }
    }
    return out;
  }
  /** CSS as a list of { sel, line, decls: [{ prop, value, line, raw }], media }. Forgiving, so half-finished code still works. */
  function rules(css) {
    const out = [], src = clean(css, 'css'); let i = 0; const stack = [];
    let start = 0; const flush = (end, rule) => { let at = start; for (const piece of src.slice(start, end).split(';')) { const t = piece.trim(); if (t && rule) rule.decls.push({ raw: t, line: lineAt(src, at + piece.search(/\S/)), prop: (t.match(/^([\w-]+)\s*:/) || [])[1] || '', value: t.replace(/^[\w-]+\s*:\s*/, '') }); at += piece.length + 1; } };
    for (; i < src.length; i++) {
      if (src[i] === '{') { const text = src.slice(start, i), sel = tidy(text.split(';').pop()), r = { sel, line: lineAt(src, start + Math.max(0, text.search(/\S/))), decls: [], media: stack.filter(s => s.sel.startsWith('@')).map(s => s.sel).join(' ') }; out.push(r); stack.push(r); start = i + 1; }
      else if (src[i] === '}') { flush(i, stack.pop()); start = i + 1; }
    }
    if (stack.length) flush(src.length, stack[stack.length - 1]);
    return out;
  }
  let known = null; const allProps = () => known = known || [...new Set([...Object.keys(PROPS), ...Array.from({ length: getComputedStyle(document.body).length }, (_, i) => getComputedStyle(document.body)[i]), 'inset', 'flex', 'grid', 'border-width', 'border-color', 'border-style', 'place-items'])];
  function cssSlips(css, html, f) {
    const out = [], name = f || 'the CSS', page = html === null ? null : doc(html), add = (id, ...steps) => out.push({ id: 'css' + f + id, steps });
    for (const r of rules(css)) {
      if (!r.sel) add('nosel' + r.line, `Line ${r.line} of ${name} opens a \`{\`, but it doesn’t say what to style.`);
      for (const d of r.decls) {
        const lines = d.raw.split('\n').map(tidy).filter(Boolean);
        if (lines.length > 1 && lines.slice(1).some(l => /^[\w-]+\s*:/.test(l))) { add('semi' + lines[0], `Something is missing at the end of a line in \`${r.sel}\`.`, `Look at the end of line ${d.line} of ${name}: \`${lines[0]}\`. Every line of CSS ends with \`;\`.`); continue; }
        if (!d.prop) { add('colon' + d.raw, `One line in \`${r.sel}\` isn’t complete.`, /=/.test(d.raw) ? `Line ${d.line} has \`${d.raw}\`. CSS doesn’t use \`=\`. What does it use?` : `Look at \`${d.raw}\` on line ${d.line}. It should be a property, then \`:\`, then a value.`); continue; }
        if (d.prop.startsWith('--') || /var\(/.test(d.value)) continue;
        if (!CSS.supports(d.prop, 'inherit')) { const like = allProps().find(p => apart(p, d.prop.toLowerCase()) <= (d.prop.length > 6 ? 2 : 1)); add('prop' + d.prop, `The browser doesn’t know one of the properties in \`${r.sel}\`. Check your spelling.`, `\`${d.prop}\` on line ${d.line} isn’t a property.${like ? ` Did you mean \`${like}\`?` : ''}`); continue; }
        if (d.value && !CSS.supports(d.prop, d.value.replace(/\s*!important/, ''))) add('val' + d.prop + d.value, `\`${d.prop}\` in \`${r.sel}\` has a value that the browser can’t use.`, /^-?\d+(\.\d+)?$/.test(d.value) && CSS.supports(d.prop, d.value + 'px') ? `\`${d.value}\` on line ${d.line} needs a unit, so the browser knows ${d.value} of what. Pixels are \`px\`.` : `Check \`${d.value}\` on line ${d.line}. Is it spelled right, with nothing missing?`);
        else if (!d.value) add('empty' + d.prop, `\`${d.prop}\` in \`${r.sel}\` has no value yet. What should it be?`);
      }
      if (page && r.sel && !/^(@|from|to|\d|:root)/.test(r.sel) && !r.media.includes('@keyframes')) for (const s of r.sel.split(',')) {
        if (/\S\s+:(hover|focus|valid|invalid|checked)/.test(s)) { add('gap' + s, `Look closely at \`${tidy(s)}\`. A space means “inside”.`, 'There can’t be a space before the `:`.'); continue; }
        const plain = tidy(s.replace(/::?[\w-]+(\([^)]*\))?/g, '')); if (!plain) continue; let hit = null; try { hit = page.querySelector(plain); } catch (_) { add('sel' + plain, `The browser can’t read \`${plain}\` on line ${r.line} of ${name}.`); continue; } if (hit) continue;
        const last = plain.split(/\s+/).pop(), word = last.replace(/^[.#]/, '');
        if (/^[\w-]+$/.test(last) && page.querySelector('.' + CSS.escape(word))) add('dot' + last, `\`${last}\` in ${name} doesn’t find anything. How does CSS know it’s a class?`, `\`${last}\` alone means a tag. For a class, put a dot in front: \`.${last}\``);
        else if (/^[\w-]+$/.test(last) && page.querySelector('#' + CSS.escape(word))) add('hash' + last, `\`${last}\` in ${name} doesn’t find anything. How does CSS know it’s an id?`, `For an id, put \`#\` in front: \`#${last}\``);
        else if (last[0] === '.' && page.querySelector('#' + CSS.escape(word))) add('hash' + last, `Is \`${word}\` a class or an id? Look at the HTML.`, `It’s an id, so write \`#${word}\` instead of \`.${word}\`.`);
        else if (last[0] === '#' && page.querySelector('.' + CSS.escape(word))) add('dot' + last, `Is \`${word}\` an id or a class? Look at the HTML.`, `It’s a class, so write \`.${word}\` instead of \`#${word}\`.`);
        else add('none' + plain, `Your rule \`${plain}\` doesn’t style anything. Is there something like that on the page?`, last[0] === '.' ? `Nothing in the HTML has \`class="${word}"\` yet.` : `Compare \`${plain}\` with your HTML, letter by letter.`);
      }
    }
    return out;
  }
  function cssMissing(css, sol, about, f) {
    const mine = rules(css), out = [], name = inFile(f), key = r => tidy(r.sel).replace(/\s*,\s*/g, ',').replace(/\s*:\s*/g, ':') + '|' + r.media.replace(/\s/g, '');
    for (const r of rules(sol)) {
      const same = mine.filter(x => key(x) === key(r)), at = r.media ? ` inside \`${r.media}\`` : '';
      if (!same.length) {
        if (/^@keyframes/.test(r.sel)) { if (!mine.some(x => /^@keyframes/.test(x.sel))) out.push({ id: 'keyframes' + f, steps: ['The browser doesn’t know the steps of the movement yet. Where do you write those down?', 'You need `@keyframes`, with a name you pick yourself.', 'It looks like this: `@keyframes name { from { … } to { … } }`'] }); continue; }
        if (/^@media/.test(r.sel)) { if (!mine.some(x => /^@media/.test(x.sel))) out.push({ id: 'media' + f, steps: ['Some rules should only count some of the time. How do you write that in CSS?', `You need \`@media\`${name}, and the rules go inside its { }.`, `Like this: \`${shape(r.sel)} { … }\``] }); continue; }
        if (r.media.includes('@keyframes')) continue;
        const kin = mine.find(x => tidy(x.sel) === tidy(r.sel)); out.push({ id: 'rule' + f + key(r), steps: [r.media ? `What should change${at}? Nothing is in there for that yet.` : /:(hover|focus|valid|invalid)/.test(r.sel) ? `Something should look different at a special moment. Which word after a \`:\` means that?` : 'Something on the page still needs a style. Which rule is missing?', `You need a rule for \`${r.sel}\`${at || name}.`, `It starts with \`${r.sel} {\`, and it should change ${r.decls.map(d => PROPS[d.prop] || `\`${d.prop}\``).slice(0, 2).join(' and ')}.${kin && r.media ? ' The other lines can stay in the normal rule.' : ''}`] }); continue;
      }
      const has = same.flatMap(x => x.decls);
      for (const d of r.decls) {
        if (!d.prop) continue; const family = p => p.replace(/-(color|radius)$/, m => (m === '-color' ? '' : m)), got = has.find(x => family(x.prop) === family(d.prop));
        if (!got) out.push({ id: `prop${f}${key(r)}${d.prop}`, late: !about.includes(d.prop) && !Object.keys(PROPS).includes(d.prop), steps: [`Look at \`${r.sel}\`${at}. What about ${PROPS[d.prop] || 'the next thing it needs'}?`, `The property is \`${d.prop}\`.`, `Write \`${d.prop}: …;\` inside \`${r.sel} { }\`${at}.${about.includes(d.value) ? '' : ` My version uses something like \`${shape(d.value)}\`.`.replace(/ My version uses something like `…`\./, '')}`] });
        else if (tidy(got.value).toLowerCase() !== tidy(d.value).toLowerCase()) out.push({ id: `value${f}${key(r)}${d.prop}${got.value}`, late: !about.includes(d.value), steps: [`\`${got.prop}\` in \`${r.sel}\` is \`${got.value}\` right now. Is that what the challenge asks for?`, ...(about.includes(d.value) ? [`Read the challenge again. It wants \`${d.value}\` for \`${d.prop}\`.`] : [])] });
      }
    }
    return out;
  }

  // Blocks
  const kinds = (p, out = []) => { if (Array.isArray(p)) { if (typeof p[0] === 'string' && Blocks.SPEC[p[0]] && p.length === Blocks.SPEC[p[0]].a.length + 1) out.push(p[0]); p.forEach(x => kinds(x, out)); } return out; };
  const BLOCK_MATH = { '+': 'Adds two numbers', '-': 'Takes one number away from another', '*': 'Multiplies two numbers', '/': 'Divides two numbers', '<': 'Is the first number smaller?', '>': 'Is the first number bigger?', and: 'Are both of them true?', or: 'Is one of them true?', not: 'Turns yes into no' };
  const blockName = k => '**' + Blocks.SPEC[k].t.replace(/%\d/g, '…').replace(/\s+/g, ' ').trim() + '**';
  function blockClues(code, sol) {
    const p = Blocks.read(code), mine = kinds(p.go), want = kinds(Blocks.read(sol).go), out = [];
    const off = p.loose.filter(l => kinds(l[2]).length); if (off.length) out.push({ id: 'loose' + off.length, steps: ['Some of your blocks are floating around on their own. Will they ever run?', `Drag ${blockName(kinds(off[0][2])[0])} until it snaps on under **when Run is pressed**.`] });
    (function walk(list) { for (const b of list) { if (!Array.isArray(b) || !Blocks.SPEC[b[0]]) continue; Blocks.SPEC[b[0]].a.forEach((a, i) => { const v = b[i + 1]; if (a === 'body') { if (!v || !v.length) out.push({ id: 'hollow' + b[0], steps: [`Your ${blockName(b[0])} block has nothing inside. What should it do?`, 'Drag a block into the gap in the middle, so it’s hugged by the big one.'] }); else walk(v); } else if (a === 'bool' && v == null) out.push({ id: 'hole' + b[0], steps: [`Your ${blockName(b[0])} block has an empty hole. It needs a question.`, 'Drop a pointy block in the hole, like **… = …** or **… < …**.'] }); }); } })(p.go);
    for (const k of new Set(want)) if (!mine.includes(k)) out.push({ id: 'block' + k, steps: [`You still need a block for this: “${BLOCK_HELP[k] || BLOCK_MATH[k] || 'the next step'}”.`, `Look for the ${blockName(k)} block.`, `In the answer, ${blockName(k)} is used ${plural(want.filter(x => x === k).length, 'time')}. ${want[0] === k ? 'It’s the first block.' : `It comes after ${blockName(want[want.indexOf(k) - 1])}.`}`] });
      else if (mine.filter(x => x === k).length < want.filter(x => x === k).length) out.push({ id: `blocks${k}${mine.filter(x => x === k).length}`, late: true, steps: [`You have ${plural(mine.filter(x => x === k).length, 'block')} like ${blockName(k)}. Do you need one more?`] });
    return out;
  }

  /** What the program showed, next to what the goal wants. */
  function output(res, goal, asks) {
    const said = res.lines || [], want = goal.out || goal.has, out = [], typed = (goal.in || []).length ? `I ran it and typed ${goal.in.map(x => show(x)).join(', then ')}. ` : '', add = (id, ...steps) => out.push({ id: 'out' + id + said.join('|') + res.text, steps });
    if (res.error) return out;
    if (want) {
      if (!said.length) { add('none', `${typed}The program ran, but it didn’t show anything yet.`); return out; }
      const w = want.map(tidy), k = goal.out ? w.findIndex((x, i) => said[i] !== x) : w.findIndex(x => !said.includes(x));
      if (k < 0 && said.length > w.length) add('long', `${typed}It starts out right, but then it shows too much.`, `It shows ${plural(said.length, 'line')}, and it should be ${w.length}. The first extra one is ${show(said[w.length])}.`);
      else if (k >= 0) {
        const got = goal.out ? said[k] : said.find(x => loose(x) === loose(w[k])) || said.slice().sort((a, b) => alike(b, w[k]) - alike(a, w[k]))[0];
        if (goal.out && got === undefined) add('short', `${typed}So far so good, but it stops too early.`, `It shows ${plural(said.length, 'line')}, and it should be ${w.length}. What comes after ${show(said[said.length - 1])}?`);
        else if (loose(got) === loose(w[k])) add('near', `${typed}So close! One line is nearly right. Check the capital letters, spaces and signs like ! and ?`, `Your program shows ${show(got)}, but it should be ${show(w[k])}. Can you spot the difference?`);
        else if (goal.out && [...said].sort().join() === [...w].sort().join()) add('order', `${typed}All the right lines are there, but not in the right order.`, `Line ${k + 1} should be ${show(w[k])}.`);
        else add('diff', `${typed}Look at ${goal.out ? `line ${k + 1} of the output` : 'the output'}. Your program shows ${show(got)}. Is that right?`, `It should show ${show(w[k])}. Which part of your code makes that line?`);
      }
    } else if (goal.see) add('see', `${typed}Your program showed ${said.length ? `${plural(said.length, 'line')}: ${[...new Set(said)].slice(0, 3).map(show).join(', ')}${new Set(said).size > 3 ? ' and more' : said.length > 2 && new Set(said).size === 1 ? ' every time' : ''}` : 'nothing'}. Compare that with the goal.`);
    else if (goal.draw && res.ops) {
      const N = { clear: ['background', 'backgrounds'], circle: ['circle'], box: ['box', 'boxes'], write: ['text or emoji', 'texts or emoji'], line: ['line'], poly: ['filled shape'], stamp: ['turtle stamp'] }, n = {}; for (const o of res.ops) if (N[o.k]) n[o.k] = (n[o.k] || 0) + 1; const list = Object.entries(n);
      add('draw', list.length ? `Here’s what I see in your picture: ${list.map(([k, c]) => plural(c, ...N[k])).join(', ')}. What’s missing or in the wrong place?` : 'I ran it, and the picture is still empty.');
      const spot = res.ops.find(o => ['circle', 'box', 'write'].includes(o.k)); if (spot) { const [x, y] = spot.k === 'write' ? spot.a.slice(1) : spot.a; if (typeof x === 'number' && typeof y === 'number') out[0].steps.push(`Your first ${N[spot.k][0]} is at x ${Math.round(x)}, y ${Math.round(y)}. Is that where the challenge wants it?`); }
    }
    return out;
  }
  /** Things the challenge names, like `purple`, that aren't in the code yet. */
  function named(code, sol, about) {
    const words = [...about.matchAll(/`([^`]+)`/g)].map(m => m[1].trim()).filter(w => w.length > 1 && !/^<|\( ?\)/.test(w)), has = s => s.toLowerCase().replace(/\s/g, '');
    return [...new Set(words)].filter(w => has(sol).includes(has(w)) && !has(code).includes(has(w))).map(w => ({ id: 'word' + w, steps: [`The challenge talks about \`${w}\`. I can’t find that in your code yet.`] }));
  }
  /** The first line of the answer that they have nothing like. */
  function nextLine(code, sol, kind, f) {
    const mine = clean(code, kind).split('\n').map(tidy).filter(Boolean), lines = clean(sol, kind).split('\n').map(tidy).filter(l => l.length > 3), out = [];
    for (const l of lines) { if (mine.some(m => alike(shape(m), shape(l)) > .72)) continue; const i = lines.indexOf(l); out.push({ id: 'line' + f + l, steps: [`${i ? `After a line like \`${shape(lines[i - 1])}\`` : 'Right at the start'}${inFile(f)}, my version has one like this: \`${shape(l)}\``] }); if (out.length > 3) break; }
    return out;
  }

  const goalsFor = (lang, goals, code) => (lang === 'web' ? WebRun.goals(goals, code) : lang === 'apps' ? AppRun.goals(goals, code) : Runner.goals(goals, lang === 'blocks' ? Blocks.js(code) : code, lang));
  /** Every clue for this code, most urgent first. */
  async function look({ lang, code, start, sol, goals, about = '', hint, oops }) {
    const res = await goalsFor(lang, goals, code), at = res.findIndex(r => !r.ok); if (at < 0) return { done: true, res, clues: [] };
    const fresh = tidy(lang === 'blocks' ? Blocks.js(code) : code) === tidy(lang === 'blocks' ? Blocks.js(start) : start), first = [], then = [], last = [], all = about + ' ' + goals.map(g => g[0]).join(' ');
    const err = res.map(r => r.error).find(Boolean) || null;
    if (lang === 'blocks') { if (err) first.push({ id: 'err' + err.msg, steps: [err.msg] }); first.push(...blockClues(code, sol).filter(c => !/^block/.test(c.id))); then.push(...blockClues(code, sol).filter(c => /^block/.test(c.id))); }
    else {
      const two = split(lang, code), ref = split(lang, sol);
      if (err || oops) {
        const line = err && err.line, text = line ? (lang === 'web' ? two['script.js'] || '' : code).split('\n')[line - 1] || '' : '', kind = lang === 'py' ? 'py' : 'js', best = text.trim().length > 3 ? clean(Object.values(ref).join('\n'), kind).split('\n').filter(l => l.trim()).sort((a, b) => alike(shape(b), shape(text)) - alike(shape(a), shape(text)))[0] : '';
        const msg = err ? err.msg : oops, pairs = lang === 'web' || lang === 'apps' ? [] : brackets(code, kind, '');
        first.push(...(err && /Syntax|EOF|bad input|Unexpected|Invalid|missing \)/i.test(err.raw || '') ? pairs : []), { id: 'err' + msg + text.trim(), steps: [text.trim() ? `The program stops at line ${line}: ${show(text)}. Read it slowly, one sign at a time.` : oops ? 'Something stops the program before it can finish. Look at the red message next to your code.' : 'Something stops the program before it can finish. Press Run and read the message.', msg, best && alike(shape(best), shape(text)) > .45 && tidy(best) !== tidy(text) && `Compare your line with this pattern: \`${shape(best)}\``] });
      }
      for (const f of Object.keys(ref)) {
        const kind = AppRun.kind(f), tell = Object.keys(ref).length > 1 ? f : '', mine = two[f];
        if (mine === undefined) { first.push({ id: 'file' + f, steps: [`Your app needs one more file. What could it be for?`, `Make a new file called \`${f}\`. The button is next to the file names.`] }); continue; }
        const html = kind === 'css' ? (lang === 'apps' ? Object.keys(two).filter(n => /\.html$/.test(n)).map(n => two[n]).join('\n') : two['index.html'] || '') : ''; const made = Object.keys(two).some(n => /\.js$/.test(n) && /createElement|className|classList/.test(two[n]));
        if (kind === 'html') { first.push(...htmlSlips(mine, tell)); then.push(...htmlMissing(mine, ref[f], tell)); }
        else if (kind === 'css') { first.push(...brackets(mine, 'css', tell), ...cssSlips(mine, made ? null : html, tell)); then.push(...cssMissing(mine, ref[f], all, tell)); }
        else if (kind === 'js' || kind === 'py') { if (!err) first.push(...slips(mine, kind, tell)); if (kind === 'js' && tell) first.push(...brackets(mine, 'js', tell)); then.push(...missing(mine, ref[f], kind, tell)); }
        if (kind !== 'json') last.push(...nextLine(mine, ref[f], kind, tell));
      }
      if (lang === 'apps') { for (const n of Object.keys(two).filter(x => /\.html$/.test(x))) for (const p of AppRun.problems(two, n)) first.unshift({ id: 'link' + p.msg, steps: [`One of your links leads nowhere. Look at line ${p.line} of ${p.file}.`, p.msg] }); const j = AppRun.brokenJson(two); if (j) first.unshift({ id: 'json' + j.line, steps: [`Something in ${j.file} isn’t right.`, j.msg] }); }
    }
    const shown = ['js', 'py', 'blocks'].includes(lang) ? output(res[at], goals[at][1]) : [], names = named(lang === 'blocks' ? Blocks.js(code) + JSON.stringify(Blocks.read(code).go) : code, lang === 'blocks' ? JSON.stringify(Blocks.read(sol).go) : sol, about);
    const written = hint ? [{ id: 'hint', steps: [hint] }] : [], late = c => c.late, soon = c => !c.late;
    const near = shown.length && /^out(near|long|short|order)/.test(shown[0].id);
    const clues = [...(fresh ? [] : first.filter(soon)), ...(near ? shown : []), ...(fresh ? written : []), ...then.filter(soon), ...(near ? [] : shown), ...names, ...first.filter(late), ...then.filter(late), ...written, ...last];
    return { done: false, res, at, fresh, clues: clues.map(c => ({ ...c, steps: c.steps.filter(Boolean) })) };
  }
  function split(lang, code) { if (lang === 'web') { const p = splitPage(code), out = { 'index.html': p.html }; if (p.css !== undefined) out['style.css'] = p.css; if (p.js !== undefined) out['script.js'] = p.js; return out; } if (lang === 'apps') return Object.fromEntries(Object.entries(splitFiles(code).files).filter(([n]) => !/(^|\/)\./.test(n))); return { ['main.' + (lang === 'py' ? 'py' : 'js')]: code }; }

  /**
   * Remembers what it said during one challenge. ask(code) gives { title, text, praise, goal, done, out }.
   * A clue that's still true when they ask again goes one step further. Nothing is said twice.
   */
  function session(task) {
    const heard = new Set(), step = {}; let last = null, wasOk = 0, wasCode = null;
    const FIXED = ['Nice, you fixed that!', 'That part works now!', 'Good change!', 'You got that one!'];
    async function ask(code, oops) {
      const r = await look({ ...task, code, oops }), n = r.res.filter(x => x.ok).length, moved = wasCode !== null && code !== wasCode; let praise = '';
      if (r.done) { wasOk = n; wasCode = code; last = null; return { done: true, title: 'It works!', text: 'All the goals are done. Press Run to finish.' }; }
      if (moved && last && !r.clues.some(c => c.id === last)) praise = one(FIXED); if (n > wasOk && wasCode !== null) praise = `Goal done! That’s ${n} of ${r.res.length}.`;
      const still = moved && !praise && last; wasOk = n; wasCode = code;
      // Finish the clue they're working on before starting another one, unless something more urgent broke.
      const urgent = r.clues.findIndex(c => (step[c.id] || 0) < c.steps.length && c.steps.slice(step[c.id] || 0).some(s => !heard.has(s))), now = r.clues.findIndex(c => c.id === last && (step[c.id] || 0) < c.steps.length);
      for (const c of [now >= 0 && !(urgent < now && /^(err|pair|html|css|link|json|loose|file)/.test(r.clues[urgent].id)) ? r.clues[now] : null, ...r.clues].filter(Boolean)) {
        let k = step[c.id] || 0; while (k < c.steps.length && heard.has(c.steps[k])) k++; if (k >= c.steps.length) { step[c.id] = k; continue; }
        const text = c.steps[k]; heard.add(text); step[c.id] = k + 1; const deeper = k > 0 && last === c.id; last = c.id;
        return { title: deeper ? (still ? 'Getting closer' : 'A bit more help') : r.fresh ? 'A place to start' : 'Next hint', text, praise, goal: r.res[r.at].text, count: [n, r.res.length] };
      }
      last = null; return { out: true, title: 'That’s all I can see', praise, text: moved || !heard.size ? 'You’ve had all my hints for this code. Try something new and ask me again, or look at one way to do it.' : 'Nothing changed since my last hint. Try something, even if you’re not sure. You can’t break anything!', goal: r.res[r.at].text, count: [n, r.res.length] };
    }
    return { ask, forget() { heard.clear(); for (const k in step) delete step[k]; last = null; wasOk = 0; wasCode = null; } };
  }
  /** The Help me button and its box. bench: () => the bench. onAsk: runs each time they ask. */
  function button(task, bench, { onAsk, onOut } = {}) {
    const s = session(task), box = h('div', { class: 'tip coach', hidden: true, 'aria-live': 'polite' }); let busy = false, n = 0;
    const b = h('button', { class: 'btn small ghost', async onclick() {
      if (busy) return; busy = true; b.disabled = true; const el = bench(), oops = el.el.querySelector('.oops p'); box.hidden = false; if (!n++) box.replaceChildren(h('p', { class: 'hint' }, 'Looking at your code…'));
      let a; try { a = await s.ask(el.value, oops && ['web', 'apps'].includes(task.lang) ? oops.textContent : ''); } catch (e) { console.error(e); a = { title: 'Hint', text: task.hint || 'Look at the first goal that isn’t ticked. What would make it true?' }; }
      busy = false; b.disabled = false; if (!box.isConnected) return; b.replaceChildren(...withIcons('💡 Another hint')); onAsk && onAsk(a); if (a.out && onOut) onOut();
      const aloud = [a.praise, a.goal && `Goal: ${a.goal}.`, a.text].filter(Boolean).join('\n');
      box.replaceChildren(...[h('div', { class: 'tell-top' }, h('b', {}, a.title), Speak.button(aloud)), a.praise && h('p', { class: 'coach-yes' }, '⭐ ', a.praise), a.goal && h('p', { class: 'hint' }, `Goal ${a.count[0] + 1} of ${a.count[1]}: `, rich(a.goal)), h('p', {}, rich(a.text)), !a.done && h('p', { class: 'hint' }, a.out ? '' : 'Try it, then ask again. I’ll look at what you changed.')].filter(Boolean)); box.scrollIntoView({ block: 'nearest' }); Speak.auto(aloud);
    } }, '💡 Help me');
    return { button: b, box, forget() { s.forget(); n = 0; box.hidden = true; b.replaceChildren(...withIcons('💡 Help me')); } };
  }
  return { look, session, button };
})();
