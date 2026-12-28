// Share links. The whole project is squeezed into the link itself, after a #, and browsers never send
// that part to a server. So nothing is uploaded and there's no public list of projects to look after.
// A link holds the project's name, its language and its code. It doesn't say who made it.
// What's in a link was written by someone else: it's cleaned like any saved program, and it only runs in
// the same sealed frames as a learner's own code (no accounts, no saves, no internet, no other pages).
const Share = (() => {
  const MARK = { 1: 'squeezed', 0: 'plain' };
  const to64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const from64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const LIMIT = Merge.MAX_CODE * 4 + 2000; // bytes. A tiny link could unpack into something huge
  async function pour(stream) { const parts = [], r = stream.getReader(); let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > LIMIT) { r.cancel().catch(() => {}); throw new Error('too big'); } parts.push(value); } const out = new Uint8Array(n); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; }
  async function pack({ name, lang, code }) {
    const bytes = new TextEncoder().encode(JSON.stringify([lang, name, code])); if (!window.CompressionStream) return '0' + to64(bytes);
    return '1' + to64(await pour(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))));
  }
  /** Gives back { name, lang, code }, or null if the link is broken. */
  async function unpack(text) {
    try {
      if (!MARK[text[0]] || text.length > LIMIT * 1.4) return null; let bytes = from64(text.slice(1)); if (text[0] === '1') bytes = await pour(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')));
      const [lang, name, code] = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); if (typeof code !== 'string' || typeof name !== 'string' || !courseById(lang) || code.length > Merge.MAX_CODE) return null;
      const p = Merge.clean({ id: 'aaaaaaaa', progs: { shared: { n: name, c: code, l: lang, t: 1 } } }).progs.shared; return { name: p.n, lang: p.l, code: p.c };
    } catch (_) { return null; }
  }
  const page = data => (Route.web ? `${location.origin}${Route.root}?/share#${data}` : `${location.href.split('#')[0]}#share/${data}`);
  /** Hidden files, like the step a guided project has reached, stay home. */
  const tidy = p => { if (p.lang !== 'apps') return p; const { files, open } = splitFiles(p.code), out = Object.fromEntries(Object.entries(files).filter(([n]) => !/(^|\/)\./.test(n))); return { ...p, code: joinFiles(out, out[open] === undefined ? Object.keys(out)[0] : open) }; };
  const link = async p => page(await pack(tidy(p)));
  return { pack, unpack, link };
})();

async function shareDialog(p) {
  if (p.code.length > Merge.MAX_CODE) return toast('This project is too long to share.', '📦');
  let url; try { url = await Share.link(p); } catch (_) { return toast('I couldn’t make a link. Try again.', '🔗'); }
  const box = h('input', { class: 'field share-link', readonly: true, value: url, 'aria-label': 'Your link', onfocus() { this.select(); } });
  const copy = h('button', { class: 'btn', async onclick() { try { await navigator.clipboard.writeText(url); } catch (_) { box.focus(); box.select(); if (!document.execCommand('copy')) return toast('Press Ctrl + C to copy it.', '📋'); } copy.textContent = '✓ Copied!'; Sound.play('pop'); setTimeout(() => { copy.textContent = '📋 Copy the link'; }, 2500); } }, '📋 Copy the link');
  await dialog(`Share ${p.name}`, h('div', { class: 'share' }, h('p', {}, 'Anyone with this link can play your project and make a copy of their own. Yours won’t change.'), box, h('div', { class: 'row wrap' }, copy, navigator.share && h('button', { class: 'btn ghost', onclick: () => navigator.share({ title: p.name, url }).catch(() => {}) }, 'Send it…')),
    h('ul', { class: 'share-notes' }, h('li', {}, 'Make sure there’s no real name, school, address or password in your project.'), h('li', {}, 'The link holds the project as it is now. If you change it, share it again.'), !Route.web && h('li', {}, 'You opened Coducation from a folder, so this link only works on this computer.'), url.length > 2000 && h('li', {}, 'It’s a long link. If an app cuts it off, send it by email instead.'))), [{ label: 'Close', value: true, kind: 'ghost' }]);
}

/** What someone sees when they open a link. They don't need an account to play. */
function sharedPage(page) {
  const data = Route.web ? location.hash.slice(1) : location.hash.replace(/^#share\/?/, ''), box = h('div', { class: 'program shared' }, h('p', { class: 'hint center' }, 'Opening the project…')); let bench = null, gone = false;
  const home = () => { App.go('home'); };
  Share.unpack(data).then(p => {
    if (gone) return; if (!p) { box.replaceChildren(h('div', { class: 'center' }, bitsy('oops', 'huge'), h('h1', {}, 'This link doesn’t work'), h('p', {}, 'Part of it may be missing. Ask for the link again, and copy all of it.'), h('button', { class: 'btn', onclick: home }, 'Go to Coducation'))); return; }
    const see = h('button', { class: 'btn small ghost', 'aria-expanded': 'false', onclick() { const on = box.classList.toggle('show-code'); see.setAttribute('aria-expanded', String(on)); see.textContent = on ? '🙈 Hide the inside' : '🔍 Look inside'; dispatchEvent(new Event('resize')); } }, '🔍 Look inside');
    bench = createBench({ code: p.code, lang: p.lang });
    const copy = h('button', { class: 'btn', onclick() { Store.write('gift', { ...p, code: bench.value }); if (!Sync.user) toast('Make an account or sign in, and your copy will be waiting in Build.', '🎁'); if (!claimGift()) App.go('home'); } }, '✨ Make my own copy');
    box.replaceChildren(h('div', { class: 'share-top' }, h('span', { class: 'e' }, courseById(p.lang).e), h('div', {}, h('small', {}, `Someone shared a ${courseById(p.lang).n} project with you`), h('h1', {}, p.name))), bench.el, h('div', { class: 'row wrap' }, see, copy, h('button', { class: 'btn ghost', onclick: home }, '🏠 Coducation')),
      h('p', { class: 'hint center' }, 'Someone made this with Coducation. Never type your real name, address or a password into it.'));
  });
  page.after(() => () => { gone = true; if (bench) bench.destroy(); });
  return box;
}
/** Saves the copy they asked for, once there's a player to give it to. */
function claimGift() {
  const g = Store.read('gift'); if (!g || !Sync.user || !Store.me()) return false; Store.write('gift', null);
  const id = Store.newId(); if (!Store.saveProgram(id, g.name, g.code, g.lang)) { toast('You have a lot of programs! Delete one first, then open the link again.', '📦'); return false; }
  toast('Your copy is in Build. Change anything you like!', '✨'); if (Store.placed.length || openAll()) App.go('program/' + id); return true;
}
