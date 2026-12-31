// Little bubbly sounds, made on the spot (no audio files).
const Sound = (() => {
  let ctx = null, on = Store.read('sound', true), next = 0, heard = -1e9;
  const NOTES = {
    tap: [[520, 0, .05]], pop: [[420, 0, .07], [760, .04, .07]],
    right: [[660, 0, .1], [880, .09, .16]], wrong: [[300, 0, .14], [230, .12, .2]],
    win: [[523, 0, .12], [659, .11, .12], [784, .22, .12], [1047, .33, .3]],
    level: [[784, 0, .1], [988, .1, .1], [1319, .2, .3]], tick: [[900, 0, .03]],
  };
  const wake = () => { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); };
  function play(name) {
    if (!on) return;
    try {
      wake();
      for (const [f, at, len] of NOTES[name]) {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
        o.type = 'sine'; o.frequency.setValueAtTime(f * .85, t); o.frequency.exponentialRampToValueAtTime(f, t + .03);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.14, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + len + .05);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .08);
      }
    } catch (_) { /* no audio here */ }
  }
  /**
   * beep(hz) from a learner's program. A program says all its beeps at once, so they wait for each other and play in order.
   * In a game that beeps on every frame there would soon be a long line, so then the extra ones are left out.
   */
  let tones = [];
  function beep(hz) {
    if (!on || !(hz > 40 && hz < 5000)) return;
    try {
      wake(); const now = performance.now(), together = now - heard < 25, t = Math.max(ctx.currentTime + .01, next); heard = now; if (t - ctx.currentTime > (together ? 12 : 1.5)) return;
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hz; next = t + .27;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .015); g.gain.setValueAtTime(.3, t + .15); g.gain.exponentialRampToValueAtTime(.0001, t + .24);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .25); tones.push(o); o.onended = () => { tones = tones.filter(x => x !== o); };
    } catch (_) { /* no audio here */ }
  }
  /** Stops the beeps still to come. The next one leaves room for the click of the Run button. */
  function hush() { tones.forEach(o => { try { o.stop(); } catch (_) { /* already over */ } }); tones = []; next = ctx ? ctx.currentTime + .2 : 0; heard = -1e9; }
  return { play, beep, hush, get on() { return on; }, set on(v) { on = v; Store.write('sound', v); } };
})();
