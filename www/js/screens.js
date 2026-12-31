// Every screen returns an element. Router in app.js decides which one shows.
const FACES = ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐯', '🐨', '🐧', '🦖', '🐝', '🐳'];
const starRow = (n, max = 3) => h('span', { class: 'stars', role: 'img', 'aria-label': `${n} of ${max} stars` }, Array.from({ length: max }, (_, i) => h('i', { class: i < n ? 'on' : '' }, '★')));
const GOAL = 100;
const todayXp = () => Store.me().days[Store.today()] || 0;
const bar = f => h('div', { class: 'bar' }, h('i', { style: `width:${Math.round(f * 100)}%` }));
/** How much of a unit is finished: lessons, the project and the boss. */
const unitPart = u => (UNITS[u].lessons.length - lessonsLeft(u) + built(u) + bossDone(u)) / (UNITS[u].lessons.length + 2);
const unitById = id => UNITS.findIndex(u => u.id === id);
const ago = t => { const d = Math.floor((Date.now() - t) / 864e5); return d < 1 ? 'today' : d < 2 ? 'yesterday' : `${d} days ago`; };

/** Today's game changes every day. */
function dailyPick() { const d = Store.today(), ids = Object.keys(GAMES).filter(gameOpen); return { game: ids[d % ids.length], key: 'daily:' + d }; }

