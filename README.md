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
| Python | 6 | Type real Python |
| Web Apps | 4 | Build apps from many linked HTML, CSS, JavaScript and JSON files |

Each unit has 4 or 5 lessons (cards, 2 challenges, a quiz), a project and a boss quiz. New players take a short starting quiz that finds their level in a course.

After Web Apps comes the **Coducation IDE** (`/ide`): files and folders on the left, tabs, a browser tab, a terminal and autofill. It has 5 guided projects, or learners can start their own. Any web app can be downloaded as a zip.

## Where things are

- `www/`: the app. Plain HTML, CSS and JavaScript, with no build step.
  - `js/data/`: the lessons. `units-blocks.js` explains how to write one.
  - `js/courses.js`: the list of courses.
  - `js/blocks.js`: the blocks, and how they turn into code.
  - `js/runner.js`: runs JavaScript and Python in a sandbox. `js/webrun.js` does the same for web pages, and `js/apprun.js` for apps with many files.
  - `js/ide.js`: the IDE. `js/suggest.js` is its autofill, and `js/data/ide-projects.js` has the guided projects.
  - `js/load.js`: the list of scripts. Add a new file there and in `sw.js`.
  - `js/lib/`: Blockly and Skulpt. To rebuild them: `node scripts/build-libs.cjs <folder with node_modules>`.
- `server/`: accounts and saving (Express and MongoDB). `npm test` in `server` checks it.

A learner's code can't see accounts, saves or the internet.

## Addresses

Every page has its own address, like `/games` or `/unit/loops`. Our server sends `www/index.html` for all of them. GitHub Pages can't do that, so it uses `index.html`, `404.html` and `sw.js` in this folder: `404.html` catches the address and `index.html` opens it. `js/route.js` does the rest.

## Putting it online

GitHub Pages serves the app and [Render](https://render.com) runs the account server, with MongoDB Atlas for the database.

1. Run `npm --prefix server run secrets -- --hosting`. It writes `server/config/hosting-secrets.env` (keep it private).
2. In Atlas, have a database user, and allow Render in under Network Access.
3. In Render: New > Blueprint > this repo. `render.yaml` sets everything up and asks for the Atlas host, user and password, and the three secrets.
4. Open `https://coducation-api.onrender.com/api/health`. It should say `"ready":true`. If Render gave the server a different address, put that in `www/config.js`.

The free server sleeps after 15 quiet minutes and takes about a minute to wake up.

A recovery email is optional and saved, but nothing sends email yet, so a lost password can't be reset.

## Thanks to

[Blockly](https://github.com/google/blockly) (Apache 2.0) for the blocks and [Skulpt](https://skulpt.org) (MIT) for Python. Their licences are in `www/js/lib/`.
