// Output Rush for HTML + CSS: shows some code and four pictures. Every picture is a real page drawn by the
// browser from its own code, so the right one is exactly what the code on the screen makes.
const PagePics = (() => {
  const COLORS = ['tomato', 'royalblue', 'gold', 'seagreen', 'purple', 'hotpink'], WORDS = ['Pizza', 'Robots', 'Tigers', 'Rockets', 'Pandas', 'Cookies'], PETS = ['cat', 'dog', 'pizza', 'rocket', 'robot', 'cake'];
  const tag = (t, w) => `<${t}>${w}</${t}>`, lines = (...l) => l.filter(Boolean).join('\n'), rule = (s, ...d) => `${s} {\n${d.map(x => `  ${x};\n`).join('')}}`;
  const list = (t, it) => lines(`<${t}>`, ...it.map(x => '  ' + tag('li', x)), `</${t}>`), img = (p, w = 60) => `<img src="${p}.png" alt="${p}" width="${w}">`;
  const boxes = (cs, inner = c => `<div class="${c}"></div>`) => lines('<div class="row">', ...cs.map(c => '  ' + inner(c)), '</div>');
  const same = (html, ...css) => css.map(c => ({ html, css: c })), pages = (...html) => html.map(x => ({ html }));
  /** [[unit, lesson] it needs, maker]. A maker gives four pages. The first is the one whose code is shown. */
  const MAKE = {
    sizes: [[0, 0], () => { const [a, b] = sample(WORDS, 2), f = (x, y) => lines(tag(x, a), tag(y, b)); return shuffle([['h1', 'p'], ['p', 'h1'], ['h1', 'h1'], ['p', 'p']]).map(([x, y]) => ({ html: f(x, y) })); }],
    strong: [[0, 1], () => { const [a, b] = sample(WORDS, 2), s = x => tag('strong', x); return shuffle([`<p>${s(a)} and ${b}</p>`, `<p>${a} and ${s(b)}</p>`, `<p>${s(a + ' and ' + b)}</p>`, `<p>${a} and ${b}</p>`]).map(html => ({ html })); }],
    lists: [[0, 1], () => { const it = sample(WORDS, R(3, 4)); return shuffle([list('ul', it), list('ol', it), list('ul', it.slice(1)), lines(...it.map(x => tag('p', x)))]).map(html => ({ html })); }],
    order: [[0, 2], () => { const w = one(WORDS), p = one(PETS), a = tag('h2', w), b = img(p), c = '<p>Hello!</p>'; return shuffle([[a, b, c], [b, a, c], [a, c, b], [c, b, a]]).map(l => ({ html: lines(...l) })); }],
    press: [[3, 0], () => { const w = one(WORDS); return shuffle([`<a href="more.html">${w}</a>`, tag('button', w), tag('p', w), tag('h1', w)]).map(html => ({ html })); }],
    pics: [[0, 2], () => { const [a, b, c] = sample(PETS, 3); return shuffle([[a, b], [b, a], [a, a], [a, c]]).map(l => ({ html: lines(...l.map(x => img(x))) })); }],
    notes: [[0, 3], () => { const [a, b, c] = sample(WORDS, 3), n = x => `<!-- ${tag('p', x)} -->`, p = x => tag('p', x); return shuffle([[p(a), n(b), p(c)], [p(a), p(b), n(c)], [n(a), p(b), p(c)], [p(a), p(b), p(c)]]).map(l => ({ html: lines(...l) })); }],
    color: [[1, 1], () => { const [a, b] = sample(WORDS, 2), [c, d] = sample(COLORS, 2); return shuffle(same(lines(tag('h1', a), tag('p', b)), rule('h1', `color: ${c}`), rule('p', `color: ${c}`, 'font-weight: bold'), rule('h1', `background: ${c}`), rule('h1', `color: ${d}`))); }],
    back: [[1, 0], () => { const w = one(WORDS), [c, d] = sample(COLORS, 2); return shuffle(same(tag('h1', w), rule('body', `background: ${c}`), rule('h1', `background: ${c}`), rule('h1', `color: ${c}`), rule('body', `background: ${d}`))); }],
    klass: [[1, 2], () => { const it = sample(WORDS, 3), c = one(COLORS), css = rule('.star', `background: ${c}`), f = on => lines(...it.map((x, i) => (on.includes(i) ? `<p class="star">${x}</p>` : tag('p', x)))); return shuffle([[0], [1], [2], [0, 2]]).map(on => ({ html: f(on), css })); }],
    align: [[1, 1], () => same(tag('h2', one(WORDS)), ...shuffle(['left', 'center', 'right']).map(a => rule('h2', `text-align: ${a}`)), rule('h2', 'text-align: center', 'font-size: 50px'))],
    corners: [[1, 3], () => { const c = one(COLORS), f = (...d) => rule('.box', 'width: 90px', 'height: 90px', ...d); return shuffle(same('<div class="box"></div>', f(`background: ${c}`), f(`background: ${c}`, 'border-radius: 50%'), f(`border: 6px solid ${c}`), f(`border: 6px solid ${c}`, 'border-radius: 50%'))); }],
    space: [[1, 3], () => { const c = one(COLORS), f = (...d) => rule('p', `background: ${c}`, ...d); return shuffle(same(tag('p', one(WORDS)), f('padding: 30px'), f('margin: 40px'), f('padding: 5px'), f('padding: 30px', 'border: 5px solid black'))); }],
    size: [[1, 2], () => { const [a, b] = sample(WORDS, 2), f = (x, y) => lines(rule('.a', `font-size: ${x}px`), rule('.b', `font-size: ${y}px`)); return shuffle(same(`<p class="a">${a}</p>\n<p class="b">${b}</p>`, f(40, 14), f(14, 40), f(40, 40), f(14, 14))); }],
    flex: [[2, 0], () => { const cs = sample(COLORS, 3), base = lines('.row div {', '  width: 40px;', '  height: 40px;', '  background: ' + cs[0] + ';', '}'), html = boxes(['a', 'b', 'c'], () => '<div></div>'), f = (...d) => lines(rule('.row', ...d), base); return shuffle(same(html, f('display: flex', 'gap: 10px'), f('display: flex', 'gap: 10px', 'justify-content: center'), f('display: grid', 'gap: 10px'), f('display: flex', 'gap: 40px'))); }],
    grid: [[2, 1], () => { const c = one(COLORS), base = rule('.row div', 'height: 18px', `background: ${c}`), html = boxes([1, 2, 3, 4, 5, 6], () => '<div></div>'), f = n => lines(rule('.row', 'display: grid', 'gap: 8px', `grid-template-columns: repeat(${n}, 1fr)`), base); return shuffle(same(html, f(1), f(2), f(3), f(6))); }],
    turn: [[2, 2], () => { const c = one(COLORS), f = d => rule('.box', 'width: 70px', 'height: 70px', 'margin: 35px', `background: ${c}`, ...d); return shuffle(same('<div class="box"></div>', f(['transform: rotate(45deg)']), f(['transform: scale(1.7)']), f(['border-radius: 50%']), f(['opacity: 0.3']))); }],
    form: [[3, 3], () => { const w = one(['Go', 'Add', 'Save']), i = '<input placeholder="Name">', b = tag('button', w); return shuffle([[i, b], [b, i], [i], [b, b]]).map(l => ({ html: lines(tag('h2', 'Hi!'), ...l) })); }],
  };
  const can = () => Object.keys(MAKE).filter(k => { const [n, l] = MAKE[k][0]; return learnt(unitsOf('web')[n], l); });
  /** A question from the lessons they've learned, and not the same kind twice in a row. */
  function make(not, only) {
    const l = can(), name = only || one(l.length > 1 ? l.filter(k => k !== not) : l), all = MAKE[name][1]();
    return { name, code: all[0], options: shuffle(all.map((p, i) => ({ p, right: !i }))) };
  }
  const doc = p => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><style>html { overflow: hidden; } ${p.css || ''}</style></head><body>${WebRun.pics(p.html)}</body></html>`;
  /** Shows the code and the pictures. done(1 or 0) runs once. */
  function ask(q, box, done) {
    const els = q.options.map((o, i) => { const f = h('iframe', { sandbox: '', tabindex: '-1', 'aria-hidden': 'true', scrolling: 'no' }); f.srcdoc = doc(o.p); return h('button', { class: 'opt page-pic', 'aria-label': `Picture ${i + 1}`, onclick() {
      els.forEach((b, k) => { b.disabled = true; if (q.options[k].right) b.classList.add('good'); }); if (!o.right) this.classList.add('bad'); done(o.right ? 1 : 0);
    } }, h('span', {}, f)); });
    box.append(h('div', { class: 'pics-ask' }, codeView(joinPage(q.code), 'web'), h('div', { class: 'opts two' }, els)));
    els.forEach(b => { const s = b.firstChild; s.firstChild.style.transform = `scale(${s.clientWidth / 250})`; }); // every picture is a 250 by 185 page, made to fit
  }
  return { ready: () => can().length > 0, make, ask, names: Object.keys(MAKE) };
})();
