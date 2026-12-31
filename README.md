# Coducation

Learn to code. Build programs. A coding app for ages 10 to 14, in blue and white, for phones and computers.

## Run it

1. Start MongoDB.
2. Run `npm start` in this folder.
3. Open http://localhost:8091

The first time on a new computer: `cd server`, `npm install`, `npm run secrets`, `npm run build`.

## The courses

| Course | Units | How you code |
| --- | --- | --- |
| Blocks | 3 | Drag blocks together. "See the real code" shows them as JavaScript or Python |
| JavaScript | 8 | Type real JavaScript |
| HTML + CSS | 6 | Edit index.html, style.css and script.js next to a live page |
| Python | 10 | Type real Python, up to classes, recursion and search |
| Web Apps | 4 | Build apps from many linked HTML, CSS, JavaScript and JSON files |

Web Apps opens after the final bosses of JavaScript and HTML + CSS.

Each unit has 4 or 5 lessons (cards that explain and show, 2 challenges, a quiz), a project and a boss quiz. A quiz only asks about its own lesson, and Review and the minigames only about lessons already learned. A missed quiz question shows the answer and why. At the end it comes back a bit different, so the answer can't just be remembered. **💡 Help me** reads the learner's code and hints at what to fix next, without saying the same thing twice. New players take a short starting quiz that finds their level in a course. If they say they've never coded, they skip it and start at Unit 1. Everyone new to Blocks starts with one lesson on how the block editor works.

Every unit also has two treasure chests. Each one holds a pack of 3 **Wonder Cards**: true facts with a rarity. There are 111 to collect, and a quiz on the ones you own.

There is a **daily challenge** in every course (the first one solved each day wins a pack), and a **certificate** to print for each finished course.

**The map** (`/world`) is the whole site: it's always there, with floating tabs at the top. Every page, lesson, quiz and game opens on top of it: with an edge of map around it on a computer, and edge to edge on a phone. The map itself has the first two Blocks units so far, each an area of its own (Bit Valley and Switch Harbor) with a road between them, with the same lessons and saved progress as the lesson list, which opens from Home. You walk by tapping a place, with the arrow keys, or with a joystick on touch screens. Lessons end in a battle with questions, and so does the unit (the boss).

Any project can be **shared with a link**. The whole project is inside the link, so nothing is uploaded and nobody needs an account to open it. The link keeps the project as it was when it was shared.

After Web Apps comes the **Coducation IDE** (`/ide`): files and folders on the left, tabs, a browser tab, a terminal and autofill. It has 5 guided projects, or learners can start their own. Any web app can be downloaded as a zip.

## Where things are

- `www/`: the app. Plain HTML, CSS and JavaScript, with no build step.
  - `js/icons.js`, `js/data/icons.js`: emoji in the app's own text are drawn as icons (ours, and [Phosphor](https://phosphoricons.com), MIT), so they look the same everywhere. A learner's code and output keep real emoji: use `raw()`.
  - `js/data/`: the lessons. `units-blocks.js` explains how to write one.
  - `js/courses.js`: the list of courses.
  - `js/blocks.js`: the blocks, and how they turn into code.
  - `js/runner.js`: runs JavaScript and Python in a sandbox. `js/webrun.js` does the same for web pages, and `js/apprun.js` for apps with many files.
  - `js/ide.js`: the IDE. `js/suggest.js` is its autofill, and `js/data/ide-projects.js` has the guided projects.
  - `js/data/explain-*.js`: the longer explanations for every lesson, and a hint for every quiz question.
  - `js/twist.js`: makes a missed question a bit different. `js/data/twins-*.js` has a second version of every question it can't change by itself. A new lesson question needs one too.
  - `js/speak.js`: reads cards, questions and hints aloud with the browser's voices, and picks the most natural one. Those are online, so the browser sends them the words.
  - `js/coach.js`: works out the Help me hints.
  - `js/data/daily.js`: the daily challenges. `js/daily.js` picks today's and gives the prize.
  - `js/share.js`: share links. `js/certificate.js`: certificates.
  - `js/data/wonders.js`: the Wonder Cards. `js/wonders.js` has the chests, packs and card quiz.
  - `js/world.js`: the adventure's map, quests and what your code does there. `js/battle.js`: the glitch battles. `js/data/worlds.js`: the areas of the map: look, story and where everything stands. To add one, write it there and add it to `AREAS`; new kinds of things to fix are drawn in `thing()` in `world.js`. Don't use a block color's name (talk, draw, loop...) as a CSS class: Blockly puts those on its blocks.
  - `js/games.js`: the first four minigames. `js/arcade.js`: the four set in Bit Valley, and the picture on every game's card. A game that asks questions may only ask about learned lessons (`READY`).
  - `js/pagepics.js`: the picture questions in Output Rush for HTML + CSS.
  - `js/admin.js`: the admin's testing tools.
  - `js/load.js`: the list of scripts. Add a new file there and in `sw.js`.
  - `js/lib/`: Blockly and Skulpt. To rebuild them: `node scripts/build-libs.cjs <folder with node_modules>`.
- `server/`: accounts and saving (Express and MongoDB). `npm test` in `server` checks it.

A learner's code can't see accounts, saves or the internet.

## The admin account

`AdminUser` is for testing. It opens every course, unit and tool, and its 🔧 Admin page can finish or reset anything, set XP and streaks, and hand out packs. All of that changes only the admin's own player. It can't see or change other accounts. Nobody can sign up with that name.

- **On your computer:** put the password in `adminpassword.txt` in this folder (one line, 8 or more characters) and restart the server.
- **On Render:** set `ADMIN_PASSWORD` under Environment, with a different password. The hosted server never reads the file.

To change the password, change it there and restart. Never commit `adminpassword.txt` (git ignores it).

## Addresses

Every page has its own address, like `/games` or `/unit/loops`. Our server sends `www/index.html` for all of them. GitHub Pages can't do that, so it uses `index.html`, `404.html` and `sw.js` in this folder: `404.html` catches the address and `index.html` opens it. `js/route.js` does the rest.

## Putting it online

GitHub Pages serves the app and [Render](https://render.com) runs the account server, with MongoDB Atlas for the database.

1. Run `npm --prefix server run secrets -- --hosting`. It writes `server/config/hosting-secrets.env` (keep it private).
2. In Atlas, have a database user, and allow Render in under Network Access.
3. In Render: New > Blueprint > this repo. `render.yaml` sets everything up and asks for the Atlas host, user and password, the three secrets, and a password for the admin account.
4. Open `https://coducation-api.onrender.com/api/health`. It should say `"ready":true`. If Render gave the server a different address, put that in `www/config.js`.

The free server sleeps after 15 quiet minutes and takes about a minute to wake up.

A recovery email is optional and saved, but nothing sends email yet, so a lost password can't be reset.

## Thanks to

[Phosphor Icons](https://phosphoricons.com) (MIT) for most icons, [Space Grotesk](https://github.com/floriankarsten/space-grotesk) (OFL) for headings, [Blockly](https://github.com/google/blockly) (Apache 2.0) for the blocks and [Skulpt](https://skulpt.org) (MIT) for Python. Their licences are in `www/js/lib/`.
