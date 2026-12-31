// Runs a list of questions on the stage, one at a time.
// Each renderer calls done(score 0..1) once. After a miss, q.reveal shows the right answer. The question then comes back
// at the end, a bit different (see twist.js). Only the starting quiz doesn't reveal anything.
// q.easier is how many wrong choices to take away: that helps after a second miss.
const Quiz = (() => {
  const OK = .999;
  const button = (label, onclick, cls = '') => h('button', { class: 'btn ' + cls, onclick }, label);

  const render = {
    choice(q, body, done) {
      if (q.c) body.append(codeView(q.c, q.lang));
      body.append(optionGrid(q, done));
    },
    bug(q, body, done) {
      const lines = q.c.split('\n'), kind = isWeb(q.lang) ? webKind(q.c) : q.lang, els = lines.map((l, i) => h('button', { class: 'bug-line', 'aria-label': `Line ${i + 1}: ${l}`, onclick() {
        const good = i + 1 === q.line; els.forEach((b, x) => { b.disabled = true; if (x + 1 === q.line && (good || q.reveal)) b.classList.add('good'); }); if (!good) this.classList.add('bad');
        if (good || q.reveal) els[q.line - 1].after(h('div', { class: 'bug-fix' }, h('small', {}, 'Fixed: '), h('code', {}, colorCode(q.fix, kind)))); done(good ? 1 : 0);
      } }, h('i', {}, i + 1), h('code', {}, colorCode(l, kind))));
      takeAway(els.filter((_, i) => i + 1 !== q.line), q.easier);
      body.append(h('div', { class: 'bug-box' }, els));
    },
    order(q, body, done) {
      const right = q.items.map(i => i.label);
      const pool = shuffle(q.items); let picked = [], over = false, won = false;
      const fixed = []; for (const r of right.slice(0, Math.min(q.easier || 0, right.length - 2))) fixed.push(pool.find(p => p.label === r && !fixed.includes(p))); picked = [...fixed];
      const slots = h('ol', { class: 'slots' }), tray = h('div', { class: 'chips' });
      const go = button('Check', () => { over = true; go.remove(); won = picked.every((p, i) => p.label === right[i]); draw(); done(picked.filter((p, i) => p.label === right[i]).length / right.length); });
      const face = t => (q.lang === 'blocks' && /^say /.test(t) ? Blocks.view([['say', t.slice(4)]], false) : t);
      const draw = () => {
        slots.replaceChildren(...right.map((r, i) => {
          const p = picked[i], cls = !over ? '' : won ? 'good' : !q.reveal ? 'bad' : p.label === r ? 'good' : 'bad';
          return h('li', {}, p ? h('button', { class: 'opt mono ' + cls, disabled: over || fixed.includes(p), onclick() { picked = picked.filter(x => x !== p); Sound.play('tap'); draw(); } }, face(p.label), over && p.note && h('small', {}, p.note)) : h('span', { class: 'empty' }));
        }));
        tray.replaceChildren(...pool.filter(p => !picked.includes(p)).map(p => h('button', { class: 'opt mono', onclick() { picked.push(p); Sound.play('pop'); draw(); } }, face(p.label))));
        go.disabled = picked.length < right.length;
        if (over && !won && q.reveal) tray.replaceChildren(h('div', { class: 'answer-line' }, 'Right order:', codeView(right.join('\n'), q.lang === 'blocks' ? 'none' : q.lang)));
      };
      draw();
      body.append(h('p', { class: 'hint' }, 'Tap them in order. Tap again to take one back.'), slots, tray, go);
    },
  };
  const codey = (t, lang) => lang !== 'blocks' && (/[;(){}=[\]]|^[^\w\s]+$|<\/?\w/.test(t) || (lang === 'py' && /^\s*(if|for|while|def|import|print)\b.*[:\w]$/.test(t) && /:$|^import/.test(t)) || (isWeb(lang) && /^[.#@]?[\w-]+: |^[.#][\w-]+$/.test(t)));
  /** Shows an answer the way the program would: one message on each line. */
  const output = t => (/^(nothing|An error)$/.test(t) ? h('em', {}, t) : t.split(' then ').map(l => h('span', { class: 'out-line' }, l)));
  const label = (o, q) => (Array.isArray(o.label) ? Blocks.view(o.label, false) : codey(o.label, q.lang) ? h('code', {}, colorCode(o.label, q.lang)) : q.run ? output(o.label) : o.label);
  function optionGrid(q, done) {
    const els = q.options.map(o => h('button', { class: 'opt' + (codey(o.label, q.lang) ? ' mono' : ''), onclick() {
      els.forEach((el, x) => { el.disabled = true; if (q.options[x].right && (o.right || q.reveal)) el.classList.add('good'); });
      if (!o.right) this.classList.add('bad');
      done(o.right ? 1 : 0);
    } }, label(o, q)));
    takeAway(els.filter((_, i) => !q.options[i].right), q.easier);
    return h('div', { class: 'opts' }, els);
  }
  /** Crosses out n wrong choices, but always leaves one to be wrong with. */
  function takeAway(wrong, n = 0) { for (const el of shuffle(wrong).slice(0, Math.min(n, wrong.length - 1))) { el.disabled = true; el.classList.add('gone'); } }
  /** What to read aloud for a question: the question, then the choices if they're words. */
  const aloud = q => [q.q, q.c && (q.lang === 'blocks' ? 'Look at the blocks.' : 'Look at the code.'), ...(q.type === 'choice' && !q.run && q.options.every(o => typeof o.label === 'string') ? q.options.map((o, i) => `${i + 1}: ${codey(o.label, q.lang) ? `\`${o.label.replace(/`/g, '')}\`` : o.label}`) : [])].filter(Boolean).join('\n');
  /** The question as a heading, with a button that reads it. */
  const title = q => h('div', { class: 'q-top' }, h('h2', { class: 'q', tabindex: '-1' }, rich(q.q)), Speak.button(() => aloud(q)));

  const CHEERS = ['Nice one!', 'You got it!', 'Brilliant!', 'Spot on!', 'Look at you go!', 'Exactly!'];
  const NEARLY = ['Not quite, but close!', 'Nearly!'];
  const MISSES = ['Not quite.', 'That’s not it.', 'Wrong this time.'];

  /**
   * Plays the questions. finish({ right, total, pct, xp }) runs at the end. A miss shows the answer and why. Then one like it
   * comes back at the end: once, or until it's right if the question is a "must". told(good, left) runs after each answer (for battles). From the second time on, wrong choices are taken away too.
   */
  function run(stage, questions, finish, told) {
    const total = questions.length, queue = questions.slice(); let n = 0, points = 0, right = 0, xp = 0, combo = 0;
    const bar = h('i'), body = h('div', { class: 'q-body' }), foot = h('div', { class: 'feedback', 'aria-live': 'polite' });
    stage.top(h('div', { class: 'progress', role: 'progressbar', 'aria-label': 'Quiz progress' }, bar));
    stage.body.append(body, foot);
    async function next() {
      if (n < queue.length && queue[n].soon) { const at = queue[n]; queue[n] = { ...await at.soon, again: at.again }; if (!body.isConnected) return; }
      stage.clean();
      bar.style.width = n / queue.length * 100 + '%';
      if (n >= queue.length) return finish({ right, total, pct: points / total, xp });
      const q = queue[n++]; let answered = false;
      foot.className = 'feedback'; foot.replaceChildren();
      const less = q.again ? q.again - 1 : 0, hint = less > 0 && [q.hint, less && q.type !== 'order' && 'I crossed out something it isn’t.', less && q.type === 'order' && q.items.length > 2 && 'I put the start in place for you.'].filter(Boolean).join(' '), ask = { ...q, easier: less, reveal: true };
      body.replaceChildren(q.again ? h('p', { class: 'again' }, '↻ You missed one like this. Look closely, it’s a bit different!') : '', title(q), hint ? h('div', { class: 'tip q-hint' }, h('p', {}, h('b', {}, '💡 Hint: '), rich(hint)), Speak.button(hint)) : '');
      body.className = 'q-body'; void body.offsetWidth; body.classList.add('in');
      Speak.auto(aloud(q) + (hint ? `\nHint: ${hint}` : ''));
      render[q.type](ask, body, score => {
        if (answered) return; answered = true; Speak.stop();
        const good = score >= OK;
        if (q.key) Store.answer(q.key, good);
        combo = good ? combo + 1 : 0;
        const gain = q.again ? (good ? 4 : 0) : Math.round(score * 10) + (good && combo >= 3 ? 2 : 0);
        if (!q.again) { points += score; if (good) right++; }
        if (!good && (!q.again || q.must)) queue.push({ soon: Q.fresh(q), again: (q.again || 0) + 1 });
        if (told) told(good, queue.length - n);
        xp += gain; if (gain) Store.addXp(gain); else Store.save();
        Sound.play(good ? 'right' : 'wrong');
        const cont = button(n >= queue.length ? 'Finish' : 'Next', () => { cont.disabled = true; next(); }, 'next');
        const cheer = one(good ? CHEERS : score ? NEARLY : MISSES), ans = q.type === 'choice' && q.options.find(o => o.right).label, then = q.again && !q.must ? 'You can practice it in Review.' : 'You’ll get one like it at the end.', why = good ? q.x : [typeof ans === 'string' && !ans.includes('\n') && `The answer is ${codey(ans, q.lang) ? `\`${ans}\`` : `**${ans.split(' then ').join(', then ')}**`}${/[.!?]$/.test(ans) ? '' : '.'}`, q.x, then].filter(Boolean).join(' ');
        Speak.auto(`${cheer}\n${why}`);
        foot.replaceChildren(byteFace(good ? 'wow' : score ? 'happy' : 'oops'), h('div', { class: 'fb-text' }, h('b', {}, cheer, gain > 0 && h('span', { class: 'xp' }, `+${gain} XP`), combo >= 3 && h('span', { class: 'xp' }, `${combo} in a row!`)), h('p', {}, rich(why))), Speak.button(`${cheer}\n${why}`), cont);
        foot.classList.add('show', good ? 'good' : 'bad');
        cont.focus({ preventScroll: true }); foot.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
      }, stage);
      stage.body.scrollTop = 0; body.querySelector('.q').focus({ preventScroll: true });
    }
    next();
  }
  return { run, render, title, aloud, label };
})();
