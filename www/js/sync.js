// Accounts. Everyone needs one to play, and it keeps progress in step between devices.
// Signing in needs the server. After that, if it can't be reached, playing carries on
// and the next sync catches up (see merge.js for how two copies combine).
const Sync = (() => {
  const base = (window.COD_CONFIG && window.COD_CONFIG.api || (location.protocol.startsWith('http') ? location.origin : 'http://localhost:8091')).replace(/\/$/, '');
  const hosted = !!(window.COD_CONFIG && window.COD_CONFIG.api);
  // A free host sleeps when nobody is playing and takes about a minute to wake, so nudge it now.
  if (hosted) fetch(`${base}/api/health`, { mode: 'no-cors' }).catch(() => {});
  let token = Store.read('token'), user = Store.read('user'), admin = !!Store.read('admin');
  let timer = 0, running = null, again = false, status = token ? 'idle' : 'off';
  if (user && !Store.read('owner')) Store.write('owner', user); // signed in before accounts were needed
  const watchers = new Set();
  const set = v => { status = v; watchers.forEach(f => f(v)); };

  async function call(path, body) {
    const sent = token; let r;
    try {
      r = await fetch(`${base}/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(hosted ? 90000 : 20000) });
    } catch (_) { return { success: false, offline: true, msg: 'I can’t reach the server right now. Try again later.' }; }
    const fresh = r.ok && token && token === sent && r.headers.get('App-Authorization'); // the server renews old sign-ins
    if (fresh) { token = fresh.replace('Bearer ', ''); Store.write('token', token); }
    const data = await r.json().catch(() => null);
    if (r.status === 401 && token && token === sent) { forget(); toast('Please sign in again. Your progress is still on this device.', '👋'); App.render(); }
    // No JSON means this isn't the account server (or its database is down)
    return data && typeof data.success === 'boolean' ? data : { success: false, offline: true, msg: r.status === 401 ? 'Please sign in again.' : 'Accounts aren’t available right now.' };
  }
  function forget() { token = null; user = null; admin = false; Store.write('admin', null); Store.write('token', null); Store.write('user', null); set('off'); }

  async function once() {
    set('busy');
    const usedBy = user;
    const r = await call('sync', { profiles: Store.all() });
    if (!token || user !== usedBy) return false; // signed out meanwhile
    if (!r.success) { set('waiting'); return false; }
    // Merge into whatever is here NOW: they may have kept playing during the request.
    Store.replaceAll(Merge.mergeProfiles(Store.all(), r.data.profiles));
    set('idle');
    return true;
  }
  function now() {
    if (!token) return Promise.resolve(false);
    clearTimeout(timer);
    if (running) { again = true; return running; }
    running = (async () => { let ok; do { again = false; ok = await once(); } while (again); return ok; })().finally(() => { running = null; });
    return running;
  }
  Store.onChange(() => { if (token) { clearTimeout(timer); timer = setTimeout(now, 4000); } });
  addEventListener('online', now);
  document.addEventListener('visibilitychange', () => { if (token) now(); });

  const setAdmin = v => { admin = !!v; Store.write('admin', admin || null); };
  async function enter(path, username, password, email) {
    const r = await call(path, { username, password, ...(email && { email }) });
    if (r.success) { token = r.data.token; user = r.data.username; Store.write('token', token); Store.write('user', user); Store.write('lastUser', user); setAdmin(r.data.admin); Store.claim(user); await now(); }
    return r;
  }
  return {
    now,
    get user() { return user; }, /** The testing account. It only unlocks things here; the server gives it nothing extra. */ get admin() { return admin; }, get status() { return status; },
    watch(f) { watchers.add(f); return () => watchers.delete(f); },
    signIn: (u, p) => enter('auth', u, p),
    create: (u, p, email) => enter('auth/create', u, p, email),
    signOut: forget,
    changePassword: (password, newPassword) => call('auth/password', { password, newPassword }),
    /** The recovery email, partly hidden. '' when there isn't one. */
    async account() { const r = await call('auth/me'); if (r.success) setAdmin(r.data.admin); return r; },
    changeEmail: (password, email) => call('auth/email', { password, email }),
    async deleteAccount(password) { const r = await call('auth/delete', { password }); if (r.success) forget(); return r; },
  };
})();