const TEMPLATES = {
js: [
  { e: '📄', n: 'Blank', d: 'Start from nothing', c: '// My program\n' },
  { e: '💬', n: 'Chatbot', d: 'It asks and answers', c: 'let name = prompt("Hi! What is your name?");\nconsole.log(`Nice to meet you, ${name}!`);\nlet mood = prompt("How are you today?");\nif (mood === "good") {\n  console.log("Hooray!");\n} else {\n  console.log("Tell me more...");\n}\n' },
  { e: '🎨', n: 'Drawing', d: 'Tap to paint', c: 'const canvas = document.querySelector("canvas");\nconst pen = canvas.getContext("2d");\nlet colors = ["red", "gold", "green", "purple", "dodgerblue"];\n\ncanvas.addEventListener("click", event => {\n  pen.fillStyle = colors[Math.floor(Math.random() * colors.length)];\n  pen.beginPath();\n  pen.arc(event.offsetX, event.offsetY, 15, 0, Math.PI * 2);\n  pen.fill();\n});\n' },
  { e: '🚀', n: 'Space game', d: 'Dodge the rocks', c: 'const pen = document.querySelector("canvas").getContext("2d");\nlet ship = { x: 180, y: 280 };\nlet rock = { x: 100, y: 0 };\nlet score = 0;\n\ndocument.addEventListener("keydown", event => {\n  if (event.key === "ArrowLeft") { ship.x -= 12; }\n  if (event.key === "ArrowRight") { ship.x += 12; }\n});\n\nfunction draw() {\n  rock.y += 6 + score / 2;\n  if (rock.y > 340) {\n    rock.y = 0;\n    rock.x = Math.random() * 350;\n    score += 1;\n  }\n\n  pen.fillStyle = "midnightblue";\n  pen.fillRect(0, 0, 400, 300);\n  pen.font = "45px sans-serif";\n  pen.fillText("☄️", rock.x, rock.y);\n  pen.fillText("🚀", ship.x, ship.y);\n  pen.fillStyle = "white";\n  pen.font = "24px sans-serif";\n  pen.fillText("Score: " + score, 150, 30);\n\n  if (Math.abs(ship.x - rock.x) < 35 && Math.abs(ship.y - rock.y) < 35) {\n    pen.font = "60px sans-serif";\n    pen.fillText("Crash!", 110, 160);\n    clearInterval(timer);\n  }\n}\nconst timer = setInterval(draw, 33);\n' },
],
blocks: [
  { e: '📄', n: 'Blank', d: 'Start from nothing', c: '[]' },
  { e: '💬', n: 'Chatbot', d: 'It asks and answers', c: JSON.stringify([['set', 'name', ['ask', 'Hi! What is your name?']], ['say', ['join', 'Nice to meet you, ', { v: 'name' }]], ['set', 'mood', ['ask', 'How are you today?']], ['ifelse', ['=', { v: 'mood' }, 'good'], [['say', 'Hooray!']], [['say', 'Tell me more...']]]]) },
  { e: '🎨', n: 'Picture', d: 'A scene to change', c: JSON.stringify([['clear', 'skyblue'], ['box', 0, 220, 400, 80, 'green'], ['circle', 340, 50, 30, 'gold'], ['stamp', '🏠', 200, 190, 100], ['repeat', 6, [['stamp', '🌷', ['random', 20, 380], 260, 30]]]]) },
  { e: '🚀', n: 'Space game', d: 'Fly with the arrow keys or buttons', c: JSON.stringify([['set', 'x', 200], ['set', 'rock', 0], ['set', 'score', 0], ['forever', [['if', ['key', 'left'], [['change', 'x', -7]]], ['if', ['key', 'right'], [['change', 'x', 7]]], ['change', 'rock', 8], ['if', ['>', { v: 'rock' }, 320], [['set', 'rock', -20], ['change', 'score', 1]]], ['clear', 'navy'], ['stamp', '☄️', 200, { v: 'rock' }, 45], ['stamp', '🚀', { v: 'x' }, 250, 45], ['if', ['and', ['>', { v: 'rock' }, 220], ['and', ['>', { v: 'x' }, 165], ['<', { v: 'x' }, 235]]], [['say', ['join', 'Crash! Score: ', { v: 'score' }]], ['stop']]]]]]) },
],
web: [
  { e: '📄', n: 'Blank', d: 'Start from nothing', c: joinPage({ html: '<h1>My page</h1>\n', css: '', js: '' }) },
  { e: '🐶', n: 'About me', d: 'A page all about you', c: joinPage({ html: '<div class="card">\n  <img src="dog.png" alt="My buddy">\n  <h1>Hi, I’m a coder!</h1>\n  <p>I like games, snacks and space.</p>\n</div>', css: 'body {\n  background: skyblue;\n  font-family: sans-serif;\n}\n\n.card {\n  background: white;\n  padding: 20px;\n  border-radius: 20px;\n  text-align: center;\n}', js: '' }) },
  { e: '👍', n: 'Click counter', d: 'A button that counts', c: joinPage({ html: '<h1 id="count">0</h1>\n<button>Tap me!</button>', css: 'body {\n  text-align: center;\n  font-family: sans-serif;\n}\n\nh1 {\n  font-size: 90px;\n}\n\nbutton {\n  font-size: 24px;\n  padding: 12px 24px;\n  background: royalblue;\n  color: white;\n  border: none;\n  border-radius: 14px;\n}', js: 'let taps = 0;\n\ndocument.querySelector("button").addEventListener("click", () => {\n  taps += 1;\n  document.querySelector("#count").textContent = taps;\n});' }) },
  { e: '📋', n: 'To-do list', d: 'Type things and add them', c: joinPage({ html: '<h1>To do</h1>\n<input id="thing" placeholder="Feed the cat">\n<button>Add</button>\n<ul></ul>', css: 'body {\n  font-family: sans-serif;\n  background: #eef6ff;\n}\n\nli {\n  background: white;\n  margin: 8px 0;\n  padding: 10px;\n  border-radius: 10px;\n}', js: 'const box = document.querySelector("#thing");\n\ndocument.querySelector("button").addEventListener("click", () => {\n  const item = document.createElement("li");\n  item.textContent = box.value;\n  document.querySelector("ul").append(item);\n  box.value = "";\n});' }) },
],
apps: [
  { e: '📄', n: 'Blank', d: 'Three linked files', c: A3('My App', '  <h1>My app</h1>', '', '') },
  { e: '🖱️', n: 'Clicker', d: 'It remembers your score', c: A3('Clicker', '  <h1></h1>\n  <button>🍪 Bake</button>', LOOK, 'let cookies = Number(localStorage.getItem("cookies"));\n\nfunction render() {\n  document.querySelector("h1").textContent = cookies + " cookies";\n}\n\ndocument.querySelector("button").addEventListener("click", () => {\n  cookies += 1;\n  localStorage.setItem("cookies", cookies);\n  render();\n});\n\nrender();\n') },
  { e: '🏠', n: 'Website', d: 'Two pages, one style', c: A({ 'index.html': DOC('Home', L_CSS, '  <nav><a href="index.html">Home</a> <a href="about.html">About</a></nav>\n  <h1>Welcome!</h1>'), 'about.html': DOC('About', L_CSS, '  <nav><a href="index.html">Home</a> <a href="about.html">About</a></nav>\n  <h1>About me</h1>\n  <p>I like code.</p>'), 'style.css': LOOK }) },
  { e: '✅', n: 'To-do app', d: 'Modules, a store and saving', c: A({ 'index.html': DOC('To-Do', L_CSS + L_MOD, '  <h1>To do</h1>\n' + FORM('Feed the cat', 'Add')), 'style.css': LISTY, 'app.js': 'import { getTodos, add, remove } from "./store.js";\n\nconst input = document.querySelector("input");\nconst list = document.querySelector("#list");\n\nfunction render() {\n  list.replaceChildren();\n  for (const todo of getTodos()) {\n    const li = document.createElement("li");\n    li.textContent = todo + " ";\n    const button = document.createElement("button");\n    button.textContent = "Done";\n    button.addEventListener("click", () => {\n      remove(todo);\n      render();\n    });\n    li.append(button);\n    list.append(li);\n  }\n}\n\ndocument.querySelector("form").addEventListener("submit", event => {\n  event.preventDefault();\n  const text = input.value.trim();\n  if (text === "") {\n    return;\n  }\n  add(text);\n  input.value = "";\n  render();\n});\n\nrender();\n', 'store.js': 'let todos = JSON.parse(localStorage.getItem("todos") ?? "[]");\n\nfunction save() {\n  localStorage.setItem("todos", JSON.stringify(todos));\n}\n\nexport function getTodos() {\n  return todos;\n}\n\nexport function add(todo) {\n  todos.push(todo);\n  save();\n}\n\nexport function remove(todo) {\n  todos = todos.filter(t => t !== todo);\n  save();\n}\n' }, 'app.js') },
],
py: [
  { e: '📄', n: 'Blank', d: 'Start from nothing', c: '# My program\n' },
  { e: '💬', n: 'Chatbot', d: 'It asks and answers', c: 'name = input("Hi! What is your name? ")\nprint(f"Nice to meet you, {name}!")\nmood = input("How are you today? ")\nif mood == "good":\n    print("Hooray!")\nelse:\n    print("Tell me more...")\n' },
  { e: '🎨', n: 'Drawing', d: 'Tap to paint', c: 'import random\nimport turtle\n\nturtle.penup()\nturtle.hideturtle()\ncolors = ["red", "gold", "green", "purple", "dodgerblue"]\n\ndef paint(x, y):\n    turtle.goto(x, y)\n    turtle.dot(30, random.choice(colors))\n\nturtle.onscreenclick(paint)\nturtle.done()\n' },
  { e: '🚀', n: 'Space game', d: 'Dodge the rocks', c: 'import random\nimport turtle\n\nturtle.tracer(0)\nturtle.hideturtle()\nturtle.penup()\nturtle.bgcolor("lightblue")\nship = 0\nrock_x = 100\nrock_y = 150\nscore = 0\n\ndef left():\n    global ship\n    ship -= 12\n\ndef right():\n    global ship\n    ship += 12\n\ndef play():\n    global rock_x, rock_y, score\n    rock_y -= 6 + score / 2\n    if rock_y < -180:\n        rock_y = 150\n        rock_x = random.randint(-190, 150)\n        score += 1\n\n    turtle.clear()\n    turtle.goto(rock_x, rock_y)\n    turtle.write("☄️", font=("Arial", 32))\n    turtle.goto(ship, -140)\n    turtle.write("🚀", font=("Arial", 32))\n    turtle.goto(-190, 120)\n    turtle.write(f"Score: {score}", font=("Arial", 16))\n\n    if abs(ship - rock_x) < 35 and abs(-140 - rock_y) < 35:\n        turtle.goto(0, 0)\n        turtle.write("Crash!", align="center", font=("Arial", 40))\n    else:\n        turtle.ontimer(play, 33)\n    turtle.update()\n\nturtle.onkeypress(left, "Left")\nturtle.onkeypress(right, "Right")\nturtle.listen()\nplay()\nturtle.done()\n' },
] };

