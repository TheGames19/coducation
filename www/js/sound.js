// Little bubbly sounds, made on the spot (no audio files).
const Sound = (() => {
  let ctx = null, on = Store.read('sound', true);
  const NOTES = {
    tap: [[520, 0, .05]], pop: [[420, 0, .07], [760, .04, .07]],
    right: [[660, 0, .1], [880, .09, .16]], wrong: [[300, 0, .14], [230, .12, .2]],
    win: [[523, 0, .12], [659, .11, .12], [784, .22, .12], [1047, .33, .3]],
    level: [[784, 0, .1], [988, .1, .1], [1319, .2, .3]], tick: [[900, 0, .03]],
  };
  function play(name) {
    if (!on) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      for (const [f, at, len] of NOTES[name]) {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
        o.type = 'sine'; o.frequency.setValueAtTime(f * .85, t); o.frequency.exponentialRampToValueAtTime(f, t + .03);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.14, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + len + .05);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .08);
      }
    } catch (_) { /* no audio here */ }
  }
  /** beep(hz) from a learner's program, kept short and not too loud. */
  function beep(hz) { if (!(hz > 40 && hz < 5000)) return; NOTES.beep = [[hz, 0, .1]]; play('beep'); }
  return { play, beep, get on() { return on; }, set on(v) { on = v; Store.write('sound', v); } };
})();
