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

Each unit has 4 or 5 lessons (cards, 2 challenges, a quiz), a project and a boss quiz. New players take a short starting quiz that finds their level in a course.

## Where things are

- `www/`: the app. Plain HTML, CSS and JavaScript, with no build step.
  - `js/data/`: the lessons. `units-blocks.js` explains how to write one.
  - `js/courses.js`: the list of courses.
  - `js/blocks.js`: the blocks, and how they turn into code.
  - `js/runner.js`: runs JavaScript and Python in a sandbox. `js/webrun.js` does the same for web pages.
  - `js/lib/`: Blockly and Skulpt. To rebuild them: `node scripts/build-libs.cjs <folder with node_modules>`.
- `server/`: accounts and saving (Express and MongoDB). `npm test` in `server` checks it.

A learner's code can't see accounts, saves or the internet.

## Before putting it online

Set `APP_API_SECRET`, `MONGO_HOST`, `MONGO_DB`, `MONGO_USER`, `MONGO_PASSWORD` and `ALLOWED_ORIGINS` on the host, and use https. A recovery email is optional and saved, but nothing sends email yet, so a lost password can't be reset.

## Thanks to

[Blockly](https://github.com/google/blockly) (Apache 2.0) for the blocks and [Skulpt](https://skulpt.org) (MIT) for Python. Their licences are in `www/js/lib/`.
