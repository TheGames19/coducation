// Turns a learner's app into a .zip they can keep, open or put online.
const Zip = (() => {
  const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = 0xffffffff; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  /** files: { name: text or bytes }. Nothing is squeezed smaller, which keeps this short. */
  function make(files) {
    const parts = [], list = [], d = new Date(), time = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, date = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate(); let at = 0, listed = 0;
    const nums = (...v) => { const out = []; for (const [n, size] of v) for (let i = 0; i < size; i++) out.push(Math.floor(n / 2 ** (8 * i)) & 255); return new Uint8Array(out); };
    for (const [name, data] of Object.entries(files)) {
      const n = new TextEncoder().encode(name), b = typeof data === 'string' ? new TextEncoder().encode(data) : data;
      const about = [[20, 2], [0x800, 2], [0, 2], [time, 2], [date, 2], [crc(b), 4], [b.length, 4], [b.length, 4], [n.length, 2], [0, 2]];
      const head = nums([0x04034b50, 4], ...about); parts.push(head, n, b);
      const row = nums([0x02014b50, 4], [20, 2], ...about, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]); list.push(row, n); listed += row.length + n.length; at += head.length + n.length + b.length;
    }
    const count = Object.keys(files).length;
    return new Blob([...parts, ...list, nums([0x06054b50, 4], [0, 2], [0, 2], [count, 2], [count, 2], [listed, 4], [at, 4], [0, 2])], { type: 'application/zip' });
  }
  /** Pictures like cat.png come with Coducation, so an app that shows one needs its own copy to work anywhere else. */
  async function pictures(files) {
    const out = {};
    for (const page in files) if (AppRun.kind(page) === 'html') for (const m of files[page].matchAll(/<img\b[^>]*?\bsrc\s*=\s*["']?([\w./-]+\.(?:png|jpg|jpeg|gif|svg))/gi)) {
      const to = AppRun.path(m[1], page), src = WebRun.picture(m[1]); if (!src || out[to]) continue;
      try {
        const img = new Image(); img.src = src; await img.decode(); const c = h('canvas', { width: 240, height: 240 }); c.getContext('2d').drawImage(img, 0, 0, 240, 240);
        out[to] = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer());
      } catch (_) { /* the app still works, without this picture */ }
    }
    return out;
  }
  function howTo(files) {
    const needs = Object.entries(files).some(([n, c]) => (AppRun.kind(n) === 'html' && /type\s*=\s*["']?module/i.test(c)) || (AppRun.kind(n) === 'js' && /\bfetch\s*\(/.test(c)));
    return `How to open your app\r\n\r\n1. Unzip this folder first. An app can't run from inside a zip.\r\n` + (needs
      ? `2. This app uses modules or fetch, and browsers only allow those on a web server.\r\n   A double click on index.html won't be enough. In the editor VS Code, get the\r\n   free extension "Live Server", then right-click index.html and choose\r\n   "Open with Live Server".\r\n`
      : `2. Double click index.html. It opens in your browser.\r\n`) + `\r\nTo put it online, upload every file to a web host (ask a grown-up to help).\r\nKeep the names and the folders the same.\r\n`;
  }
  async function download(name, files) {
    const safe = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'my-app', real = Object.fromEntries(Object.entries(files).filter(([n]) => !/(^|\/)\./.test(n)));
    const all = { ...real, ...await pictures(real), 'how-to-open.txt': howTo(real) };
    const url = URL.createObjectURL(make(Object.fromEntries(Object.entries(all).map(([n, c]) => [`${safe}/${n}`, c])))), a = h('a', { href: url, download: safe + '.zip' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000); toast('Your app is in your downloads!', '⬇️');
  }
  return { make, pictures, howTo, download };
})();
