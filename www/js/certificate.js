// A certificate to print for each finished course. The name on it is typed here and never saved or
// sent anywhere, so a real name is fine on paper.
const certKey = c => 'cert:' + c;
/** Remembers the day a course was finished. Runs whenever a boss is beaten or a certificate is opened. */
function noteFinished() { for (const c of COURSES) if (courseDone(c.id) && !Store.count(certKey(c.id))) { Store.bump(certKey(c.id), Store.today()); Store.save(); } }
const certsReady = () => COURSES.filter(c => courseDone(c.id));

Screens.certificate = (page, id) => {
  const c = courseById(id); if (!c || !courseDone(id)) { if (c) toast(`Beat every ${c.n} boss to earn this certificate.`, '📜'); return null; }
  noteFinished();
  const when = new Date(Store.count(certKey(id)) * 864e5).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }), us = unitsOf(id);
  const who = h('b', { class: 'cert-name' }, Store.me().name), field = h('input', { class: 'field', maxlength: '40', value: Store.me().name, 'aria-label': 'Name on the certificate', autocomplete: 'off' });
  field.addEventListener('input', () => { who.textContent = field.value.trim() || Store.me().name; });
  const paper = h('section', { class: 'cert' }, h('div', { class: 'cert-in' }, byteFace('wow', 'big'), h('small', {}, 'Coducation'), h('h2', {}, 'Certificate of Completion'), h('p', {}, 'This certificate goes to'), who,
    h('p', {}, 'for finishing the whole ', h('b', {}, c.full), ' course'), h('p', { class: 'cert-facts' }, `${plural(us.length, 'unit')} · ${plural(lessonTotal(id), 'lesson')} · ${plural(us.length, 'project')} · ${plural(us.length, 'boss', 'bosses')} beaten`), h('p', { class: 'cert-units' }, us.map(u => `${UNITS[u].e} ${UNITS[u].n}`).join('   ')), h('p', { class: 'cert-date' }, when)));
  return h('div', { class: 'cert-page' }, h('div', { class: 'no-print' }, back('trophies', 'Trophies'), h('h1', {}, `${c.e} Your ${c.n} certificate`), h('label', { class: 'cert-field' }, 'Name on the certificate', field), h('p', { class: 'hint' }, 'You can use your real name here. It’s only for the paper. It isn’t saved or sent anywhere.')),
    paper, h('div', { class: 'row wrap no-print' }, h('button', { class: 'btn', onclick: () => print() }, '🖨️ Print it')), h('p', { class: 'hint center no-print' }, 'No printer? Pick “Save as PDF” in the print window.'));
};
/** The row of certificates on the Trophies page. */
const certShelf = () => h('div', { class: 'certs' }, COURSES.map(c => { const ok = courseDone(c.id), left = unitsOf(c.id).filter(u => !bossDone(u)).length; return h('button', { class: 'game' + (ok ? '' : ' shut'), onclick: () => (ok ? App.go('certificate/' + c.id) : toast(`${plural(left, 'boss', 'bosses')} to go in ${c.n}.`, '📜')) }, h('span', { class: 'e' }, ok ? '📜' : '🔒'), h('b', {}, c.n), h('small', {}, ok ? 'Open and print' : `${plural(left, 'boss', 'bosses')} to go`)); }));
