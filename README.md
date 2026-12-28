# Coducation

Learn to code. Build programs. A coding app for kids (9 to 13) in blue and white, for phones and computers.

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
| HTML + CSS | 4 | Edit index.html, style.css and script.js next to a live page |
| Python | 10 | Type real Python, up to classes, recursion and search |
| Web Apps | 4 | Build apps from many linked HTML, CSS, JavaScript and JSON files |

Web Apps opens after the final bosses of JavaScript and HTML + CSS.

Each unit has 4 or 5 lessons (cards that explain and show, 2 challenges, a quiz), a project and a boss quiz. A missed quiz question only says it was wrong. It comes back at the end with a hint. New players take a short starting quiz that finds their level in a course.

Every unit also has two treasure chests. Each one holds a pack of 3 **Wonder Cards**: true facts with a rarity. There are 111 to collect, and a quiz on the ones you own.

After Web Apps comes the **Coducation IDE** (`/ide`): files and folders on the left, tabs, a browser tab, a terminal and autofill. It has 5 guided projects, or learners can start their own. Any web app can be downloaded as a zip.

## Where things are

- `www/`: the app. Plain HTML, CSS and JavaScript, with no build step.
  - `js/data/`: the lessons. `units-blocks.js` explains how to write one.
  - `js/courses.js`: the list of courses.
  - `js/blocks.js`: the blocks, and how they turn into code.
  - `js/runner.js`: runs JavaScript and Python in a sandbox. `js/webrun.js` does the same for web pages, and `js/apprun.js` for apps with many files.
  - `js/ide.js`: the IDE. `js/suggest.js` is its autofill, and `js/data/ide-projects.js` has the guided projects.
  - `js/data/explain-*.js`: the longer explanations for every lesson, and a hint for every quiz question.
  - `js/speak.js`: reads cards, questions and hints aloud with the browser's voices, and picks the most natural one. Those are online, so the browser sends them the words.
  - `js/data/wonders.js`: the Wonder Cards. `js/wonders.js` has the chests, packs and card quiz.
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

[Blockly](https://github.com/google/blockly) (Apache 2.0) for the blocks and [Skulpt](https://skulpt.org) (MIT) for Python. Their licences are in `www/js/lib/`.
