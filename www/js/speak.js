// Reads things aloud with the browser's own voices, so it costs nothing. It picks the liveliest woman's voice it
// can find. The best ones are online (the browser sends them the words to say). Offline it uses one on the device.
// Speak.button(text) makes a 🔊 button. Speak.auto(text) reads by itself, if the player switched that on (You page).
const Speak = (() => {
  const synth = window.speechSynthesis, ok = !!(synth && window.SpeechSynthesisUtterance), RATES = { slow: .75, normal: .95, fast: 1.2 };
  let auto = Store.read('readAuto', false), rate = Store.read('readRate', 'normal'), voice = Store.read('readVoice', ''), now = null; // now: { btn, parts } while it's talking

  // How code sounds. Only what a person would say: "console dot log", not every bracket.
  const MARKS = [['===', 'three equals signs'], ['!==', 'not equal to'], ['==', 'two equals signs'], ['!=', 'not equal to'], ['>=', 'greater than or equal to'], ['<=', 'less than or equal to'], ['=>', 'arrow'], ['+=', 'plus equals'], ['-=', 'minus equals'], ['*=', 'times equals'], ['++', 'plus plus'], ['&&', 'two and signs'], ['||', 'two upright lines'], ['??', 'two question marks'], ['//', 'slash slash'], ['../', 'dot dot slash'], ['./', 'dot slash'], ['${', 'dollar sign, curly bracket'],
    ['+', 'plus'], ['*', 'star'], ['/', 'slash'], ['%', 'percent sign'], ['=', 'equals'], ['<', 'less than'], ['>', 'greater than'], ['#', 'hash'], ['!', 'exclamation mark'], ['.', 'dot'], ['_', 'underscore'], ['@', 'at'], ['$', 'dollar sign'], ['-', 'minus']];
  const QUIET = { '{': 'curly bracket', '}': 'curly bracket', '(': 'round bracket', ')': 'round bracket', '[': 'square bracket', ']': 'square bracket', ';': 'semicolon', ':': 'colon', ',': 'comma', '"': 'quote', '|': 'upright line', '&': 'and sign' }; // only said when there's nothing else
  function code(c) {
    const bare = !/[\p{L}\p{N}]/u.test(c);
    c = c.replace(/<!--[\s\S]*?-->/g, ' comment ').replace(/<!DOCTYPE html>/i, ' doctype html ').replace(/<\/([\w-]+)>/g, ' closing $1 tag ').replace(/<([a-z][\w-]*)([^<>]*)>/gi, ' $1 tag $2 ');
    if (!bare) c = c.replace(/ \* /g, ' times ').replace(/ \/ /g, ' divided by ');
    if (bare) c = c.replace(/\(\s*\)/g, ' round brackets ').replace(/\[\s*\]/g, ' square brackets ').replace(/\{\s*\}/g, ' curly brackets ').replace(/""/g, ' two quotes ');
    c = c.replace(/([\p{L}\p{N}])-(?=\p{L})/gu, '$1 ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/__(\w+?)__/g, ' $1 '); // font-size, fontSize, __init__
    for (const [m, say] of MARKS) c = c.split(m).join(` ${say} `);
    return c.replace(/[{}()[\];:,"|&]/g, m => (bare ? ` ${QUIET[m]} ` : ' ')).replace(/[`\\']/g, ' ');
  }
  /** Symbols standing alone in a sentence, like "= means the same". */
  const LONE = { '=': 'equals sign', '<': 'less than sign', '>': 'greater than sign', '*': 'star', '×': 'times', '+': 'plus', '/': 'slash', '−': 'minus' };
  const plain = p => p.replace(/(\d) \* (?=\d)/g, '$1 times ').replace(/\{ \}/g, 'curly brackets').replace(/\( \)/g, 'round brackets').replace(/\[ \]/g, 'square brackets').replace(/(^|\s)([=<>*×+/−])(?=[\s.,?!]|$)/g, (_, a, m) => a + LONE[m]).replace(/[{}<>|*=]/g, ' ');
  /** Turns our text (with `code`, **bold** and emoji) into words to say. */
  const words = t => String(t).split(/(`[^`]+`)/).map(p => (p[0] === '`' && p.length > 2 ? code(p.slice(1, -1)) : plain(p.replace(/\*\*/g, '')))).join('')
    .replace(/(\d)\s*×\s*/g, '$1 times ').replace(/(\d)\s*÷\s*/g, '$1 divided by ').replace(/−(?=\d)/g, 'minus ').replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, ' ').replace(/[“”]/g, '"').replace(/[ \t]+/g, ' ').replace(/ ([.,!?])/g, '$1').trim();
  /** Short pieces, because some browsers go quiet in the middle of long ones. */
  const pieces = t => t.split(/\n+|(?<=[.!?…]["”’)]?)\s+/).map(x => x.trim()).filter(x => /[\p{L}\p{N}]/u.test(x));

  // Voices don't say if they're good or whose they are, so go by their names.
  const BEST = ['Ava', 'Emma', 'Jenny', 'Aria', 'Michelle', 'Sonia', 'Libby', 'Natasha', 'Clara'];
  const WOMEN = /\b(Ava|Emma|Jenny|Aria|Michelle|Ana|Sonia|Libby|Maisie|Natasha|Clara|Emily|Molly|Leah|Luna|Rosa|Neerja|Imani|Asilia|Ezinne|Yan|Zira|Hazel|Susan|Catherine|Linda|Heera|Samantha|Allison|Zoe|Nora|Serena|Kate|Karen|Moira|Tessa|Fiona|Victoria|Female|Google US English)/i;
  const MEN = /\b(David|Mark|Guy|Andrew|Brian|Christopher|Eric|Roger|Steffan|Ryan|Thomas|George|James|Richard|Ravi|Liam|William|Connor|Mitchell|Luke|Sam|Wayne|Abeo|Prabhat|Chilemba|Elimu|Daniel|Alex|Fred|Tom|Aaron|Arthur|Gordon|Rishi|Ralph|Albert|Junior|Male)\b/i;
  const odd = /\b(Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Kathy|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;
  function score(v) {
    const best = BEST.findIndex(n => new RegExp('\\b' + n).test(v.name));
    return (/natural|neural|premium/i.test(v.name) ? 60 : /enhanced|google/i.test(v.name) ? 35 : 0) + (MEN.test(v.name) && !/female/i.test(v.name) ? -100 : WOMEN.test(v.name) ? 40 : 0) + (best < 0 ? 0 : 12 - best) + (/^en[-_]US/i.test(v.lang) ? 8 : /^en[-_]GB/i.test(v.lang) ? 4 : 0) - (/multilingual/i.test(v.name) ? 1 : 0) - (odd.test(v.name) ? 200 : 0);
  }
  const voices = () => synth.getVoices().filter(v => /^en\b/i.test(v.lang.replace('_', '-'))).map((v, i) => [v, score(v), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
  /** The voice they picked, or the best one. here: only voices on this device, for when there's no internet. */
  const pick = here => { const l = voices().filter(v => v.localService || !here && navigator.onLine !== false); return l.find(v => v.voiceURI === voice) || l[0] || null; };
  /** A little up and down, like a person: questions rise, cheers are bright, and the rest changes a bit each time. */
  const tone = (t, i) => (/\?["”’)]*$/.test(t) ? 1.16 : /!["”’)]*$/.test(t) ? 1.12 : [1.04, .98, 1.07, 1][i % 4]);

  const face = (btn, on) => { btn.classList.toggle('on', on); btn.setAttribute('aria-label', on ? 'Stop reading' : 'Read aloud'); btn.title = on ? 'Stop reading' : 'Read aloud'; btn.textContent = on ? '⏹️' : '🔊'; };
  function stop() { if (!ok) return; const was = now; now = null; if (was) { if (was.btn) face(was.btn, false); synth.cancel(); } }
  function say(text, btn) {
    if (!ok) return; stop(); let v = pick(); const me = now = { btn, parts: pieces(words(text)) };
    if (!me.parts.length) { now = null; return; }
    if (btn) face(btn, true);
    let i = 0; const next = () => {
      if (now !== me) return; if (i >= me.parts.length || (btn && !btn.isConnected)) return stop();
      const part = me.parts[i], u = me.u = new SpeechSynthesisUtterance(part); u.pitch = tone(part, i++); u.lang = v ? v.lang : 'en-US'; if (v) u.voice = v; u.rate = RATES[rate] || 1;
      // An online voice that fails, or stays quiet, hands over to one on the device.
      let over = false; const here = () => { if (over || now !== me || !v || v.localService) return false; const w = pick(true); if (!w) return false; over = true; clearTimeout(quiet); v = w; i--; synth.cancel(); setTimeout(next, 0); return true; }, quiet = v && !v.localService ? setTimeout(here, 5000) : 0;
      u.onstart = () => clearTimeout(quiet); u.onend = () => { clearTimeout(quiet); if (!over) { over = true; next(); } };
      u.onerror = e => { clearTimeout(quiet); if (over || now !== me || here()) return; stop(); if (btn && !/interrupted|canceled/.test(e.error)) toast(e.error === 'not-allowed' ? 'Tap the button once more to hear it.' : 'This device can’t read aloud right now.', '🔇'); };
      synth.speak(u);
    };
    next();
  }
  /** text can be a function, for things that change. Gives back null if the browser can't talk, and h() skips that. */
  function button(text, cls = '') {
    if (!ok) return null;
    const btn = h('button', { type: 'button', class: 'say ' + cls, onclick(e) { e.stopPropagation(); if (now && now.btn === btn) stop(); else say(typeof text === 'function' ? text() : text, btn); } }); face(btn, false); return btn;
  }
  if (ok) { synth.getVoices(); addEventListener('pagehide', stop); } // asking once makes the browser load its voices
  return { ok, say, stop, button, words, pieces, voices, auto: t => { if (auto) say(t); }, get on() { return auto; }, set on(v) { auto = v; Store.write('readAuto', v); if (!v) stop(); }, get rate() { return rate; }, set rate(v) { rate = v; Store.write('readRate', v); }, get voice() { return voice; }, set voice(v) { voice = v; Store.write('readVoice', v); } };
})();
