// How two copies of a player's progress are combined. Used by the browser AND the
// server, so a phone and a computer can both be played offline and nothing is lost.
// Every field merges on its own rule; the order of merging never matters.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.Merge = make();
})(typeof self !== 'undefined' ? self : this, function () {
  const MAX_PROFILES = 12;
  const ID = /^[a-z0-9]{6,24}$/;
  const KEY = /^[A-Za-z0-9:_|\-]{1,60}$/;
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const num = (v, max) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0; };

  // A map of numbers, cleaned up. Unknown or odd keys are dropped.
  function numbers(m, max, limit) {
    const out = {};
    if (isObj(m)) for (const k of Object.keys(m).slice(0, limit)) if (KEY.test(k) && k !== '__proto__' && num(m[k], max)) out[k] = num(m[k], max);
    return out;
  }
  function skills(m) {
    const out = {};
    if (isObj(m)) for (const k of Object.keys(m).slice(0, 3000)) {
      const s = m[k];
      if (KEY.test(k) && k !== '__proto__' && Array.isArray(s)) out[k] = [Math.min(5, Math.floor(num(s[0], 5))), num(s[1], 4e12), num(s[2], 4e12)];
    }
    return out;
  }

  const LANGS = ['blocks', 'js', 'web', 'py', 'apps'];
  // Programs: id → { n: name, c: code, l: language, t: last edited, x: 1 once deleted }
  const MAX_PROGRAMS = 60, MAX_CODE = 40000;
  function programs(m) {
    const all = [];
    if (isObj(m)) for (const k of Object.keys(m)) {
      const p = m[k]; if (!/^[a-z0-9-]{1,24}$/.test(k) || !isObj(p)) continue;
      all.push([k, p.x ? { t: num(p.t, 4e12), x: 1 } : { n: String(p.n || 'My program').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40) || 'My program', c: String(p.c || '').slice(0, MAX_CODE), l: /^==== [\w./-]+ ====/.test(p.c) ? 'apps' : LANGS.includes(p.l) ? p.l : 'js', t: num(p.t, 4e12) }]);
    }
    return Object.fromEntries(all.sort((a, b) => b[1].t - a[1].t || (a[0] < b[0] ? -1 : 1)).slice(0, MAX_PROGRAMS + 40));
  }
  const newest = (x, y) => (y.t !== x.t ? (y.t > x.t ? y : x) : (JSON.stringify(y) > JSON.stringify(x) ? y : x));
  // Where someone starts in each course: course → [unit number, when it was set]
  function place(m) {
    const out = {}; if (isObj(m)) for (const k of LANGS) if (Array.isArray(m[k]) && num(m[k][0], 20)) out[k] = [Math.floor(num(m[k][0], 20)), num(m[k][1], 4e12)];
    return out;
  }
  const newerPlace = (x, y) => (y[1] > x[1] || (y[1] === x[1] && y[0] > x[0]) ? y : x);

  function clean(p) {
    if (!isObj(p) || !ID.test(p.id)) return null;
    if (p.gone) return { id: p.id, gone: 1 };
    return {
      id: p.id,
      name: String(p.name || 'Explorer').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16) || 'Explorer',
      face: Math.floor(num(p.face, 11)),
      edited: num(p.edited, 4e12),
      xp: numbers(p.xp, 1e8, 50),          // XP earned on each device; the total is their sum
      days: numbers(p.days, 1e6, 4000),    // day → XP earned that day
      stops: numbers(p.stops, 3, 1500),     // stop → stars
      skills: skills(p.skills),            // skill → [box 0–5, day it is due, when last answered]
      best: numbers(p.best, 1e8, 200),     // minigame → best score
      count: numbers(p.count, 1e8, 3000),   // things counted for badges
      badges: numbers(p.badges, 4e12, 200),
      progs: programs(p.progs), place: place(p.place),
    };
  }

  const pickMap = (a, b, better) => {
    const out = Object.assign({}, a);
    for (const k in b) out[k] = k in out ? better(out[k], b[k]) : b[k];
    return out;
  };
  const later = (x, y) => (y[2] !== x[2] ? (y[2] > x[2] ? y : x) : (y[0] > x[0] ? y : x));

  function mergeProfile(a, b) {
    if (a.gone || b.gone) return { id: a.id, gone: 1 };
    const front = b.edited > a.edited ? b : a;
    return {
      id: a.id, name: front.name, face: front.face, edited: front.edited,
      xp: pickMap(a.xp, b.xp, Math.max),
      days: pickMap(a.days, b.days, Math.max),
      stops: pickMap(a.stops, b.stops, Math.max),
      skills: pickMap(a.skills, b.skills, later),
      best: pickMap(a.best, b.best, Math.max),
      count: pickMap(a.count, b.count, Math.max),
      badges: pickMap(a.badges, b.badges, Math.min),
      progs: programs(pickMap(a.progs, b.progs, newest)), place: pickMap(a.place, b.place, newerPlace),
    };
  }

  // Both arguments are { profileId: profile }. Always returns clean data.
  function mergeProfiles(a, b) {
    const out = {};
    for (const side of [a, b]) {
      if (!isObj(side)) continue;
      for (const id of Object.keys(side)) {
        const p = clean(side[id]);
        if (!p || p.id !== id) continue;
        if (out[id]) out[id] = mergeProfile(out[id], p);
        else if (p.gone || Object.values(out).filter(x => !x.gone).length < MAX_PROFILES) out[id] = p;
      }
    }
    return out;
  }
  return { mergeProfiles, clean, MAX_PROFILES, MAX_PROGRAMS, MAX_CODE };
});
