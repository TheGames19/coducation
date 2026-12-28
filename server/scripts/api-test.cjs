// Tests accounts and syncing against a throwaway database (coducation_test).
//   npm run build && npm test      (needs MongoDB running on this computer)
const { spawn } = require('child_process');
const { MongoClient } = require('mongodb');
const path = require('path');
const DB = 'coducation_test', PORT = Number(process.env.TEST_PORT) || 8397, URL_ = `http://127.0.0.1:${PORT}`;
const ADMIN_PW = 'made-up-for-this-test';
let failed = 0;
const ok = (name, pass, extra) => { console.log(pass ? 'ok   ' : 'FAIL ', name, pass ? '' : JSON.stringify(extra)); if (!pass) failed++; };
const call = async (p, body, token) => {
  const r = await fetch(URL_ + '/api/' + p, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) });
  const text = await r.text(); let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: r.status, ...(json && typeof json === 'object' ? json : { text }) };
};
const prof = (id, o) => ({ [id]: { id, name: 'Ada', face: 1, edited: 5, xp: {}, days: {}, stops: {}, skills: {}, best: {}, count: {}, badges: {}, ...o } });

(async () => {
  // If another program has this port, the test would talk to that one instead.
  if (await fetch(URL_).then(() => true, () => false)) { console.log(`Port ${PORT} is already in use. Pick another with TEST_PORT.`); process.exit(1); }
  const mongo = await new MongoClient('mongodb://127.0.0.1:27017').connect();
  await mongo.db(DB).dropDatabase();
  const root = path.join(__dirname, '..');
  // Someone had the admin's name before it was reserved.
  await mongo.db(DB).collection('user_auth').insertOne({ oid: '64b000000000000000000001', username: 'adminuser', password: 'x', tenantId: 't1' });
  const srv = spawn(process.execPath, ['--env-file=config/secrets.env', 'dist/server/app.js'], { cwd: root, env: { ...process.env, PORT, MONGO_DB: DB, BCRYPT_SALT_ROUNDS: 4, ADMIN_PASSWORD: ADMIN_PW } });
  let log = ''; srv.stdout.on('data', d => log += d); srv.stderr.on('data', d => log += d);
  try {
    for (let i = 0; i < 60; i++) { try { if ((await (await fetch(URL_ + '/api/health')).json()).ready) break; } catch {} await new Promise(r => setTimeout(r, 150)); }
    const page = await fetch(URL_ + '/js/merge.js'); ok('serves the game', page.status === 200);
    const deep = await fetch(URL_ + '/unit/loops'); ok('serves the app for its own pages', deep.status === 200 && /js\/load\.js/.test(await deep.text()));
    ok('a missing file is still missing', (await fetch(URL_ + '/js/nope.js')).status === 404);
    ok('server files are not served', (await fetch(URL_ + '/../server/package.json')).status === 404 && (await fetch(URL_ + '/%2e%2e/package.json')).status !== 200);

    let r = await call('auth/create', { username: 'Star_Fox', password: 'short' }); ok('short password refused', !r.success);
    r = await call('auth/create', { username: 'kid@mail.com', password: 'bluewhale77' }); ok('email as username refused', !r.success);
    r = await call('auth/create', { username: { $ne: 1 }, password: 'bluewhale77' }); ok('object as username refused', r.success === false, r);
    const twins = await Promise.all([1, 2].map(() => call('auth/create', { username: 'Star_Fox', password: 'bluewhale77' })));
    ok('same name twice at once: one wins', twins.filter(t => t.success).length === 1, twins);
    ok('no password in reply', !JSON.stringify(twins).includes('$2'));
    r = await call('auth', { username: 'star_fox', password: 'wrongwrong' }); ok('wrong password refused', !r.success && !r.data);
    r = await call('auth', { username: 'STAR_FOX', password: 'bluewhale77' }); ok('sign in works, any case', r.success, r);
    const a = r.data.token;
    ok('no token: refused', (await call('sync', { profiles: {} })).status === 401);
    ok('bad token: refused', (await call('sync', { profiles: {} }, 'abc.def.ghi')).status === 401);

    // two devices at the same moment
    await Promise.all([
      call('sync', { profiles: prof('abcdef1', { xp: { phone: 50 }, stops: { 'europe:0': 2 }, skills: { 'FR|cap': [1, 9, 100] } }) }, a),
      call('sync', { profiles: prof('abcdef1', { xp: { laptop: 70 }, stops: { 'europe:0': 3, 'europe:1': 1 }, skills: { 'FR|cap': [0, 4, 200] } }) }, a),
    ]);
    r = await call('sync', { profiles: {} }, a); let p = r.data.profiles.abcdef1;
    ok('XP from both devices kept', p.xp.phone === 50 && p.xp.laptop === 70, p);
    ok('best stars kept', p.stops['europe:0'] === 3 && p.stops['europe:1'] === 1, p);
    ok('latest skill answer wins', p.skills['FR|cap'][0] === 0, p);
    r = await call('sync', { profiles: { bad: 1, abcdef2: { id: 'abcdef2', name: '<img src=x>', xp: { a: 'NaN', b: -5 }, stops: { 'x': 99 } } } }, a);
    p = r.data.profiles.abcdef2; ok('junk is cleaned', !r.data.profiles.bad && !p.name.includes('<') && !Object.keys(p.xp).length && p.stops.x === 3, p);
    await call('sync', { profiles: { abcdef2: { id: 'abcdef2', gone: 1 } } }, a);
    r = await call('sync', { profiles: prof('abcdef2', {}) }, a); ok('deleted player stays deleted', r.data.profiles.abcdef2.gone === 1, r);

    r = await call('auth/create', { username: 'STAR_fox', password: 'purplefrog8' }); ok('same name in other letters: refused', !r.success && /not available/.test(r.msg), r);
    for (const n of ['AdminUser', 'adminuser', 'Admin_User']) { r = await call('auth/create', { username: n, password: 'purplefrog8' }); ok(n + ' is not available', !r.success && /not available/.test(r.msg), r); }
    r = await call('auth', { username: 'AdminUser', password: ADMIN_PW }); const ad = r.data?.token; ok('admin signs in', r.success && r.data.admin === true, r);
    ok('admin: a wrong password is refused', !(await call('auth', { username: 'AdminUser', password: 'purplefrog8' })).success);
    ok('admin: still admin later', (await call('auth/me', {}, ad)).data?.admin === true);
    ok('admin: saves like anyone', (await call('sync', { profiles: prof('admin01', {}) }, ad)).success);
    ok('admin: password and account can’t be changed in the app', !(await call('auth/password', { password: ADMIN_PW, newPassword: 'newpassword1' }, ad)).success && !(await call('auth/delete', { password: ADMIN_PW }, ad)).success && (await call('auth', { username: 'adminuser', password: ADMIN_PW })).success);
    ok('admin: the older account kept its place under a new name', !!(await mongo.db(DB).collection('user_auth').findOne({ oid: '64b000000000000000000001', username: 'player-00000001', admin: { $exists: false } })));
    r = await call('auth', { username: 'star_fox', password: 'bluewhale77' }); ok('nobody else is admin', r.success && !r.data.admin && !(await call('auth/me', {}, a)).data.admin, r);
    r = await call('sync', { profiles: {}, admin: true }, a); ok('asking to be admin does nothing', !(await call('auth/me', {}, a)).data.admin);
    r = await call('auth/create', { username: 'sneaky', password: 'purplefrog8', admin: true }); ok('signing up as admin does nothing', r.success && !r.data.admin && !(await call('auth/me', {}, r.data.token)).data.admin, r); await call('auth/delete', { password: 'purplefrog8' }, r.data.token);
    r = await call('auth/create', { username: 'other_kid', password: 'greenturtle5' }); const b = r.data.token;
    r = await call('sync', { profiles: {} }, b); ok('accounts can’t see each other', Object.keys(r.data.profiles).length === 0, r);

    r = await call('auth/password', { password: 'wrongwrong', newPassword: 'newpassword1' }, a); ok('password change needs the old one', !r.success, r);
    ok('...and the old password still works', (await call('auth', { username: 'star_fox', password: 'bluewhale77' })).success);
    r = await call('auth/password', { password: 'bluewhale77', newPassword: 'newpassword1' }, a); ok('password change works', r.success, r);
    ok('new password signs in', (await call('auth', { username: 'star_fox', password: 'newpassword1' })).success);

    // recovery email (its own account, because password tries are limited)
    const row = () => mongo.db(DB).collection('user_auth').findOne({ username: 'mail_kid' }), pw = 'greenturtle5';
    for (const bad of ['mum', 'mum@mail', 'a b@mail.com', '<b>@mail.com', { $ne: 1 }, 'x'.repeat(250) + '@mail.com']) ok('sign-up refuses a bad email: ' + JSON.stringify(bad).slice(0, 20), !(await call('auth/create', { username: 'mail_kid', password: pw, email: bad })).success && !(await row()));
    r = await call('auth/create', { username: 'mail_kid', password: pw, email: 'dad@mail.co.uk' }); const mk = r.data?.token;
    const inToken = t => Buffer.from(t.split('.')[1], 'base64url').toString().includes('mail.co.uk');
    ok('sign-up keeps the email, not in the reply or token', r.success && (await row()).email === 'dad@mail.co.uk' && !JSON.stringify(r).includes('dad@') && !inToken(mk), r);
    r = await call('auth/me', {}, mk); ok('it comes back masked', r.data?.email === 'd•••@mail.co.uk', r);
    r = await call('auth', { username: 'mail_kid', password: pw }); ok('sign-in doesn’t give it away', r.success && !JSON.stringify(r).includes('dad@') && !inToken(r.data.token), r);
    ok('changing it needs the password', !(await call('auth/email', { password: 'nope', email: 'mum@mail.com' }, mk)).success && (await row()).email === 'dad@mail.co.uk');
    ok('changing it needs signing in', (await call('auth/email', { password: pw, email: 'mum@mail.com' })).status === 401);
    ok('changing it to a bad one is refused', !(await call('auth/email', { password: pw, email: 'nope' }, mk)).success && (await row()).email === 'dad@mail.co.uk');
    r = await call('auth/email', { password: pw, email: ' Mum@Mail.com ' }, mk); ok('changing it works', r.data?.email === 'm•••@mail.com' && (await row()).email === 'mum@mail.com', r);
    ok('changing the password keeps it', (await call('auth/password', { password: pw, newPassword: 'purplefrog8' }, mk)).success && (await row()).email === 'mum@mail.com');
    r = await call('auth/email', { password: 'purplefrog8', email: '' }, mk); ok('it can be removed', r.success && r.data.email === '' && !(await row()).email, r);
    r = await call('auth/me', {}, a); ok('an account without one still works', r.success && r.data.email === '', r);
    ok('deleting that account works', (await call('auth/delete', { password: 'purplefrog8' }, mk)).success && !(await row()));

    ok('delete needs password', !(await call('auth/delete', { password: 'nope' }, a)).success);
    ok('delete works', (await call('auth/delete', { password: 'newpassword1' }, a)).success);
    const db = mongo.db(DB);
    ok('only the other accounts are left', await db.collection('user_auth').countDocuments() === 3 && await db.collection('user_saves').countDocuments() === 2);
    ok('deleted account can’t save', (await call('sync', { profiles: prof('abcdef1', {}) }, a)).status === 401);
    let last; for (let i = 0; i < 12; i++) last = await call('auth', { username: 'other_kid', password: 'guess' + i });
    ok('password guessing is slowed', last.status === 429, last);
  } catch (e) { failed++; console.log('FAIL ', e, log); }
  finally { srv.kill(); await mongo.db(DB).dropDatabase(); await mongo.close(); }
  console.log(failed ? failed + ' failed' : 'all passed'); process.exit(failed ? 1 : 0);
})();
