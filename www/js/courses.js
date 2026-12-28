// The courses. Every unit belongs to one; a unit's number is its place inside its course.
const COURSES = [
  { id: 'blocks', e: '🧱', n: 'Blocks', full: 'Block coding', d: 'Drag blocks together. No typing. Best for beginners!', mid: 1, bugs: [] },
  { id: 'js', e: '⚡', n: 'JavaScript', full: 'JavaScript', d: 'The language of websites and web games.', mid: 3, bugs: ['commaBug', 'spellBug'] },
  { id: 'web', e: '🌐', n: 'HTML + CSS', full: 'HTML + CSS', d: 'Build real web pages and make them beautiful.', mid: 1, bugs: ['webBug', 'cssBug'] },
  { id: 'py', e: '🐍', n: 'Python', full: 'Python', d: 'Easy to read. Used for science, AI and more.', mid: 2, bugs: ['pyBug', 'pySpell'] },
  { id: 'apps', e: '📱', n: 'Web Apps', full: 'Web Apps', d: 'Use HTML, CSS and JavaScript together to build apps with many files.', mid: 1, bugs: ['appLinkBug', 'appImportBug'], ask: 'Have you made a web app before?', after: 'web', needs: ['js', 'web'] },
];
const courseById = id => COURSES.find(c => c.id === id);
const unitsOf = c => UNITS.map((u, i) => i).filter(i => UNITS[i].course === c);
/** The last boss of a course. */
const finalBeaten = c => bossDone(unitsOf(c).at(-1));
/** Final bosses still to beat before a course opens. */
const bossesToGo = c => (courseById(c).needs || []).filter(n => !finalBeaten(n));
/** Some courses open only after others. Anyone who finished something in one before it had a lock keeps it. */
const courseOpen = c => openAll() || !bossesToGo(c).length || unitsOf(c).some(u => built(u) || bossDone(u) || lessonsLeft(u) < UNITS[u].lessons.length);
const whyLocked = c => `Beat the final boss of ${bossesToGo(c).map(n => courseById(n).n).join(' and the final boss of ')} to open ${courseById(c).n}.`;
/** A unit's place in its course, starting at 0. */
const posOf = u => unitsOf(UNITS[u].course).indexOf(u);
const nextUnit = u => (UNITS[u + 1] && UNITS[u + 1].course === UNITS[u].course ? u + 1 : -1);
