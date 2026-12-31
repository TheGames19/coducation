// Small helpers used everywhere.
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Builds an element. Text is always added as text, never as HTML. Emoji in it turn into icons (icons.js), but not in code. */
const PLAIN = /^(code|pre|textarea|option|title)$/;
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v; // only for our own SVG
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  const list = kids.flat(4).filter(x => x != null && x !== false); el.append(...(PLAIN.test(tag) ? list : list.flatMap(withIcons)));
  return el;
}
function s(tag, attrs, ...kids) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) el.setAttribute(k, v);
  el.append(...kids.filter(Boolean));
  return el;
}
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const sample = (list, n) => shuffle(list).slice(0, n);
const one = list => list[Math.floor(Math.random() * list.length)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wait = ms => new Promise(r => setTimeout(r, ms));
const plural = (n, word, many) => `${n.toLocaleString('en-US')} ${n === 1 ? word : many || word + 's'}`;
/** A short, stable id for a piece of text (names a hand-written question in saves). */
function hash(text) {
  let x = 5381;
  for (let i = 0; i < text.length; i++) x = ((x * 33) ^ text.charCodeAt(i)) >>> 0;
  return x.toString(36);
}
/** Loads a big library the first time it's needed (js/lib/NAME.js). */
const libs = {};
function loadLib(name) {
  return libs[name] = libs[name] || new Promise((ok, no) => { const el = h('script', { src: `js/lib/${name}.js` }); el.onload = ok; el.onerror = () => { delete libs[name]; el.remove(); no(new Error('no ' + name)); }; document.head.append(el); });
}
function toast(msg, emoji) {
  const t = h('div', { class: 'toast' }, emoji && h('span', { class: 'toast-e' }, emoji), msg);
  document.getElementById('toasts').append(t);
  setTimeout(() => t.classList.add('out'), 3200);
  setTimeout(() => t.remove(), 3700);
}
/** A pop-up. Resolves with the value of the button pressed (null if closed). */
/** side: something small beside the title, like a 🔊 button. */
function dialog(title, body, buttons = [{ label: 'OK', value: true }], side = null) {
  return new Promise(resolve => {
    const d = h('dialog', { class: 'pop', 'aria-label': title || 'Details' },
      title && (side ? h('div', { class: 'tell-top pop-top' }, h('h2', {}, title), side) : h('h2', {}, title)), body,
      h('div', { class: 'pop-btns' }, buttons.map(b => h('button', { class: 'btn ' + (b.kind || ''), onclick: () => { d.returnValue = ''; done(b.value); } }, b.label))));
    const done = v => { resolve(v); d.close(); d.remove(); if (d.querySelector('.say.on')) Speak.stop(); };
    d.addEventListener('cancel', e => { e.preventDefault(); done(null); });
    // With a finger, the tap that opened this can also "click" it. Only count a click that began in here (keys have detail 0).
    let began = false; d.addEventListener('pointerdown', () => { began = true; }, true); d.addEventListener('click', e => { if (e.detail && !began) { e.stopPropagation(); e.preventDefault(); } }, true);
    d.addEventListener('click', e => { if (e.target === d && began) done(null); });
    document.body.append(d);
    d.showModal();
  });
}
/** On a phone, a program's output is below the code: go to it when Run is pressed. Says whether it did. */
function showOutput(bench) {
  if (innerWidth > 759 || !bench.closest('.program, .quest')) return false;
  bench.querySelector('.bench-out').scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' }); return true;
}
/** A phone's keyboard slides over the page. While it's up, tell the CSS which part of the screen still shows, so pop-ups stay above it. */
if (window.visualViewport) {
  const v = visualViewport, root = document.documentElement, fit = () => {
    root.classList.toggle('keys-up', innerHeight - v.height * v.scale > 120); root.style.setProperty('--see-top', v.offsetTop + 'px'); root.style.setProperty('--see-height', v.height + 'px');
  };
  v.addEventListener('resize', fit); v.addEventListener('scroll', fit); fit();
}
/** Byte, the little computer who guides you. mood: happy | wow | oops */
function byteFace(mood = 'happy', cls = '') {
  const mouth = { happy: '<path d="M43 57q9 9 18 0" fill="none" stroke="#6fe3ff" stroke-width="4" stroke-linecap="round"/>', wow: '<path d="M43 55h18q-1 12-9 12t-9-12z" fill="#6fe3ff"/>', oops: '<circle cx="52" cy="61" r="4.500" fill="none" stroke="#6fe3ff" stroke-width="3.500"/>' }[mood];
  return h('span', { class: 'globby ' + cls, 'aria-hidden': 'true', html: `<svg viewBox="0 0 104 104">
    <path d="M52 16V8" stroke="#0b57d0" stroke-width="5" stroke-linecap="round"/><circle cx="52" cy="7" r="5.500" fill="#8ec5ff" stroke="#0b57d0" stroke-width="3"/>
    <rect x="6" y="15" width="92" height="68" rx="16" fill="#fff" stroke="#0b57d0" stroke-width="5"/><rect x="16" y="25" width="72" height="48" rx="9" fill="#10244d"/>
    <g class="eyes"><rect x="31" y="37" width="10" height="13" rx="3" fill="#6fe3ff"/><rect x="63" y="37" width="10" height="13" rx="3" fill="#6fe3ff"/></g>${mouth}
    <path d="M36 85h32l5 12H31z" fill="#8ec5ff" stroke="#0b57d0" stroke-width="4" stroke-linejoin="round"/></svg>` });
}