const Screens = {
  share: page => sharedPage(page),
  signin: () => signInPage(),
  wonders: () => wondersPage(),
  world: page => World.screen(page),
  admin: () => (Sync.admin ? adminPage() : null),

  welcome() {
    let face = Math.floor(Math.random() * FACES.length);
    const name = h('input', { class: 'field', maxlength: '16', placeholder: 'A nickname', 'aria-label': 'Your nickname', autocomplete: 'off' });
    const picks = facePicker(face, f => { face = f; });
    const go = e => { e.preventDefault(); if (!name.value.trim()) { name.focus(); return toast('Type a nickname first', '✏️'); } if (!Store.addPlayer(name.value, face)) return toast('This device has no room for more players.', '🙈'); Sound.play('win'); App.go('home'); };
    const players = Store.alive();
    return h('form', { class: 'welcome', onsubmit: go }, byteFace('wow', 'huge'), h('h1', {}, players.length ? 'New player' : 'Welcome to Coducation'), h('p', { class: 'tagline' }, TAGLINE),
      h('p', {}, 'Learn real code and build your own games, sites and apps. What should we call you?'), name,
      h('p', { class: 'hint' }, 'Use a nickname, not your real name.'), h('h3', {}, 'Pick your avatar'), picks, h('button', { class: 'btn wide' }, 'Start'),
      players.length ? h('div', { class: 'who' }, h('p', {}, 'Or keep playing as'), players.map(p => h('button', { type: 'button', class: 'opt chip', onclick: () => { Store.switchTo(p.id); App.go('home'); } }, FACES[p.face], ' ', p.name))) : h('button', { type: 'button', class: 'link', onclick: signOut }, `Not ${Sync.user}? Sign out`));
  },

  /** The starting quiz: everyone sees this before anything else. /level/js goes straight to one course. */
  level(page, course) {
    const again = Store.placed.length > 0, opt = (e, t, d, go) => h('button', { class: 'step', onclick: go }, h('span', { class: 'e' }, e), h('span', {}, h('b', {}, t), h('small', {}, d)));
    const box = h('div', { class: 'welcome level' }), /** to: what the Back button does */ show = (to, ...k) => { box.replaceChildren(...[to && h('button', { class: 'back', onclick: to }, '‹ Back'), ...k].filter(Boolean)); scrollTo(0, 0); };
    const been = (c, to) => show(to, byteFace('happy', 'huge'), h('h1', {}, `${c.e} ${c.full}`), h('p', {}, 'A few quick questions so your lessons aren’t too easy or too hard. They change as you answer. There’s no score, and “I’m not sure yet” is a great answer.'), h('h3', {}, c.ask || `Have you used ${c.n === 'Blocks' ? 'block coding' : c.n} before?`),
      h('div', { class: 'steps' }, opt('🌱', 'Never', 'I’ll start at the very beginning', () => startAtBeginning(c.id)), opt('🌿', 'A little', 'I’ve tried it once or twice', () => startPlacement(c.id, Math.min(1, unitsOf(c.id).length - 1))), opt('🌳', 'Quite a bit', 'I’ve made things with it', () => startPlacement(c.id, c.mid))), h('button', { class: 'btn small ghost', onclick: () => startAtBeginning(c.id) }, 'Skip the quiz and start at the beginning'));
    const pick = (first, to) => show(to, byteFace('happy', 'huge'), h('h1', {}, 'What do you want to learn?'), h('p', {}, 'You can do all of them, one at a time or mixed together.'), h('div', { class: 'steps' }, COURSES.filter(c => !first || (c.id !== 'blocks' && courseOpen(c.id))).map(c => opt(courseOpen(c.id) ? c.e : '🔒', c.full, courseOpen(c.id) ? c.d : whyLocked(c.id), () => (first ? startPlacement(c.id, Math.min(first, unitsOf(c.id).length - 1)) : courseOpen(c.id) ? been(c, () => pick(0, to)) : toast(whyLocked(c.id), '🔒'))))),
      h('p', { class: 'hint' }, 'Not sure? JavaScript and Python are great for games. HTML + CSS is great for making things look good.' + (first ? '' : ' Web Apps uses both, so it opens after you beat their final bosses.')), first && h('button', { class: 'link', onclick: () => startPlacement('blocks', 1) }, 'I’d rather use blocks'));
    if (courseById(course) && !courseOpen(course)) { toast(whyLocked(course), '🔒'); if (again) return null; }
    if (courseById(course) && courseOpen(course)) been(courseById(course), () => App.go(again ? 'learn' : 'level')); else if (again) pick(0, () => App.go('home'));
    else start();
    /** The first question for someone new. Back lets them change their nickname. */
    function start() { const me = Store.me(), empty = !Object.keys(me.stops).length && !Object.keys(me.xp).length; show(empty && (() => { Store.removePlayer(me.id); App.go('welcome'); }), byteFace('happy', 'huge'), h('h1', {}, 'Let’s find your level'), h('p', {}, 'A few quick questions so your lessons aren’t too easy or too hard. They change as you answer. There’s no score, and “I’m not sure yet” is a great answer.'), h('h3', {}, 'Have you coded before?'),
      h('div', { class: 'steps' }, opt('🌱', 'Never', 'We’ll start with blocks. No typing!', () => startAtBeginning('blocks')), opt('🌿', 'A little', 'I’ve used Scratch or other blocks', () => startPlacement('blocks', 1)), opt('🌳', 'I can type some code', 'I’ll pick a real coding language', () => pick(1, start)))); }
    return box;
  },

  home(page) {
    const me = Store.me(), xp = todayXp(), due = Q.dueCount(), d = dailyPick(), done = Store.count(d.key) > 0, next = nextStep(), c = courseById(Store.course), open = courseOpen(c.id), mine = open && (Store.place(c.id) > 0 || openAll());
    if (!Store.count('intro')) page.after(() => { Store.bump('intro'); Store.save(); howItWorks(); });
    const finished = mine && courseDone(c.id), more = COURSES.filter(x => !Store.place(x.id) && courseOpen(x.id));
    return h('div', { class: 'home' },
      h('section', { class: 'card hello' }, byteFace(xp >= GOAL ? 'wow' : 'happy'), h('div', {}, h('h1', {}, `Hey, ${me.name}`), h('p', {}, xp >= GOAL ? 'Today’s goal: done. Nice work.' : xp ? `${GOAL - xp} XP to go for today’s goal.` : 'What are you building today?'), bar(Math.min(1, xp / GOAL)), h('p', { class: 'hint' }, `Today: ${xp} of ${GOAL} XP`), h('button', { class: 'btn small ghost', onclick: howItWorks }, '❓ How it works'))),
      h('section', {}, h('h2', {}, 'Your courses'), h('div', { class: 'courses', role: 'group', 'aria-label': 'Courses' }, COURSES.map(x => h('button', { class: 'course', 'aria-pressed': String(x === c), onclick: () => { Store.course = x.id; Sound.play('pop'); App.render(); } }, h('span', { class: 'e' }, x.e), h('b', {}, x.n), !courseOpen(x.id) ? h('small', {}, '🔒 Locked') : Store.place(x.id) ? bar(lessonCount(x.id) / lessonTotal(x.id)) : h('small', {}, 'New')))), h('button', { class: 'btn small ghost all-lessons', onclick: () => App.go('learn') }, `🚀 All ${c.n} lessons`)),
      h('section', { class: 'quick' },
        mine ? next && h('button', { class: 'tile main', onclick: () => App.go(next.to) }, h('span', { class: 'e' }, UNITS[next.u].e), h('b', {}, lessonCount(c.id) ? 'Keep going' : 'Start learning'), h('small', {}, `${UNITS[next.u].n}: ${next.label}`)) : !open ? h('button', { class: 'tile main', onclick: () => App.go('learn') }, h('span', { class: 'e' }, '🔒'), h('b', {}, `${c.n} is locked`), h('small', {}, whyLocked(c.id))) : h('button', { class: 'tile main', onclick: () => App.go('level/' + c.id) }, h('span', { class: 'e' }, c.e), h('b', {}, `Start ${c.n}`), h('small', {}, c.d)),
        finished && h('button', { class: 'tile main', onclick: () => App.go('level') }, h('span', { class: 'e' }, '🎓'), h('b', {}, 'Course finished!'), h('small', {}, more.length ? `Next up: ${more.map(x => x.n).join(' or ')}` : 'You’ve started them all. Build something big!')),
        mine && Daily.tile(),
        h('button', { class: 'tile', onclick: () => App.go('wonders') }, h('span', { class: 'e' }, '✨'), h('b', {}, 'Wonder Cards'), h('small', {}, packsLeft() ? `${plural(packsLeft(), 'pack')} to open!` : `${wondersFound()} of ${WONDERS.length} collected`)),
        h('button', { class: 'tile', onclick: () => App.go('review') }, h('span', { class: 'e' }, '🧠'), h('b', {}, 'Review'), h('small', {}, due ? `${due} ready to practice` : 'All caught up')),
        h('button', { class: 'tile', onclick: () => startGame(d.game, { daily: d.key }) }, h('span', { class: 'e' }, GAMES[d.game].e), h('b', {}, 'Game of the day'), h('small', {}, done ? 'Done! Play again?' : `${GAMES[d.game].name}, +50 XP`))),
      ideOpen() && h('button', { class: 'tile main ide-tile', onclick: () => App.go('ide') }, h('span', { class: 'e' }, '💻'), h('b', {}, 'Coducation IDE'), h('small', {}, 'Build bigger apps with pro tools')),
      dailyFact());
  },

  /** One course as a winding path: every unit, one under the other. /unit/loops opens it at that unit. */
  learn: page => learnPage(page, courseById(Store.course), -1),
  unit(page, id) { const u = unitById(id); return u < 0 ? null : learnPage(page, courseById(UNITS[u].course), u); },

  lesson(page, id, n) {
    const u = unitById(id), i = Number(n), l = UNITS[u] && UNITS[u].lessons[i]; if (!l || !lessonOpen(u, i)) return null; const stars = lessonStars(u, i);
    const steps = [
      { e: '📖', n: 'Learn', d: `See how it works, with ${l.cards.length} programs to try`, ok: has2(lessonKey(u, i) + ':L'), go: () => startLearn(u, i) },
      { e: UNITS[u].course === 'blocks' ? '🧱' : '⌨️', n: 'Code', d: `${l.tasks.length} challenges to solve`, ok: coded(u, i), go: () => startCode(u, i) },
      { e: '⭐', n: 'Quiz', d: stars ? 'Play again for more stars' : 'Show what you know', ok: stars, go: () => startQuiz(u, i) },
    ], now = steps.findIndex(x => !x.ok);
    return h('div', { class: 'stop-page' }, back('unit/' + id, UNITS[u].n), h('h1', {}, `${l.e} ${l.n}`), starRow(stars),
      h('div', { class: 'steps' }, steps.map((x, k) => h('button', { class: `step ${k === now ? 'now' : ''}`, onclick: x.go }, h('span', { class: 'e' }, x.e), h('span', {}, h('b', {}, x.n), h('small', {}, x.d)), h('span', { class: 'tick' }, x.ok ? '✓' : k + 1)))));
  },

  build(page, pickLang) {
    const lang = [pickLang, Store.course].find(c => courseById(c) && courseOpen(c)) || 'js';
    const list = Store.programs();
    const make = t => { const id = Store.newId(); if (!Store.saveProgram(id, t.n === 'Blank' ? 'My program' : 'My ' + t.n.toLowerCase(), t.c, lang)) return toast('You have a lot of programs! Delete one first.', '📦'); if (t.n === 'Blank') { Store.bump('own'); Store.save(); checkBadges(); } App.go('program/' + id); };
    return h('div', {}, h('h1', {}, 'Build'), h('p', {}, 'Make whatever you want. It saves as you go.'),
      h('h2', {}, 'Start something new'), h('div', { class: 'courses small', role: 'group', 'aria-label': 'Language' }, COURSES.map(x => h('button', { class: 'course', 'aria-pressed': String(x.id === lang), onclick: () => (courseOpen(x.id) ? App.go('build/' + x.id) : toast(whyLocked(x.id), '🔒')) }, h('span', { class: 'e' }, courseOpen(x.id) ? x.e : '🔒'), h('b', {}, x.n)))), h('div', { class: 'regions templates' }, TEMPLATES[lang].map(t => h('button', { class: 'region', onclick: () => make(t) }, h('span', { class: 'e' }, t.e), h('b', {}, t.n), h('small', {}, t.d)))),
      h('h2', {}, 'My programs'), list.length ? h('div', { class: 'games' }, list.map(p => { const pr = UNITS.findIndex(u => 'project-' + u.id === p.id); return h('div', { class: 'prog-card' }, h('button', { class: 'game', onclick: () => App.go((p.id.startsWith('ide-') ? 'ide/' : 'program/') + p.id) }, h('span', { class: 'e' }, pr >= 0 ? UNITS[pr].project.e : p.id.startsWith('ide-') ? '💻' : courseById(p.lang).e), h('b', {}, p.name), h('small', {}, `${courseById(p.lang).n} · ${ago(p.t)}`)), h('button', { class: 'prog-del', title: 'Delete', 'aria-label': `Delete ${p.name}`, onclick: async () => { if (await askDelete(p.id, p.name)) { App.render(); toast(`Deleted ${p.name}`, '🗑️'); } } }, '🗑️')); })) : h('section', { class: 'card hello' }, byteFace('happy'), h('p', {}, 'Nothing here yet. Pick a starter above and press Run!')));
  },

  program(page, id) {
    const p = Store.program(id); if (!p) return null; let t = 0, gone = false;
    const name = h('input', { class: 'field', maxlength: '40', value: p.name, 'aria-label': 'Program name' }), note = h('small', { class: 'hint', 'aria-live': 'polite' }, 'Saved');
    const keep = () => { clearTimeout(t); t = 0; if (gone) return; Store.saveProgram(id, name.value.trim() || 'My program', bench.value, p.lang); note.textContent = bench.value.length > Merge.MAX_CODE ? 'This program is too long to save all of it!' : 'Saved'; };
    const soon = () => { note.textContent = 'Saving…'; clearTimeout(t); t = setTimeout(keep, 600); };
    const bench = createBench({ code: p.code, lang: p.lang, saveKey: id, name: () => name.value, onChange: soon, onRun() { Store.bump('runs'); keep(); checkBadges(); } }); name.addEventListener('input', soon);
    page.after(() => () => { if (t) keep(); bench.destroy(); });
    return h('div', { class: 'program' }, back('build', 'Build'), h('div', { class: 'prog-head' }, name, note), bench.el,
      h('div', { class: 'row wrap left' }, h('button', { class: 'btn small ghost', onclick: () => helpSheet(p.lang) }, '📋 Helper'), h('button', { class: 'btn small ghost', onclick() { keep(); shareDialog({ name: name.value.trim() || 'My program', code: bench.value, lang: p.lang }); } }, '🔗 Share'), p.lang === 'apps' && h('button', { class: 'btn small ghost', onclick() { keep(); App.go('ide/' + id); } }, '💻 Open in the IDE'), h('button', { class: 'btn small ghost', onclick() { keep(); const n = Store.newId(); if (Store.saveProgram(n, name.value + ' copy', bench.value, p.lang)) { App.go('program/' + n); toast('Here’s your copy!', '📄'); } else toast('You have a lot of programs! Delete one first.', '📦'); } }, 'Make a copy'), h('button', { class: 'btn small danger', async onclick() { if (await askDelete(id, name.value, () => { gone = true; clearTimeout(t); t = 0; })) App.go('build'); } }, 'Delete')));
  },

  games() {
    const d = dailyPick(), top = GAMES[d.game], done = Store.count(d.key) > 0;
    return h('div', {}, h('h1', {}, 'Minigames'),
      h('button', { class: 'today', onclick: () => startGame(d.game, { daily: d.key }) }, gameCover(d.game, 230), h('span', { class: 'today-in' }, h('small', {}, 'Game of the day'), h('b', {}, top.name), h('span', {}, top.how), h('span', { class: 'btn' }, done ? 'Play again' : 'Play for +50 XP'))),
      h('h2', {}, 'All games'), h('div', { class: 'games' }, Object.entries(GAMES).map(([id, g]) => h('button', { class: 'game' + (gameOpen(id) ? '' : ' shut'), onclick: () => (gameOpen(id) ? startGame(id) : toast(gameWhy(id), '🔒')) }, gameCover(id), h('b', {}, g.name), h('small', {}, g.how), Store.best(id) > 0 && h('span', { class: 'pill' }, id === 'robot' ? `${Store.best(id)} of ${ROBOT_LEVELS.length} levels` : `Best: ${Store.best(id)}`)))));
  },

  review() {
    const n = Q.dueCount(), seen = Object.keys(Store.me().skills).length;
    return h('div', { class: 'center' }, byteFace(n ? 'happy' : 'wow', 'huge'), h('h1', {}, n ? 'Time to review!' : seen ? 'All caught up' : 'Nothing here yet'),
      h('p', {}, n ? `${plural(n, 'thing')} you’ve learned in ${courseById(Store.course).n} ${n === 1 ? 'is' : 'are'} ready to practice. Things you miss come back sooner, and things you know come back later.` : seen ? 'More will be ready tomorrow or later. Go learn something new!' : 'Take a quiz first. Then I’ll help you remember what you learned.'),
      n ? h('button', { class: 'btn', onclick: startReview }, `Review ${Math.min(n, 10)} now`) : h('button', { class: 'btn', onclick: () => App.go('home') }, 'Go learning'));
  },

  trophies() {
    const l = Store.level(), badges = Store.me().badges;
    return h('div', { class: 'passport' }, h('h1', {}, 'Trophies'),
      h('section', { class: 'card id-card' }, h('span', { class: 'face big' }, FACES[Store.me().face]), h('div', {}, h('h2', {}, Store.me().name), h('p', {}, `Level ${l.n} ${l.name}`), bar((l.xp - l.from) / (l.to - l.from)), h('p', { class: 'hint' }, `${l.xp.toLocaleString('en-US')} XP · ${(l.to - l.xp).toLocaleString('en-US')} to level ${l.n + 1} · ${plural(Store.streak(), 'day')} in a row`))),
      h('h2', {}, 'Certificates'), h('p', {}, 'Finish a course to earn one. You can print it with your name on it.'), certShelf(),
      h('h2', {}, 'Boss trophies'), COURSES.map(c => h('section', {}, h('h3', {}, `${c.e} ${c.n}`), h('div', { class: 'stamps' }, unitsOf(c.id).map(i => h('div', { class: 'stamp ' + (bossDone(i) ? 'got' : ''), style: `--tilt:${[-8, 5, -4, 9, -6, 4, -3, 7][i % 8]}deg` }, h('span', { class: 'e' }, bossDone(i) ? UNITS[i].e : '?'), h('b', {}, UNITS[i].n)))))),
      h('h2', {}, 'Badges'), h('div', { class: 'badges' }, BADGES.map(b => h('div', { class: 'badge ' + (badges[b.id] ? 'got' : '') }, h('span', { class: 'e' }, b.e), h('b', {}, b.n), h('small', {}, b.d)))));
  },

  me(page) {
    const me = Store.me(), themes = { auto: 'Match device', light: 'Light', dark: 'Dark' };
    const name = h('input', { class: 'field', maxlength: '16', value: me.name, 'aria-label': 'Nickname' });
    name.addEventListener('change', () => { if (name.value.trim()) { Store.edit(name.value, Store.me().face); App.chrome(); } else name.value = Store.me().name; });
    const themeRow = h('div', { class: 'seg', role: 'group', 'aria-label': 'Colors' });
    const drawTheme = () => themeRow.replaceChildren(...Object.entries(themes).map(([k, v]) => h('button', { 'aria-pressed': String(Theme.get() === k), onclick() { Theme.set(k); drawTheme(); } }, v))); drawTheme();
    const snd = h('button', { class: 'switch', role: 'switch', 'aria-checked': String(Sound.on), 'aria-label': 'Sounds', onclick() { Sound.on = !Sound.on; this.setAttribute('aria-checked', Sound.on); Sound.play('pop'); } });
    return h('div', { class: 'me' }, h('h1', {}, 'You'),
      h('section', { class: 'card' }, h('h2', {}, 'Your coder'), name, facePicker(me.face, f => { Store.edit(Store.me().name, f); App.chrome(); })),
      Sync.admin && h('button', { class: 'btn ghost admin-link', onclick: () => App.go('admin') }, '🔧 Admin'),
      levelCard(),
      h('section', { class: 'card' }, h('h2', {}, 'Look and sound'), themeRow, h('div', { class: 'line' }, h('span', {}, 'Sounds'), snd)),
      readCard(),
      accountCard(page),
      h('section', { class: 'card' }, h('h2', {}, 'Players on this device'), Store.alive().map(p => h('div', { class: 'line' }, h('span', {}, `${FACES[p.face]} ${p.name}`), p.id === me.id ? h('span', { class: 'pill' }, 'Playing') : h('button', { class: 'btn small ghost', onclick: () => { Store.switchTo(p.id); App.go('home'); } }, 'Switch'))),
        h('div', { class: 'row wrap' }, h('button', { class: 'btn small', onclick: () => App.go('welcome') }, 'Add a player'), h('button', { class: 'btn small danger', async onclick() {
          if (await dialog(`Delete ${Store.me().name}?`, h('p', {}, `This deletes all of ${Store.me().name}’s stars, trophies, badges and programs${', here and on your account'}. You can’t undo it.`), [{ label: 'Keep', value: false }, { label: 'Delete', value: true, kind: 'danger' }])) { Store.removePlayer(Store.me().id); App.go('welcome'); }
        } }, 'Delete this player'))));
  },
};

