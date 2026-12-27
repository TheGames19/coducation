// Runs a list of questions on the stage, one at a time.
// Each renderer calls done(score 0..1) once and shows its own right answer.
const Quiz = (() => {
  const OK = .999;
  const button = (label, onclick, cls = '') => h('button', { class: 'btn ' + cls, onclick }, label);

  const render = {
    choice(q, body, done) {
      if (q.c) body.append(codeView(q.c, q.lang));
      body.append(optionGrid(q, done));
    },
    bug(q, body, done) {
      const lines = q.c.split('\n'), kind = q.lang === 'web' ? webKind(q.c) : q.lang, els = lines.map((l, i) => h('button', { class: 'bug-line', 'aria-label': `Line ${i + 1}: ${l}`, onclick() {
        els.forEach((b, x) => { b.disabled = true; if (x + 1 === q.line) b.classList.add('good'); }); const good = i + 1 === q.line; if (!good) this.classList.add('bad');
        els[q.line - 1].after(h('div', { class: 'bug-fix' }, h('small', {}, 'Fixed: '), h('code', {}, colorCode(q.fix, kind)))); done(good ? 1 : 0);
      } }, h('i', {}, i + 1), h('code', {}, colorCode(l, kind))));
      body.append(h('div', { class: 'bug-box' }, els));
    },
    order(q, body, done) {
      const right = q.items.map(i => i.label);
      const pool = shuffle(q.items); let picked = [], over = false;
      const slots = h('ol', { class: 'slots' }), tray = h('div', { class: 'chips' });
      const go = button('Check', () => { over = true; go.remove(); draw(); done(picked.filter((p, i) => p.label === right[i]).length / right.length); });
      const draw = () => {
        slots.replaceChildren(...right.map((r, i) => {
          const p = picked[i], cls = over ? (p.label === r ? 'good' : 'bad') : '';
          return h('li', {}, p ? h('button', { class: 'opt mono ' + cls, disabled: over, onclick() { picked = picked.filter(x => x !== p); Sound.play('tap'); draw(); } }, p.label, over && p.note && h('small', {}, p.note)) : h('span', { class: 'empty' }));
        }));
        tray.replaceChildren(...pool.filter(p => !picked.includes(p)).map(p => h('button', { class: 'opt mono', onclick() { picked.push(p); Sound.play('pop'); draw(); } }, p.label)));
        go.disabled = picked.length < right.length;
        if (over && picked.some((p, i) => p.label !== right[i])) tray.replaceChildren(h('div', { class: 'answer-line' }, 'Right order:', codeView(right.join('\n'), q.lang === 'blocks' ? 'none' : q.lang)));
      };
      draw();
      body.append(h('p', { class: 'hint' }, 'Tap them in order. Tap again to take one back.'), slots, tray, go);
    },
  };
  const codey = (t, lang) => lang !== 'blocks' && (/[;(){}=[\]]|^[^\w\s]+$|<\/?\w/.test(t) || (lang === 'py' && /^\s*(if|for|while|def|import|print)\b.*[:\w]$/.test(t) && /:$|^import/.test(t)) || (lang === 'web' && /^[.#@]?[\w-]+: |^[.#][\w-]+$/.test(t)));
  /** Shows an answer the way the program would: one message on each line. */
  const output = t => (/^(nothing|An error)$/.test(t) ? h('em', {}, t) : t.split(' then ').map(l => h('span', { class: 'out-line' }, l)));
  function optionGrid(q, done) {
    const els = q.options.map(o => h('button', { class: 'opt' + (codey(o.label, q.lang) ? ' mono' : ''), onclick() {
      els.forEach((el, x) => { el.disabled = true; if (q.options[x].right) el.classList.add('good'); });
      if (!o.right) this.classList.add('bad');
      done(o.right ? 1 : 0);
    } }, Array.isArray(o.label) ? Blocks.view(o.label, false) : codey(o.label, q.lang) ? h('code', {}, colorCode(o.label, q.lang)) : q.run ? output(o.label) : o.label));
    return h('div', { class: 'opts' }, els);
  }

  const CHEERS = ['Nice one!', 'You got it!', 'Brilliant!', 'Spot on!', 'Look at you go!', 'Exactly!'];
  const NEARLY = ['So close!', 'Nearly!', 'Good try!'];
  const MISSES = ['Not quite.', 'Not this time.', 'Tricky one!'];

  /** Plays the questions. finish({ right, total, pct, xp }) runs at the end. Missed ones come back once, or until they're right if the question is a "must". */
  function run(stage, questions, finish) {
    const total = questions.length, queue = questions.slice(); let n = 0, points = 0, right = 0, xp = 0, combo = 0;
    const bar = h('i'), body = h('div', { class: 'q-body' }), foot = h('div', { class: 'feedback', 'aria-live': 'polite' });
    stage.top(h('div', { class: 'progress', role: 'progressbar', 'aria-label': 'Quiz progress' }, bar));
    stage.body.append(body, foot);
    function next() {
      stage.clean();
      bar.style.width = n / queue.length * 100 + '%';
      if (n >= queue.length) return finish({ right, total, pct: points / total, xp });
      const q = queue[n++]; let answered = false;
      foot.className = 'feedback'; foot.replaceChildren();
      body.replaceChildren(q.again && h('p', { class: 'again' }, '↻ Let’s try this one again') || '', h('h2', { class: 'q', tabindex: '-1' }, rich(q.q)));
      body.className = 'q-body'; void body.offsetWidth; body.classList.add('in');
      render[q.type](q, body, score => {
        if (answered) return; answered = true;
        const good = score >= OK;
        if (q.key) Store.answer(q.key, good);
        combo = good ? combo + 1 : 0;
        const gain = q.again ? (good ? 4 : 0) : Math.round(score * 10) + (good && combo >= 3 ? 2 : 0);
        if (!q.again) { points += score; if (good) right++; }
        if (!good && (!q.again || q.must)) queue.push({ ...Q.fresh(q), again: true });
        xp += gain; if (gain) Store.addXp(gain); else Store.save();
        Sound.play(good ? 'right' : 'wrong');
        const cont = button(n >= queue.length ? 'Finish' : 'Next', next, 'next');
        foot.replaceChildren(bitsy(good ? 'wow' : score ? 'happy' : 'oops'), h('div', { class: 'fb-text' }, h('b', {}, one(good ? CHEERS : score ? NEARLY : MISSES), gain > 0 && h('span', { class: 'xp' }, `+${gain} XP`), combo >= 3 && h('span', { class: 'xp' }, `${combo} in a row!`)), h('p', {}, rich(q.x))), cont);
        foot.classList.add('show', good ? 'good' : 'bad');
        cont.focus({ preventScroll: true }); foot.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
      }, stage);
      stage.body.scrollTop = 0; body.querySelector('.q').focus({ preventScroll: true });
    }
    next();
  }
  return { run, render };
})();
