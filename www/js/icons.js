// Turns emoji in the app's own text into icons (data/icons.js), so they look the same on every device. h() in util.js does
// it for every text it's given. A learner's code and output keep their real emoji: wrap those in raw(), or put them in <code> or <pre>.
const EMOJI = /(?:[◀▶▲▼]|\p{Extended_Pictographic})(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?|\p{Emoji_Modifier})*/gu;
const iconOf = e => ICONS[e.replace(/\uFE0F/g, '')];
const iconBox = color => (color ? '0 0 256 256' : '-3 -3 106 106');
/** The icon for an emoji, as an element. Null if there isn't one. */
function icon(e) {
  const i = iconOf(e); if (!i) return null; const box = document.createElement('template'), [name, color] = i;
  box.innerHTML = `<svg class="i${color ? '' : ' pic'}" viewBox="${iconBox(color)}" aria-hidden="true" data-e="${e}"${color ? ` style="--c:${color}"` : ''}>${color ? GLYPHS[name] : ART[name]}</svg>`;
  return box.content.firstChild;
}
/** Text that stays as it is. */
const raw = text => document.createTextNode(text ?? '');
/** Text with its emoji turned into icons: a list to put in an element. */
function withIcons(text) {
  if (typeof text !== 'string' || !/[^\x00-\u2190]/.test(text)) return [text]; const out = []; let at = 0;
  for (const m of text.matchAll(EMOJI)) { const i = icon(m[0]); if (!i) continue; if (m.index > at) out.push(text.slice(at, m.index)); out.push(i); at = m.index + m[0].length; }
  if (at < text.length) out.push(text.slice(at)); return out;
}
/** Changes what an element says, icons and all. */
const setText = (el, text) => el.replaceChildren(...withIcons(text));

/** The same icons for drawing on a canvas. They load right away, but not at once: ready runs when this one can be drawn. */
const iconImages = {};
function iconImage(e, ready) {
  const i = iconOf(e); if (!i) return null; const [name, color] = i;
  const img = iconImages[e] ||= Object.assign(new Image(), { src: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="${iconBox(color)}" fill="#17213b"><style>.t{fill:${color || '#fff'}}</style>${color ? GLYPHS[name] : ART[name]}</svg>`) });
  if (img.complete && img.naturalWidth) return img; if (ready) img.addEventListener('load', ready, { once: true }); return null;
}
/** Draws one with its middle at x, y. */
function drawIcon(c, e, x, y, size, ready) { const img = iconImage(e, ready); if (img) c.drawImage(img, x - size / 2, y - size / 2, size, size); }