/** Asks, then deletes a program and anything it saved. before: runs first, once they say yes. */
/** How things are read aloud. Kept on this device, because every device has other voices. */
function readCard() {
  if (!Speak.ok) return null;
  const sw = h('button', { class: 'switch', role: 'switch', 'aria-checked': String(Speak.on), 'aria-label': 'Read everything by itself', onclick() { Speak.on = !Speak.on; this.setAttribute('aria-checked', Speak.on); Sound.play('pop'); } });
  const speed = h('div', { class: 'seg', role: 'group', 'aria-label': 'Reading speed' }), drawSpeed = () => speed.replaceChildren(...['slow', 'normal', 'fast'].map(k => h('button', { 'aria-pressed': String(Speak.rate === k), onclick() { Speak.rate = k; drawSpeed(); } }, k[0].toUpperCase() + k.slice(1)))); drawSpeed();
  const box = h('div', {}), drawVoices = () => { const l = Speak.voices(); box.replaceChildren(l.length > 1 ? h('label', { class: 'line' }, h('span', {}, 'Voice'), h('select', { class: 'field', onchange() { Speak.voice = this.value; Speak.say('Hi! I’m Byte. How do I sound?'); } }, h('option', { value: '' }, 'Best one'), l.map(v => h('option', { value: v.voiceURI, selected: v.voiceURI === Speak.voice }, v.name.replace(/^Microsoft |^Google /, '') + (v.localService ? '' : ' (needs internet)'))))) : ''); }; drawVoices();
  speechSynthesis.onvoiceschanged = drawVoices; // some browsers only know their voices after a moment
  return h('section', { class: 'card' }, h('h2', {}, 'Read aloud'), h('p', { class: 'hint' }, 'Tap 🔊 next to a card, a question or a hint to hear it.'), h('div', { class: 'line' }, h('span', {}, 'Read everything by itself'), sw), speed, box, h('p', { class: 'hint' }, /Edg\//.test(navigator.userAgent) ? 'The voices marked “natural” sound the most like a person.' : 'Sounds like a robot? Microsoft Edge has free voices that sound like real people.'), h('div', { class: 'line' }, h('span', {}, 'Try it'), Speak.button('Hi! I’m Byte. Let’s write some code together.')));
}
async function askDelete(id, name, before) {
  if (!(await dialog(`Delete ${name}?`, h('p', {}, 'This deletes the program for good, on all your devices.'), [{ label: 'Keep it', value: false }, { label: 'Delete', value: true, kind: 'danger' }]))) return false;
  if (before) before(); Store.dropProgram(id); Store.write(`appdata:${Store.me().id}:${id}`, null); return true;
}
function learnPage(page, c, goal) {
  if (Store.course !== c.id) Store.course = c.id;
  const open = courseOpen(c.id), mine = open && (Store.place(c.id) > 0 || openAll()), next = mine ? nextStep() : null; let here = null, spot = null;
  const pick = x => { Store.course = x.id; Sound.play('pop'); App.go('learn'); };
  /** One stop on the path. k: its place in the unit, which sets how far it leans to the side. */
  const node = ({ k, of, side, ok, done, face, label, sub, now, big, go, why, chest }) => {
    const li = h('li', { class: big ? 'boss' : '', style: `--lean:${(Math.sin(Math.PI * k / of) * side).toFixed(2)}` }, now && h('span', { class: 'start', 'aria-hidden': 'true' }, 'Start'),
      h('button', { class: `node ${ok ? 'open' : 'locked'} ${done ? 'done' : ''} ${now ? 'next' : ''} ${chest ? 'chest ' + chest : ''}`, 'aria-label': label + (ok ? done ? ', done' : now ? ', start here' : '' : ', locked'), onclick: () => (ok ? go() : toast(why, '🔒')) }, ok || chest ? face : '🔒'), h('b', {}, label), sub);
    if (now) here = li; return li;
  };
  const unit = (u, n) => {
    const un = UNITS[u], open = unitOpen(u), beat = bossDone(u), showed = known(u) && !beat, shut = !open ? whyLocked(c.id) : !mine ? 'Find your level first, then you can start.' : `Beat the ${n ? UNITS[u - 1].n : un.n} boss to open this unit.`, at = next && next.u === u ? next.at : null, side = n % 2 ? -1 : 1, count = un.lessons.length, of = count + 3, half = Math.ceil(count / 2); // each unit has two treasure chests: halfway, and after the project
    const chest = (i, k) => { const ok = chestOpen(u, i), got = has2(chestKey(u, i)); return node({ k, of, side, ok, done: got, chest: ok && !got ? 'ready' : 'chest', face: chestPic(got), label: got ? 'Opened' : 'Treasure', go: () => (got ? toast('You already opened this chest.', '🎁') : openChest(u, i)), why: !open ? shut : i ? 'Build the project to open this chest!' : `Finish ${un.lessons[half - 1].n} to open this chest!` }); };
    const head = h('header', { class: 'unit-head' + (open ? '' : ' shut') }, h('span', { class: 'e' }, un.e), h('div', {}, h('small', {}, `Unit ${n + 1}`), h('h2', {}, un.n), h('p', {}, un.d), open && bar(unitPart(u))),
      open && !beat && lessonsLeft(u) > 0 && h('button', { class: 'btn small', title: showed ? 'You showed you know this one. Beat the boss for a trophy.' : 'Know this already? Beat the boss with 80% to skip ahead.', onclick: () => startBoss(u) }, showed ? '👑 Try the boss' : '👑 Skip ahead'));
    if (u === goal) spot = head;
    return h('section', { class: 'unit' }, head, h('ol', { class: 'trail' },
      un.lessons.map((l, i) => [i === half && chest(0, half), node({ k: i + (i >= half), of, side, ok: lessonOpen(u, i), done: lessonDone(u, i), face: lessonDone(u, i) ? '✓' : l.e, label: l.n, sub: lessonStars(u, i) > 0 && starRow(lessonStars(u, i)), now: at === i, go: () => App.go(`lesson/${un.id}/${i}`), why: open ? `Finish ${un.lessons[i - 1]?.n} first!` : shut })]),
      node({ k: count + 1, of, side, ok: buildOpen(u), done: built(u), face: built(u) ? '✓' : un.project.e, label: `Build: ${un.project.n}`, now: at === 'build', go: () => startProject(u), why: open ? 'Finish every lesson first!' : shut }),
      chest(1, count + 2),
      node({ k: of, of, side, ok: open && (openAll() || (!lessonsLeft(u) && built(u)) || beat || showed), done: beat, face: '👑', label: 'Boss quiz', sub: beat && starRow(Store.stars(un.id, 'boss')), now: at === 'boss', big: true, go: () => startBoss(u), why: open ? 'Finish the lessons and build your project first!' : shut })));
  };
  const units = unitsOf(c.id).map(unit);
  if (page.fresh) page.after(() => { const to = goal < 0 || (next && next.u === goal) ? here : spot; if (to && (goal >= 0 || to.getBoundingClientRect().bottom > innerHeight - 100)) to.scrollIntoView({ block: to === spot ? 'start' : 'center' }); });
  return h('div', { class: 'learn-page' }, back('home', 'Home'), h('h1', {}, 'Lessons'),
    h('div', { class: 'courses small', role: 'group', 'aria-label': 'Courses' }, COURSES.map(x => h('button', { class: 'course', 'aria-pressed': String(x === c), onclick: () => pick(x) }, h('span', { class: 'e' }, courseOpen(x.id) ? x.e : '🔒'), h('b', {}, x.n)))),
    !open ? h('section', { class: 'card hello' }, h('span', { class: 'big-num' }, '🔒'), h('div', {}, h('h2', {}, `${c.n} is locked`), h('p', {}, `${c.d} Beat these final bosses to open it:`), h('ul', { class: 'needs' }, c.needs.map(n => { const f = UNITS[unitsOf(n).at(-1)], ok = finalBeaten(n); return h('li', { class: ok ? 'ok' : '' }, h('span', {}, `${ok ? '✓' : '👑'} ${courseById(n).n}: ${f.n}`), !ok && h('button', { class: 'btn small', onclick: () => App.go('unit/' + f.id) }, 'Go there')); })))) : mine ? h('div', { class: 'learn-info-row' }, h('span', { class: 'pill' }, `${lessonCount(c.id)} of ${lessonTotal(c.id)} lessons`), h('button', { class: 'link', onclick: () => App.go('level/' + c.id) }, 'Too easy or too hard?'))
      : h('section', { class: 'card hello' }, byteFace('happy'), h('div', {}, h('h2', {}, c.full), h('p', {}, c.d), h('button', { class: 'btn', onclick: () => App.go('level/' + c.id) }, `Start ${c.n}`))),
    units, mine && courseDone(c.id) && h('section', { class: 'card hello' }, byteFace('wow'), h('div', {}, h('h2', {}, 'Course finished!'), h('p', {}, 'You beat every boss. Pick another course at the top, or build something big.'), h('button', { class: 'btn small', onclick: () => App.go('certificate/' + c.id) }, '📜 Get your certificate'))),
    c.id === 'apps' && h('section', { class: 'card hello' }, h('span', { class: 'big-num' }, '💻'), h('div', {}, h('h2', {}, 'Coducation IDE'), h('p', {}, ideOpen() ? 'Ready for more? Build bigger apps, with files, tabs, a browser and a terminal like the pros use.' : 'Finish this course to open it: bigger apps, with files, tabs, a browser and a terminal like the pros use.'), h('button', { class: 'btn small', onclick: () => App.go('ide') }, ideOpen() ? 'Open the IDE' : 'Take a look'))));
}
function back(to, label) { return h('button', { class: 'back', onclick: () => App.go(to) }, '‹ ' + label); }
/** The next thing to do (at: which lesson, 'build' or 'boss'): from their level onward first, then anything they skipped. */
function nextStep() {
  const c = Store.course; if (c === 'blocks' && started(unitsOf(c)[0]) && needsTour()) return { u: unitsOf(c)[0], at: 0, to: TOUR, label: UNITS[unitsOf(c)[0]].lessons[0].n };
  const was = unitById(Store.read('lastUnit')), last = was >= 0 && UNITS[was].id === 'bk-first' && known(was) && !built(was) && !bossDone(was) && UNITS[was].lessons.every((l, i) => l.k === 'tour' || !lessonDone(was, i)) ? -1 : was, // only came for the first lesson, so on to their own level
    from = unitsOf(c)[Math.max(0, Store.place(c) - 1)], order = [...new Set([last, ...unitsOf(c)].filter(u => u >= 0 && UNITS[u].course === c && unitOpen(u)))].sort((a, b) => (b === last) - (a === last) || (b >= from) - (a >= from) || a - b);
  for (const u of order) { if (bossDone(u)) continue; const un = UNITS[u], i = un.lessons.findIndex((_, k) => !lessonDone(u, k)); if (i >= 0) return { u, at: i, to: `lesson/${un.id}/${i}`, label: un.lessons[i].n }; if (!built(u)) return { u, at: 'build', to: 'unit/' + un.id, label: `Build ${un.project.n}` }; return { u, at: 'boss', to: 'unit/' + un.id, label: 'Boss quiz' }; }
  return null;
}
/** Too easy or too hard? Moves the starting point of any course they've begun. */
function levelCard() {
  return h('section', { class: 'card' }, h('h2', {}, 'Your levels'), Store.placed.filter(courseOpen).map(c => { const n = Store.place(c), us = unitsOf(c), move = d => { Store.setPlace(c, n + d); Store.write('lastUnit', null); Store.write('pace', null); App.render(); toast(`${courseById(c).n}: Unit ${n + d}, ${UNITS[us[n + d - 1]].n}`, UNITS[us[n + d - 1]].e); };
    return h('div', { class: 'level-row' }, h('p', {}, h('b', {}, `${courseById(c).e} ${courseById(c).n}`), ` starts at Unit ${n}: ${UNITS[us[n - 1]].n}`), h('div', { class: 'row wrap left' }, h('button', { class: 'btn small ghost', disabled: n <= 1, onclick: () => move(-1) }, 'Too hard? Move down'), h('button', { class: 'btn small ghost', disabled: n >= us.length, onclick: () => move(1) }, 'Too easy? Move up'), h('button', { class: 'btn small ghost', onclick: () => App.go('level/' + c) }, 'Retake the quiz'))); }), h('button', { class: 'btn small', onclick: () => App.go('level') }, 'Add another course'));
}
function facePicker(face, onpick) {
  const row = h('div', { class: 'faces', role: 'group', 'aria-label': 'Pick your avatar' });
  const draw = () => row.replaceChildren(...FACES.map((f, i) => h('button', { type: 'button', class: 'face', 'aria-label': `Avatar ${i + 1}`, 'aria-pressed': String(i === face), onclick() { face = i; Sound.play('pop'); onpick(i); draw(); } }, f)));
  draw(); return row;
}
// ── Account ──
/** Everyone signs in before playing. Someone who already has goes straight to the game, even offline. */
function signInPage() {
  const before = Store.read('lastUser'), left = !Store.read('owner') && Store.alive().length > 0;
  let making = !before;
  const box = h('div', { class: 'welcome' });
  const draw = () => {
    const u = h('input', { class: 'field', placeholder: 'Username', 'aria-label': 'Username', autocomplete: 'username', maxlength: '20', required: true, autocapitalize: 'none', spellcheck: 'false', value: making ? '' : before || '' });
    const p = passField(making ? 'Password (8 or more characters)' : 'Password', making ? 'new-password' : 'current-password');
    const m = making && mailField('Recovery email (optional)');
    const err = h('p', { class: 'err', role: 'alert' }), go = h('button', { class: 'btn wide' }, making ? 'Make my account' : 'Sign in');
    const see = h('button', { type: 'button', class: 'link', onclick() { const show = p.type === 'password'; p.type = show ? 'text' : 'password'; see.textContent = show ? 'Hide password' : 'Show password'; } }, 'Show password');
    const tab = (label, v) => h('button', { type: 'button', 'aria-pressed': String(making === v), onclick: () => { if (making !== v) { making = v; draw(); } } }, label);
    box.replaceChildren(byteFace('wow', 'huge'), h('h1', {}, 'Welcome to Coducation!'), h('p', { class: 'tagline' }, TAGLINE), h('div', { class: 'seg' }, tab('New here', true), tab('I have an account', false)),
      h('form', { class: 'sign', async onsubmit(e) {
        e.preventDefault(); err.textContent = ''; go.disabled = true;
        const label = go.textContent, slow = setTimeout(() => { go.textContent = 'Waking up the server… about a minute'; }, 4000);
        const r = await (making ? Sync.create : Sync.signIn)(u.value.trim(), p.value, m ? m.value.trim() : ''); clearTimeout(slow); go.textContent = label; go.disabled = false;
        if (!r.success) { err.textContent = r.msg || 'Something went wrong. Try again.'; return; }
        Sound.play('win'); App.go(Store.me() ? 'home' : 'welcome');
      } },
      making && h('p', {}, 'Check with a parent first. Make up a username that isn’t your real name.'), left && h('p', { class: 'hint' }, 'The players on this device will move into your account.'), u, p, see,
      m, making && h('p', { class: 'hint' }, 'A parent’s email is best. It’s only for getting back in if you forget your password. We can’t send emails just yet, so write your password down too.'), err, go));
  };
  draw(); return box;
}
function accountCard(page) {
  const box = h('section', { class: 'card' });
  const words = { idle: 'Everything is saved. Sign in on another device to keep playing there.', busy: 'Saving…', waiting: 'Can’t reach the server. Your progress is safe here and will sync later.' };
  let mail = null; // not known until the server answers
  const draw = () => box.replaceChildren(h('h2', {}, 'Your account'), h('p', {}, 'Signed in as ', h('b', {}, Sync.user || ''), '. ', words[Sync.status] || ''),
    mail !== null ? h('p', {}, 'Recovery email: ', h('b', {}, mail || 'none yet')) : '',
    h('div', { class: 'row wrap' }, h('button', { class: 'btn small ghost', onclick: () => Sync.now() }, 'Sync now'), h('button', { class: 'btn small ghost', onclick: signOut }, 'Sign out'), !Sync.admin && h('button', { class: 'btn small ghost', onclick: changePassword }, 'Change password'), mail !== null && h('button', { class: 'btn small ghost', onclick: () => changeEmail(mail, v => { mail = v; draw(); }) }, mail ? 'Change recovery email' : 'Add recovery email'), Sync.admin ? h('button', { class: 'btn small', onclick: () => App.go('admin') }, '🔧 Admin tools') : h('button', { class: 'btn small danger', onclick: deleteAccount }, 'Delete account')));
  draw(); Sync.account().then(r => { if (r.success) { mail = r.data.email || ''; draw(); } }); page.after(() => Sync.watch(draw)); return box;
}
/** A pop-up form. submit() returns an error message, or nothing when it worked. */
function formPop(title, intro, fields, label, submit) {
  const err = h('p', { class: 'err', role: 'alert' }), go = h('button', { class: 'btn' }, label), d = h('dialog', { class: 'pop', 'aria-label': title });
  const close = () => { d.close(); d.remove(); };
  d.append(h('form', { async onsubmit(e) { e.preventDefault(); err.textContent = ''; go.disabled = true; const msg = await submit(); go.disabled = false; if (msg) err.textContent = msg; else close(); } }, h('h2', {}, title), intro, fields, err, h('div', { class: 'pop-btns' }, h('button', { type: 'button', class: 'btn ghost', onclick: close }, 'Cancel'), go)));
  d.addEventListener('cancel', e => { e.preventDefault(); close(); });
  document.body.append(d); d.showModal();
}
const passField = (label, auto) => h('input', { class: 'field', type: 'password', placeholder: label, 'aria-label': label, autocomplete: auto, required: true });
const mailField = label => h('input', { class: 'field', type: 'email', placeholder: label, 'aria-label': label, autocomplete: 'email', maxlength: '254' });
async function signOut() {
  if (!(await dialog('Sign out?', h('p', {}, 'Your players will be waiting when you sign in again. You’ll need your password!'), [{ label: 'Stay', value: false, kind: 'ghost' }, { label: 'Sign out', value: true }]))) return;
  const saved = await Sync.now(); // if that didn't work, this device holds on to them
  Sync.signOut(); Store.clear(!saved); App.render();
  if (!saved) toast('I couldn’t reach the server. Sign in on this device next time to save your newest progress.', '⚠️');
}
function changePassword() {
  const a = passField('Old password', 'current-password'), b = passField('New password (8 or more characters)', 'new-password');
  formPop('Change password', null, [a, b], 'Change it', async () => { const r = await Sync.changePassword(a.value, b.value); if (!r.success) return r.msg; toast('Password changed!', '🔑'); });
}
function changeEmail(now, done) {
  const a = mailField(now ? 'New email, or empty to remove it' : 'Recovery email'), b = passField('Password', 'current-password');
  formPop(now ? 'Change recovery email' : 'Add a recovery email', h('p', {}, now ? `Right now it’s ${now}. ` : '', 'A parent’s email is best. It’s only for getting back in if you forget your password. We can’t send emails just yet, so keep your password written down too.'), [a, b], 'Save', async () => { const r = await Sync.changeEmail(b.value, a.value.trim()); if (!r.success) return r.msg; done(r.data.email); toast(r.data.email ? 'Recovery email saved!' : 'Recovery email removed.', '✉️'); });
}
function deleteAccount() {
  const a = passField('Password', 'current-password');
  formPop('Delete your account?', h('p', {}, 'This deletes your account, all its players and everything they’ve earned, for good. You can’t undo it.'), [a], 'Delete', async () => { const r = await Sync.deleteAccount(a.value); if (!r.success) return r.msg; Store.clear(); Store.write('lastUser', null); App.render(); toast('Your account is deleted.', '👋'); });
}
