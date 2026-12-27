// JavaScript, units 1 to 4. How a lesson is written is explained in units-blocks.js.
// Everything typed here is real JavaScript that works in any browser. Nothing in it is ours.
const PEN = 'const pen = document.querySelector("canvas").getContext("2d");\n';
const BG = (color, pad = '') => `${pad}pen.fillStyle = "${color}";\n${pad}pen.fillRect(0, 0, 400, 300);\n`; // covers the whole canvas
window.UNITS.push(
{ id: 'start', e: '👋', n: 'First Steps', d: 'Make the computer talk, do math and draw.', lessons: [
  { n: 'Talk to the Screen', e: '💬', cards: [
    ['Show a message', '**JavaScript** is the language that makes websites and games work. `console.log` shows a message. What a program shows is called its **output**. Put the message in quotes inside the brackets. Press **Run**!', `console.log("Hello, world!");`],
    ['One line at a time', 'The computer reads from top to bottom and never skips ahead. Each instruction ends with a semicolon `;`. Try adding a third line.', `console.log("First I wake up.");\nconsole.log("Then I eat breakfast.");`],
    ['Quotes matter', 'Words inside quotes are called a **string**. Without quotes, the computer thinks a word is the name of something. Change the message to anything you like.', `console.log("I am learning JavaScript!");`],
  ], tasks: [
    { t: 'Make your program output `Hello!`', start: `// Type your code on the next line\n`, goals: [['It outputs Hello!', { out: ['Hello!'] }]], hint: 'Write `console.log`, then brackets, then your message in quotes: `console.log("...");`', sol: `console.log("Hello!");` },
    { t: 'Count down to a rocket launch! Output `3`, `2`, `1` and `Blast off!`, each on its own line.', start: `console.log("3");\n`, goals: [['It counts 3, 2, 1', { has: ['3', '2', '1'] }], ['It ends with Blast off!', { out: ['3', '2', '1', 'Blast off!'] }]], hint: 'You need four `console.log` lines, one for each message.', sol: `console.log("3");\nconsole.log("2");\nconsole.log("1");\nconsole.log("Blast off!");` },
  ], quiz: [
    P(`console.log("cat");\nconsole.log("dog");`, ['cat then dog', 'dog then cat', 'cat dog', 'nothing'], 'Programs run from top to bottom.'),
    M('Which line works?', ['console.log("Hi!");', 'console.log(Hi!);', 'console.log "Hi!"', '"console.log(Hi!)"'], 'A message needs quotes and brackets.'),
    M('What do we call words inside quotes?', ['A string', 'A rope', 'A loop', 'A bug'], 'Text in quotes is a string, like letters on a string.'),
    B(`console.log("Knock knock");\nconsole.log("Who is there?);\nconsole.log("Boo");`, 2, 'console.log("Who is there?");', 'The closing quote is missing.'),
    O('Put these in order to tell the joke.', ['console.log("Why did the chicken cross the road?");', 'console.log("I do not know. Why?");', 'console.log("To get to the other side!");'], 'The first line runs first.'),
  ], gens: ['sayOrder', 'quoteFix'] },
  { n: 'Number Power', e: '🔢', cards: [
    ['A super calculator', 'Numbers don’t need quotes. Use `+` to add, `-` to subtract, `*` to multiply and `/` to divide.', `console.log(7 + 5);\nconsole.log(10 - 4);\nconsole.log(6 * 7);\nconsole.log(20 / 4);`],
    ['Brackets go first', 'Multiplying and dividing happen before adding and subtracting. Brackets always win.', `console.log(2 + 3 * 4);\nconsole.log((2 + 3) * 4);`],
    ['Numbers or text?', '`+` adds numbers, but it **glues** strings together. Look closely at the quotes!', `console.log(2 + 2);\nconsole.log("2" + "2");\nconsole.log("sun" + "flower");`],
  ], tasks: [
    { t: 'There are 24 hours in a day and 7 days in a week. Make the computer work out how many hours are in a week.', start: `console.log( );`, goals: [['It outputs the right answer', { out: ['168'] }], ['It multiplies with *', { re: /24\s*\*\s*7|7\s*\*\s*24/ }]], hint: 'Multiply inside the brackets with `*`. No quotes!', sol: `console.log(24 * 7);` },
    { t: 'You have 50 coins. You buy 3 snacks that cost 8 coins each. Output how many coins are left. Let the computer do the math.', start: ``, goals: [['It outputs the right answer', { out: ['26'] }], ['It does the math itself', { re: /-/ }]], hint: 'Start with 50 and take away `3 * 8`.', sol: `console.log(50 - 3 * 8);` },
  ], quiz: [
    P(`console.log(3 + 4 * 2);`, ['11', '14', '9', '3 + 4 * 2'], '4 * 2 happens first, then add 3.'),
    P(`console.log("5" + "5");`, ['55', '10', '5 5', '25'], 'The quotes make them strings, so + glues them.'),
    M('Which symbol multiplies?', ['*', 'x', '/', '+'], 'Code uses the star for multiplying.'),
    P(`console.log((10 - 2) / 4);`, ['2', '9.5', '8', '4'], 'Brackets first: 10 - 2 is 8. Then 8 / 4 is 2.'),
    B(`console.log(10 + 5);\nconsole.log(8 x 2);\nconsole.log(9 - 3);`, 2, 'console.log(8 * 2);', 'Multiply with *, not the letter x.'),
  ], gens: ['math', 'glue'] },
  { n: 'Draw on the Canvas', e: '🎨', cards: [
    ['Your first drawing', 'Web pages draw on a **canvas**. Line 1 finds the canvas and picks up its pen, so every drawing starts with it. `fillStyle` picks a color, and `fillRect(x, y, width, height)` draws a box. `x` goes **across** and `y` goes **down** from the top left corner.', `${PEN}pen.fillStyle = "tomato";\npen.fillRect(150, 100, 100, 100);`],
    ['Paint the background', 'The canvas is 400 wide and 300 tall, so a box that big covers it all. A color stays on the pen until you pick a new one.', `${PEN}${BG('skyblue')}pen.fillStyle = "green";\npen.fillRect(0, 220, 400, 80);\npen.fillStyle = "gold";\npen.fillRect(300, 40, 60, 60);`],
    ['Write and layer', '`fillText(text, x, y)` writes words or emoji, and `font` sets the size. New things are drawn **on top** of old things.', `${PEN}${BG('midnightblue')}pen.font = "80px sans-serif";\npen.fillText("🚀", 150, 170);\npen.fillStyle = "white";\npen.font = "30px sans-serif";\npen.fillText("Zoom!", 155, 270);`],
  ], tasks: [
    { t: 'Draw a red box in the **middle** of the canvas: x 150, y 100, 100 wide and 100 tall.', start: `${PEN}pen.fillStyle = "blue";\npen.fillRect( );`, goals: [['There is a box in the middle', { draw: o => has(o, 'box', (x, y, w, h) => x === 150 && y === 100 && w === 100 && h === 100).length }], ['It is red', { draw: o => has(o, 'box', (x, y, w, h, c) => c === 'red').length }]], hint: 'Give `fillRect` four numbers with commas between: x, y, width and height. Then change `"blue"`.', sol: `${PEN}pen.fillStyle = "red";\npen.fillRect(150, 100, 100, 100);` },
    { t: 'Make a robot face! The background is done. Draw at least **three** boxes on top.', start: `${PEN}${BG('skyblue')}`, goals: [['It paints the background first', { draw: o => o[0] && o[0].k === 'clear' }], ['It has 3 or more boxes', { draw: o => has(o, 'box').length >= 3 }]], hint: 'Draw a big gray box for the head. Then pick a new `fillStyle` and draw two small ones for eyes.', sol: `${PEN}${BG('skyblue')}pen.fillStyle = "gray";\npen.fillRect(120, 60, 160, 180);\npen.fillStyle = "yellow";\npen.fillRect(150, 100, 30, 30);\npen.fillRect(220, 100, 30, 30);\npen.fillStyle = "black";\npen.fillRect(150, 180, 100, 20);` },
  ], quiz: [
    M('What does x control?', ['How far across', 'How far down', 'The color', 'The size'], 'x goes across. y goes down.'),
    M('Where is x 0, y 0?', ['The top left corner', 'The middle', 'The bottom left corner', 'The top right corner'], 'Counting starts from the top left.'),
    M('Which box is highest on the canvas?', ['pen.fillRect(200, 20, 10, 10);', 'pen.fillRect(200, 280, 10, 10);', 'pen.fillRect(20, 150, 10, 10);', 'pen.fillRect(380, 200, 10, 10);'], 'A small y is near the top.'),
    M('What color is the box in the end?', ['Blue', 'Red', 'Purple', 'White'], 'The blue box is drawn last, so it is on top.', `pen.fillStyle = "red";\npen.fillRect(150, 100, 100, 100);\npen.fillStyle = "blue";\npen.fillRect(150, 100, 100, 100);`),
    B(PEN + `pen.fillStyle = "gold";\npen.fillRect(150, 100 40, 60);\npen.fillText("Hi", 20, 50);`, 3, 'pen.fillRect(150, 100, 40, 60);', 'A comma is missing between 100 and 40.'),
  ], gens: ['where', 'commaBug'] },
  { n: 'Notes and Mistakes', e: '🔍', cards: [
    ['Notes for people', 'A line that starts with `//` is a **comment**. The computer skips it. Comments help people understand your code.', `// Greet the player\nconsole.log("Welcome!");\n// console.log("I am hidden");`],
    ['Bugs are normal', 'A mistake in code is called a **bug**. Every coder makes them, every day! Run this one and read the message.', `console.log("Ready");\nconsol.log("Oh no");`],
    ['Fix it like a pro', 'Look at the line the message points to, and the one before it. Check spelling, quotes, commas and brackets. Can you fix this?', `console.log("One bracket is missing";`],
  ], tasks: [
    { t: 'This program has **two** bugs. Fix them so it outputs all three lines.', start: `console.log("Loading...");\nConsole.log("Almost there");\nconsole.log("Done!);`, goals: [['It outputs all three lines', { out: ['Loading...', 'Almost there', 'Done!'] }]], hint: 'Capital letters matter, so `Console` is not `console.log`. Then check the quotes on line 3.', sol: `console.log("Loading...");\nconsole.log("Almost there");\nconsole.log("Done!");` },
    { t: 'Turn the second line into a comment, so the program only outputs `Hello` and `Goodbye`.', start: `console.log("Hello");\nconsole.log("Secret!");\nconsole.log("Goodbye");`, goals: [['It outputs only Hello and Goodbye', { out: ['Hello', 'Goodbye'] }], ['The secret line is now a comment', { see: () => true, no: /Secret/ }]], hint: 'Put `//` at the start of line 2.', sol: `console.log("Hello");\n// console.log("Secret!");\nconsole.log("Goodbye");` },
  ], quiz: [
    P(`console.log("A");\n// console.log("B");\nconsole.log("C");`, ['A then C', 'A then B then C', 'B', 'nothing'], 'The computer skips comments.'),
    M('What is a bug?', ['A mistake in the code', 'A computer virus', 'A broken screen', 'A kind of loop'], 'Bugs are mistakes, and everyone makes them.'),
    B(`console.log("Red");\nconsole.lgo("Green");\nconsole.log("Blue");`, 2, 'console.log("Green");', 'It should be console.log.'),
    M('Why doesn’t `Console.log("Hi");` work?', ['The C should be a small c', 'It needs more quotes', 'Hi is too short', 'It needs a number'], 'Capital letters matter in code.'),
    M('An error points at line 4, but line 4 looks fine. Where do you look next?', ['Line 3, just before it', 'The last line', 'Nowhere, give up', 'Your keyboard'], 'A missing bracket or quote often hides one line earlier.'),
  ], gens: ['spellBug', 'quoteFix'] },
], project: { n: 'Night Sky', e: '🌌', about: 'Paint a night sky with a moon, stars and your own message.', start: `// My night sky\n${PEN}${BG('midnightblue')}`, steps: [
  ['Paint a dark sky', { draw: o => has(o, 'clear').length }], ['Add a moon with `pen.fillText("🌙", x, y)`', { draw: o => has(o, 'write', t => /[🌑-🌞]/u.test(t)).length }], ['Add at least 3 stars', { draw: o => has(o, 'write', t => /[⭐🌟✨]/u.test(t)).length >= 3 }], ['Add the ground with `pen.fillRect`', { draw: o => has(o, 'box').length }], ['Output a message with `console.log`', { see: l => l.length > 0 }]],
  sol: `// My night sky\n${PEN}${BG('midnightblue')}pen.font = "70px sans-serif";\npen.fillText("🌙", 300, 90);\npen.font = "30px sans-serif";\npen.fillText("⭐", 60, 60);\npen.fillText("⭐", 150, 100);\npen.fillText("⭐", 230, 40);\npen.fillStyle = "darkgreen";\npen.fillRect(0, 250, 400, 50);\nconsole.log("Good night, world!");`, ideas: ['Add a rocket 🚀 or an owl 🦉', 'Make some stars bigger by changing the font', 'Build a little house from boxes'] },
  boss: [P(`console.log(4 * 2);\n// console.log(100);\nconsole.log("4" + "2");`, ['8 then 42', '8 then 100 then 42', '8 then 6', '42 then 8'], 'The comment is skipped, and the quotes make + glue.'), O('Put these in order: a sky blue background, then a big emoji on top.', ['pen.fillStyle = "skyblue";', 'pen.fillRect(0, 0, 400, 300);', 'pen.font = "90px sans-serif";', 'pen.fillText("😎", 150, 180);'], 'Pick the color, paint it, pick the text size, then write.')],
  placeGens: ['sayOrder', 'quoteFix', 'spellBug'],
  place: [P(`console.log("Hi");\nconsole.log(5 + 3);`, ['Hi then 8', 'Hi then 53', '8 then Hi', 'Hi then 5 + 3'], 'It outputs Hi, then does the math.'), M('Which line shows the word Hello?', ['console.log("Hello");', 'console.log(Hello);', 'log Hello', 'Hello("console");'], 'Text needs quotes.'), P(`console.log("1" + "1");`, ['11', '2', '1 1', 'nothing'], 'Strings get glued together.')] },

{ id: 'vars', e: '📦', n: 'Variables', d: 'Help your program remember things.', lessons: [
  { n: 'Boxes With Names', e: '🏷️', cards: [
    ['Remember this!', 'A **variable** is a box with a name that remembers a value. Make one with `let`. Then use its name anywhere, without quotes.', `let pet = "hamster";\nconsole.log(pet);`],
    ['Why bother?', 'Change it in one place and it changes everywhere. Try a different color.', `let color = "purple";\nconsole.log("My favorite color is " + color);\nconsole.log("I have a " + color + " bike");\nconsole.log("I want " + color + " hair");`],
    ['Good names', 'Names can’t have spaces, so we write `highScore` with a capital in the middle. Pick names that say what’s inside.', `let highScore = 250;\nlet playerName = "Nova";\nconsole.log(playerName);\nconsole.log(highScore);`],
  ], tasks: [
    { t: 'Make a variable called `animal` that holds `"tiger"`. Then output the variable.', start: ``, goals: [['There is a variable called animal', { re: /\b(let|const)\s+animal\s*=/ }], ['It outputs tiger', { out: ['tiger'] }], ['It outputs the variable, not the word', { re: /console\.log\s*\(\s*animal\s*\)/ }]], hint: 'Line 1: `let animal = "tiger";` Line 2 outputs `animal` with no quotes.', sol: `let animal = "tiger";\nconsole.log(animal);` },
    { t: 'Make `width` hold 12 and `height` hold 5. Output the area of the rectangle: width times height.', start: `let width = 12;\n`, goals: [['There is a variable called height', { re: /\b(let|const)\s+height\s*=/ }], ['It outputs the area', { out: ['60'] }], ['It multiplies the variables', { re: /width\s*\*\s*height|height\s*\*\s*width/ }]], hint: 'You can do math with names: `width * height`.', sol: `let width = 12;\nlet height = 5;\nconsole.log(width * height);` },
  ], quiz: [
    P(`let snack = "apple";\nconsole.log(snack);`, ['apple', 'snack', '"apple"', 'let'], 'The variable holds apple.'),
    P(`let snack = "apple";\nconsole.log("snack");`, ['snack', 'apple', 'nothing', 'snack apple'], 'With quotes it’s only a word, not the variable.'),
    M('Which is a good variable name?', ['playerScore', 'player score', '2player', 'let'], 'No spaces, no number first, and not a special word.'),
    P(`let a = 6;\nlet b = 4;\nconsole.log(a - b);`, ['2', '10', 'a - b', '64'], '6 - 4 is 2.'),
    B(`let city = "Paris";\nlet food = pizza;\nconsole.log(city);`, 2, 'let food = "pizza";', 'pizza is text, so it needs quotes.'),
  ], gens: ['varMath', 'varOrWord'] },
  { n: 'Change It', e: '🔄', cards: [
    ['A new value', 'Variables can change! After the first time, don’t write `let` again. The old value is gone.', `let mood = "sleepy";\nconsole.log(mood);\nmood = "awake";\nconsole.log(mood);`],
    ['Adding to a score', '`score = score + 10` means: take the old score, add 10 and put it back in the box.', `let score = 0;\nscore = score + 10;\nconsole.log(score);\nscore = score + 10;\nconsole.log(score);`],
    ['A shortcut', '`+=` adds to a variable. `-=` takes away. Use `const` instead of `let` for something that must never change.', `const prize = 25;\nlet coins = 100;\ncoins += prize;\ncoins -= 5;\nconsole.log(coins);`],
  ], tasks: [
    { t: 'A player has 3 lives. They get hurt, so take 1 away. Then they find 2 hearts. Output the lives at the end.', start: `let lives = 3;\n\nconsole.log(lives);`, goals: [['It outputs 4', { out: ['4'] }], ['It changes lives two times', { re: /lives\s*(-=|\+=|=\s*lives|--|\+\+)[\s\S]*lives\s*(-=|\+=|=\s*lives|--|\+\+)/ }]], hint: 'Use `lives -= 1;` and then `lives += 2;`, before the `console.log`.', sol: `let lives = 3;\nlives -= 1;\nlives += 2;\nconsole.log(lives);` },
    { t: 'Fix this program! It should output `10` and then `20`.', start: `const points = 10;\nconsole.log(points);\nlet points = 20;\nconsole.log(points);`, goals: [['It outputs 10 and then 20', { out: ['10', '20'] }], ['It changes the variable', { re: /(^|[;\n])\s*points\s*(=|\+=|\*=)/ }]], hint: 'Something that changes needs `let` the first time, and nothing the second time.', sol: `let points = 10;\nconsole.log(points);\npoints = 20;\nconsole.log(points);` },
  ], quiz: [
    P(`let x = 5;\nx = 8;\nconsole.log(x);`, ['8', '5', '13', '5 then 8'], 'The new value replaces the old one.'),
    P(`let coins = 10;\ncoins += 5;\ncoins += 5;\nconsole.log(coins);`, ['20', '15', '10', '55'], '10 + 5 + 5 is 20.'),
    M('What does `lives -= 1` do?', ['Takes 1 away from lives', 'Makes lives equal to 1', 'Adds 1 to lives', 'Makes a new variable'], '-= takes away and saves the answer.'),
    M('Which word makes a value that can’t change?', ['const', 'let', 'log', 'stay'], 'const is short for constant.'),
    B(`let gems = 1;\ngems += 2;\nlet gems = 9;\nconsole.log(gems);`, 3, 'gems = 9;', 'gems already exists, so don’t write let again.'),
  ], gens: ['varChange', 'varChange2'] },
  { n: 'Mix Words and Values', e: '🧃', cards: [
    ['Glue with +', 'You can join text and variables with `+`. Don’t forget the space inside the quotes!', `let name = "Zoe";\nconsole.log("Hi " + name + "!");`],
    ['An easier way', 'Use **backticks** instead of quotes. Then drop values in with `${ }`. The backtick key is usually at the top left of a keyboard.', 'let name = "Zoe";\nlet age = 11;\nconsole.log(`${name} is ${age} years old.`);'],
    ['Math inside', 'You can even do math inside `${ }`.', 'let slices = 8;\nlet friends = 4;\nconsole.log(`Everyone gets ${slices / friends} slices.`);'],
  ], tasks: [
    { t: 'Use both variables to output exactly: `Max found 7 shells.`', start: `let name = "Max";\nlet shells = 7;\n`, goals: [['It outputs Max found 7 shells.', { out: ['Max found 7 shells.'] }], ['It uses both variables', { re: /(\$\{\s*name|name\s*\+|console\.log\(\s*name)[\s\S]*(\$\{\s*shells|\+\s*shells)/ }]], hint: 'With backticks: `${name}` puts the name in, and `${shells}` puts the number in.', sol: 'let name = "Max";\nlet shells = 7;\nconsole.log(`${name} found ${shells} shells.`);' },
    { t: 'Tickets cost 6 each. Output exactly: `5 tickets cost 30 coins.` Let the computer work out the 30.', start: `let tickets = 5;\nlet price = 6;\n`, goals: [['It outputs 5 tickets cost 30 coins.', { out: ['5 tickets cost 30 coins.'] }], ['It does the math itself', { re: /tickets\s*\*\s*price|price\s*\*\s*tickets/ }]], hint: 'Put the math inside: `${tickets * price}`.', sol: 'let tickets = 5;\nlet price = 6;\nconsole.log(`${tickets} tickets cost ${tickets * price} coins.`);' },
  ], quiz: [
    P('let n = 3;\nconsole.log(`I have ${n} cats`);', ['I have 3 cats', 'I have ${n} cats', 'I have n cats', '3'], '${n} is swapped for the value of n.'),
    P(`let n = "Leo";\nconsole.log("Hi" + n);`, ['HiLeo', 'Hi Leo', 'Hin', 'Hi + Leo'], 'There is no space in the quotes, so none appears.'),
    M('What goes around text that has `${ }` in it?', ['Backticks ` `', 'Double quotes " "', 'Brackets ( )', 'Nothing'], '${ } only works inside backticks.'),
    P('console.log(`${2 + 3} stars`);', ['5 stars', '2 + 3 stars', '23 stars', '${2 + 3} stars'], 'Math inside ${ } happens first.'),
    P('let n = 4;\nconsole.log("n is ${n}");', ['n is ${n}', 'n is 4', '4 is 4', 'nothing'], 'Those are normal quotes, not backticks, so nothing is swapped.'),
  ], gens: ['template', 'glue'] },
  { n: 'Ask a Question', e: '🙋', cards: [
    ['Listen to the player', '`prompt` shows a question and gives you the answer. The program waits until the player types one. Run it and try!', 'let name = prompt("What is your name?");\nconsole.log(`Nice to meet you, ${name}!`);'],
    ['Answers are text', 'An answer always comes back as a string, even if it looks like a number. So `+` glues it. Type 5 and see!', `let n = prompt("Pick a number");\nconsole.log(n + 1);`],
    ['Turn it into a number', '`Number( )` turns text into a real number, so math works.', 'let n = Number(prompt("Pick a number"));\nconsole.log(`One more is ${n + 1}`);'],
  ], tasks: [
    { t: 'Ask for the player’s favorite animal. Then output `I love ___ too!` with their answer.', start: ``, goals: [['It asks a question', { re: /prompt\s*\(/ }], ['If they type pandas, it outputs I love pandas too!', { in: ['pandas'], out: ['I love pandas too!'] }], ['It works for owls too', { in: ['owls'], out: ['I love owls too!'] }]], hint: 'Save the answer: `let animal = prompt("...");` Then use `${animal}` inside backticks.', sol: 'let animal = prompt("What animal do you love?");\nconsole.log(`I love ${animal} too!`);' },
    { t: 'Ask for the player’s age and output how old they’ll be in **10 years**. Output only the number.', start: `let age = prompt("How old are you?");\n`, goals: [['Age 9 gives 19', { in: ['9'], out: ['19'] }], ['Age 12 gives 22', { in: ['12'], out: ['22'] }]], hint: 'Wrap the question in `Number( )` before you add 10.', sol: `let age = Number(prompt("How old are you?"));\nconsole.log(age + 10);` },
  ], quiz: [
    M('What happens at a line with `prompt`?', ['The program waits for an answer', 'The question is skipped', 'The program ends', 'It makes a number'], 'Nothing else runs until the player answers.'),
    M('The player types 4. What does this output?', ['41', '5', '4 1', '14'], 'The answer is text, so + glues "4" and 1.', `let n = prompt("Number?");\nconsole.log(n + 1);`),
    M('The player types 4. What does this output?', ['5', '41', '4', 'nothing'], 'Number( ) makes it a real number.', `let n = Number(prompt("Number?"));\nconsole.log(n + 1);`),
    O('Put these in order to greet the player.', ['let name = prompt("Your name?");', 'let greeting = "Hello " + name;', 'console.log(greeting);'], 'Ask first, then build the greeting, then output it.'),
    M('Which line saves the player’s answer?', ['let color = prompt("Color?");', 'prompt("Color?");', 'console.log(prompt);', 'let prompt = "Color?";'], 'The answer goes into the variable color.'),
  ], gens: ['numOrText', 'template'] },
], project: { n: 'Story Maker', e: '📖', about: 'Ask the player for silly words, then tell a story that uses them.', start: `// Story Maker\nlet hero = prompt("Name a hero");\n`, steps: [
  ['Ask for at least 3 words', { re: /(prompt\s*\([\s\S]*){3}/ }], ['Save each answer in a variable', { re: /((let|const)\s+\w+\s*=\s*(Number\s*\(\s*)?prompt[\s\S]*){3}/ }], ['Tell a story with at least 3 `console.log` lines', { in: ['Ann', 'Bob', 'Cat', 'Dan', 'Eve', 'Fay'], see: l => l.length >= 3 }], ['Use the player’s words in the story', { in: ['Zork', 'Blip', 'Womp', 'Dan', 'Eve', 'Fay'], see: l => ['Zork', 'Blip', 'Womp'].every(w => l.join(' ').includes(w)) }]],
  sol: '// Story Maker\nlet hero = prompt("Name a hero");\nlet place = prompt("Name a place");\nlet food = prompt("Name a food");\nconsole.log(`Once upon a time, ${hero} moved to ${place}.`);\nconsole.log(`Everything there was made of ${food}!`);\nconsole.log(`${hero} was never hungry again.`);', ideas: ['Ask for a number and use it in the story', 'Draw a picture for the story with emoji', 'Add a surprise ending'] },
  boss: [P('let a = 2;\nlet b = a;\na = 10;\nconsole.log(`${a} and ${b}`);', ['10 and 2', '10 and 10', '2 and 2', 'a and b'], 'b got a copy of the old value. It doesn’t change later.'), B(`let name = "Ari";\nlet score = 5;\nscoer += 1;\nconsole.log(name + score);`, 3, 'score += 1;', 'scoer is spelled wrong.')],
  placeGens: ['varMath', 'varOrWord', 'varChange', 'template'],
  place: [P(`let score = 10;\nscore = score + 5;\nconsole.log(score);`, ['15', '10', '105', 'score'], '10 + 5 is 15.'), P(`let a = 3;\nlet b = 4;\na = b;\nconsole.log(a);`, ['4', '3', '7', 'b'], 'a gets the value of b.'), P('let pet = "cat";\nconsole.log(`My ${pet}`);', ['My cat', 'My pet', 'My ${pet}', 'cat'], '${pet} becomes cat.')] },

{ id: 'ifs', e: '🔀', n: 'Decisions', d: 'Teach your program to choose.', lessons: [
  { n: 'True or False?', e: '⚖️', cards: [
    ['Yes or no', 'A comparison is a question with two possible answers: `true` or `false`. `>` means greater than and `<` means less than.', `console.log(5 > 3);\nconsole.log(5 < 3);`],
    ['Same or different', '`===` asks “are these the same?” `!==` asks “are these different?” One `=` is something else: it **puts** a value in a variable.', `let pet = "cat";\nconsole.log(pet === "cat");\nconsole.log(pet !== "dog");`],
    ['Or equal', '`>=` means greater than **or equal to**. `<=` means less than or equal to.', `let age = 10;\nconsole.log(age >= 10);\nconsole.log(age > 10);\nconsole.log(age <= 9);`],
  ], tasks: [
    { t: 'You need to be at least 120 cm tall to ride. Output whether `height` is **120 or more**, using a comparison.', start: `let height = 125;\n`, goals: [['It outputs true', { out: ['true'] }], ['It uses >=', { re: /height\s*>=\s*120|120\s*<=\s*height/ }]], hint: 'Put the comparison inside: `console.log(height >= 120);`', sol: `let height = 125;\nconsole.log(height >= 120);` },
    { t: 'Ask for a password. Output `true` if it is `"banana"` and `false` if it isn’t.', start: `let word = prompt("Password?");\n`, goals: [['banana gives true', { in: ['banana'], out: ['true'] }], ['apple gives false', { in: ['apple'], out: ['false'] }]], hint: 'Compare with three equals signs: `word === "banana"`.', sol: `let word = prompt("Password?");\nconsole.log(word === "banana");` },
  ], quiz: [
    P(`console.log(7 >= 7);`, ['true', 'false', '7', '14'], '7 is equal to 7, and >= allows equal.'),
    M('Which asks “is score equal to 10?”', ['score === 10', 'score = 10', 'score > 10', 'score !== 10'], 'Three equals signs compare. One puts a value in.'),
    P(`let a = 4;\nconsole.log(a !== 4);`, ['false', 'true', '4', 'nothing'], 'a IS 4, so “different from 4” is false.'),
    P(`console.log("Cat" === "cat");`, ['false', 'true', 'Cat', 'cat'], 'Capital letters count, so these are different.'),
    M('Which is true?', ['3 < 9', '3 > 9', '3 === 9', '9 <= 3'], '3 is less than 9.'),
  ], gens: ['compare', 'compare2'] },
  { n: 'If and Else', e: '🚦', cards: [
    ['Only if…', 'The code inside the `{ }` runs only **if** the question in the brackets is true. Change the 30 to 10 and run it again.', `let temperature = 30;\nif (temperature > 25) {\n  console.log("Ice cream time!");\n}\nconsole.log("Have a nice day.");`],
    ['Otherwise…', '`else` runs when the answer is false. Exactly one of the two happens.', `let coins = 3;\nif (coins >= 5) {\n  console.log("You buy the hat.");\n} else {\n  console.log("Save up some more!");\n}`],
    ['React to the player', 'Mix `prompt` and `if` and your program feels alive.', `${PEN}pen.font = "150px sans-serif";\nlet answer = prompt("Do you like cheese?");\nif (answer === "yes") {\n  pen.fillText("🧀", 120, 200);\n} else {\n  pen.fillText("🥕", 120, 200);\n}`],
  ], tasks: [
    { t: 'Ask for a score. If it is **more than 50**, output `You win!` Otherwise output `Try again!`', start: `let score = Number(prompt("Your score?"));\n`, goals: [['60 gives You win!', { in: ['60'], out: ['You win!'] }], ['20 gives Try again!', { in: ['20'], out: ['Try again!'] }], ['Exactly 50 gives Try again!', { in: ['50'], out: ['Try again!'] }]], hint: 'Start with `if (score > 50) {` and don’t forget `} else {`.', sol: `let score = Number(prompt("Your score?"));\nif (score > 50) {\n  console.log("You win!");\n} else {\n  console.log("Try again!");\n}` },
    { t: 'Ask `Day or night?` If the answer is `night`, paint the canvas `"black"`. Otherwise paint it `"skyblue"`.', start: `${PEN}\n\npen.fillRect(0, 0, 400, 300);`, goals: [['night paints it black', { in: ['night'], draw: o => o.length && o.at(-1).k === 'clear' && o.at(-1).a[0] === 'black' }], ['day paints it skyblue', { in: ['day'], draw: o => o.length && o.at(-1).k === 'clear' && o.at(-1).a[0] === 'skyblue' }]], hint: 'Ask first, then use `if (time === "night")` with `pen.fillStyle = "black";` inside. Paint after that.', sol: `${PEN}let time = prompt("Day or night?");\nif (time === "night") {\n  pen.fillStyle = "black";\n} else {\n  pen.fillStyle = "skyblue";\n}\npen.fillRect(0, 0, 400, 300);` },
  ], quiz: [
    P(`let n = 3;\nif (n > 5) {\n  console.log("big");\n} else {\n  console.log("small");\n}`, ['small', 'big', 'big then small', 'nothing'], '3 is not more than 5, so else runs.'),
    P(`let n = 9;\nif (n > 5) {\n  console.log("big");\n}\nconsole.log("done");`, ['big then done', 'big', 'done', 'nothing'], 'The last line is outside the { }, so it always runs.'),
    M('When does the code inside `else { }` run?', ['When the question is false', 'Always', 'When the question is true', 'Never'], 'else means otherwise.'),
    B(`let age = 12;\nif (age > 9 {\n  console.log("Welcome!");\n}`, 2, 'if (age > 9) {', 'The closing bracket ) is missing.'),
    O('Put this program in order.', ['let lives = 0;', 'if (lives === 0) {', '  console.log("Game over");', '}'], 'Make the variable, ask the question, then the action inside { }.'),
  ], gens: ['ifElse', 'ifAfter'] },
  { n: 'More Choices', e: '🧭', cards: [
    ['Else if', 'Need more than two choices? Add `else if`. The computer checks from the top and stops at the **first** true one.', `let score = 75;\nif (score >= 90) {\n  console.log("Gold");\n} else if (score >= 70) {\n  console.log("Silver");\n} else {\n  console.log("Bronze");\n}`],
    ['Order matters', 'This one is buggy! A score of 95 gets Silver, because the first question is already true. Can you swap them?', `let score = 95;\nif (score >= 70) {\n  console.log("Silver");\n} else if (score >= 90) {\n  console.log("Gold");\n}`],
    ['A magic ball', '`Math.random()` gives a surprise number from 0 up to 1, like 0.27. Use as many `else if`s as you like.', `let luck = Math.random();\nif (luck < 0.3) {\n  console.log("Yes!");\n} else if (luck < 0.6) {\n  console.log("No way!");\n} else {\n  console.log("Ask again later.");\n}`],
  ], tasks: [
    { t: 'Ask for a traffic light color. For `red` output `Stop`, for `yellow` output `Slow down`, and for `green` output `Go`.', start: `let light = prompt("What color is the light?");\n`, goals: [['red outputs Stop', { in: ['red'], out: ['Stop'] }], ['yellow outputs Slow down', { in: ['yellow'], out: ['Slow down'] }], ['green outputs Go', { in: ['green'], out: ['Go'] }]], hint: 'Use `if`, then `else if`, then `else`. Compare with `===`.', sol: `let light = prompt("What color is the light?");\nif (light === "red") {\n  console.log("Stop");\n} else if (light === "yellow") {\n  console.log("Slow down");\n} else {\n  console.log("Go");\n}` },
    { t: 'Ask for a number. Output `positive` if it’s more than 0, `negative` if it’s less than 0, and `zero` if it’s 0.', start: `let n = Number(prompt("A number?"));\n`, goals: [['8 is positive', { in: ['8'], out: ['positive'] }], ['-3 is negative', { in: ['-3'], out: ['negative'] }], ['0 is zero', { in: ['0'], out: ['zero'] }]], hint: 'Two questions are enough. Whatever is left must be zero.', sol: `let n = Number(prompt("A number?"));\nif (n > 0) {\n  console.log("positive");\n} else if (n < 0) {\n  console.log("negative");\n} else {\n  console.log("zero");\n}` },
  ], quiz: [
    P(`let n = 10;\nif (n > 5) {\n  console.log("A");\n} else if (n > 8) {\n  console.log("B");\n} else {\n  console.log("C");\n}`, ['A', 'B', 'A then B', 'C'], 'It stops at the first true question.'),
    P(`let pet = "fish";\nif (pet === "dog") {\n  console.log("Woof");\n} else if (pet === "cat") {\n  console.log("Meow");\n} else {\n  console.log("???");\n}`, ['???', 'Woof', 'Meow', 'nothing'], 'Neither matched, so else runs.'),
    M('How many parts of an if / else if / else can run?', ['Only one', 'All of them', 'Two', 'It’s random'], 'The first true one wins.'),
    M('Where does plain `else` go?', ['At the very end', 'At the start', 'In the middle', 'Anywhere'], 'It catches everything that’s left.'),
    B(`let n = 2;\nif (n === 1) {\n  console.log("one");\n} else (n === 2) {\n  console.log("two");\n}`, 4, '} else if (n === 2) {', 'A question after else needs the word if.'),
  ], gens: ['elseIf', 'ifElse'] },
  { n: 'And, Or, Not', e: '🔗', cards: [
    ['Both must be true', '`&&` means **and**. You get in only if both sides are true.', `let hasTicket = true;\nlet age = 12;\nif (hasTicket && age >= 10) {\n  console.log("Come on in!");\n}`],
    ['One is enough', '`||` means **or**. Only one side has to be true. You’ll find `|` near the Enter key.', `let day = "Sunday";\nif (day === "Saturday" || day === "Sunday") {\n  console.log("Weekend!");\n}`],
    ['Flip it', '`!` means **not**. It turns true into false, and false into true.', `let raining = false;\nif (!raining) {\n  console.log("Let’s go outside!");\n}`],
  ], tasks: [
    { t: 'The secret door needs **both** the name `Ada` and the code `42`. Output `Open!` or `Locked!`', start: `let name = prompt("Name?");\nlet code = prompt("Code?");\n`, goals: [['Ada and 42 opens', { in: ['Ada', '42'], out: ['Open!'] }], ['Ada and 11 stays locked', { in: ['Ada', '11'], out: ['Locked!'] }], ['Bob and 42 stays locked', { in: ['Bob', '42'], out: ['Locked!'] }]], hint: 'Join two questions with `&&`. The code is text, so compare it with `"42"`.', sol: `let name = prompt("Name?");\nlet code = prompt("Code?");\nif (name === "Ada" && code === "42") {\n  console.log("Open!");\n} else {\n  console.log("Locked!");\n}` },
    { t: 'Ask for a pet. If it’s a `cat` **or** a `dog`, output `Furry!` Otherwise output `Interesting!`', start: `let pet = prompt("What pet?");\n`, goals: [['cat is furry', { in: ['cat'], out: ['Furry!'] }], ['dog is furry', { in: ['dog'], out: ['Furry!'] }], ['snake is interesting', { in: ['snake'], out: ['Interesting!'] }]], hint: 'Write the whole question twice: `pet === "cat" || pet === "dog"`.', sol: `let pet = prompt("What pet?");\nif (pet === "cat" || pet === "dog") {\n  console.log("Furry!");\n} else {\n  console.log("Interesting!");\n}` },
  ], quiz: [
    P(`console.log(true && false);`, ['false', 'true', 'true false', 'nothing'], 'And needs both to be true.'),
    P(`console.log(true || false);`, ['true', 'false', 'true false', 'nothing'], 'Or needs only one.'),
    P(`let done = false;\nconsole.log(!done);`, ['true', 'false', '!done', 'done'], 'Not false is true.'),
    M('You can swim if it’s warm AND you have a towel. Which code fits?', ['warm && towel', 'warm || towel', '!warm && towel', 'warm + towel'], '&& means both.'),
    P(`let age = 15;\nif (age > 10 && age < 13) {\n  console.log("tween");\n} else {\n  console.log("other");\n}`, ['other', 'tween', 'tween then other', 'nothing'], '15 is not less than 13, so the whole question is false.'),
  ], gens: ['andOr', 'compare2'] },
], project: { n: 'Choose Your Adventure', e: '🗝️', about: 'Write a story where the player decides what happens next.', start: `// Choose your adventure\nconsole.log("You find a dark cave.");\nlet choice = prompt("Go in or run away?");\n`, steps: [
  ['Ask the player to choose at least 2 times', { re: /(prompt\s*\([\s\S]*){2}/ }], ['Use `if` and `else`', { re: /if\s*\([\s\S]*else/ }], ['Use `else if` for a third choice', { re: /else\s+if\s*\(/ }], ['Compare answers with `===`', { re: /===/ }], ['The program runs with no errors', { in: ['x', 'x', 'x', 'x', 'x', 'x'], see: l => l.length > 0 }]],
  sol: `// Choose your adventure\nconsole.log("You find a dark cave.");\nlet choice = prompt("Go in or run away?");\nif (choice === "go in") {\n  console.log("A dragon looks up at you!");\n} else if (choice === "run away") {\n  console.log("You trip over a treasure chest!");\n} else {\n  console.log("You stand still. A bat lands on your head.");\n}\nlet next = prompt("Say hello or hide?");\nif (next === "hide") {\n  console.log("Nobody finds you. The end.");\n} else {\n  console.log("You make a new friend. The end.");\n}`, ideas: ['Draw a scene for each choice', 'Give the player a health score', 'Use Math.random( ) for a surprise'] },
  boss: [P(`let a = 5;\nif (a > 3 && a !== 5) {\n  console.log("X");\n} else if (a === 5 || a === 6) {\n  console.log("Y");\n} else {\n  console.log("Z");\n}`, ['Y', 'X', 'Z', 'X then Y'], 'a is 5, so the first question is false and the second is true.'), B(`let team = "blue";\nif (team = "red") {\n  console.log("Go red!");\n}`, 2, 'if (team === "red") {', 'One = puts a value in. Use === to compare.')],
  placeGens: ['compare', 'compare2', 'ifElse', 'ifAfter', 'elseIf', 'andOr'],
  place: [P(`let n = 7;\nif (n > 10) {\n  console.log("big");\n} else {\n  console.log("small");\n}`, ['small', 'big', 'big then small', 'nothing'], '7 is not more than 10.'), P(`let age = 9;\nif (age >= 9 && age < 13) {\n  console.log("yes");\n} else {\n  console.log("no");\n}`, ['yes', 'no', 'true', 'nothing'], '9 fits both rules.'), M('Which asks “is x the same as 5?”', ['x === 5', 'x = 5', 'x !== 5', 'x => 5'], '=== compares two values.')] },

{ id: 'loops', e: '🔁', n: 'Loops', d: 'Do things again and again without typing them again.', lessons: [
  { n: 'Repeat With For', e: '➿', cards: [
    ['Stop copying!', 'A **for loop** repeats code. This one runs 5 times. Change the 5 and see what happens.', `for (let i = 0; i < 5; i++) {\n  console.log("Hip hip hooray!");\n}`],
    ['Three parts', '`let i = 0` starts counting at 0. `i < 3` means keep going while this is true. `i++` adds 1 each time.', `for (let i = 0; i < 3; i++) {\n  console.log(i);\n}`],
    ['Use the counter', '`i` changes every time around, so you can use it for math or drawing.', `${PEN}pen.fillStyle = "dodgerblue";\nfor (let i = 0; i < 6; i++) {\n  pen.fillRect(30 + i * 60, 130, 40, 40);\n}`],
  ], tasks: [
    { t: 'Use a loop to output `Woof!` 4 times.', start: ``, goals: [['It outputs Woof! 4 times', { out: ['Woof!', 'Woof!', 'Woof!', 'Woof!'] }], ['It uses a for loop', { re: /for\s*\(/ }], ['It has only one console.log', { no: /console[\s\S]*console/ }]], hint: 'Start with `for (let i = 0; i < 4; i++) {`', sol: `for (let i = 0; i < 4; i++) {\n  console.log("Woof!");\n}` },
    { t: 'Draw 8 boxes in a row with one loop. Use `i` so they don’t land on top of each other.', start: `${PEN}pen.fillStyle = "teal";\nfor (let i = 0; i < 8; i++) {\n\n}`, goals: [['It draws 8 boxes', { draw: o => has(o, 'box').length === 8 }], ['They are all in different places', { draw: o => new Set(has(o, 'box').map(c => c.a[0] + ',' + c.a[1])).size === 8 }], ['It has only one fillRect line', { no: /fillRect[\s\S]*fillRect/ }]], hint: 'Make x depend on i: `pen.fillRect(10 + i * 50, 130, 30, 30);`', sol: `${PEN}pen.fillStyle = "teal";\nfor (let i = 0; i < 8; i++) {\n  pen.fillRect(10 + i * 50, 130, 30, 30);\n}` },
  ], quiz: [
    P(`for (let i = 0; i < 3; i++) {\n  console.log(i);\n}`, ['0 then 1 then 2', '1 then 2 then 3', '0 then 1 then 2 then 3', '3'], 'It starts at 0 and stops before 3.'),
    M('How many times does this output Hi?', ['6', '5', '7', '1'], 'i goes 0, 1, 2, 3, 4, 5. That’s 6 times.', `for (let i = 0; i < 6; i++) {\n  console.log("Hi");\n}`),
    M('What does `i++` do?', ['Adds 1 to i', 'Doubles i', 'Outputs i', 'Ends the loop'], 'It’s short for i = i + 1.'),
    P(`for (let i = 0; i < 3; i++) {\n  console.log(i * 10);\n}`, ['0 then 10 then 20', '10 then 20 then 30', '0 then 1 then 2', '30'], 'i is 0, 1, 2, and each is multiplied by 10.'),
    B(`for (let i = 0; i < 4; i++ {\n  console.log("jump");\n}`, 1, 'for (let i = 0; i < 4; i++) {', 'The closing bracket ) is missing after i++.'),
  ], gens: ['forCount', 'forSay'] },
  { n: 'Count Your Way', e: '👣', cards: [
    ['Start anywhere', 'Loops don’t have to start at 0. And `<=` includes the last number.', `for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}`],
    ['Bigger steps', '`i += 2` counts by twos. Use any step you like.', `for (let i = 0; i <= 10; i += 2) {\n  console.log(i);\n}`],
    ['Go backwards', '`i--` counts down. Make sure the middle part matches!', `for (let i = 5; i > 0; i--) {\n  console.log(i);\n}\nconsole.log("Liftoff!");`],
  ], tasks: [
    { t: 'Output the 5 times table with a loop: `5`, `10`, `15`, `20`, `25`.', start: ``, goals: [['It outputs 5, 10, 15, 20, 25', { out: ['5', '10', '15', '20', '25'] }], ['It uses a for loop', { re: /for\s*\(/ }]], hint: 'Count from 1 to 5 and output `i * 5`, or count up with `i += 5`.', sol: `for (let i = 1; i <= 5; i++) {\n  console.log(i * 5);\n}` },
    { t: 'Add up all the numbers from 1 to 10 with a loop. Output only the total.', start: `let total = 0;\n\nconsole.log(total);`, goals: [['It outputs 55', { out: ['55'] }], ['A loop does the adding', { re: /for\s*\([\s\S]*total\s*(\+=|=\s*total\s*\+)/ }]], hint: 'Inside the loop, write `total += i;`. The `console.log` goes after the loop.', sol: `let total = 0;\nfor (let i = 1; i <= 10; i++) {\n  total += i;\n}\nconsole.log(total);` },
  ], quiz: [
    P(`for (let i = 2; i <= 6; i += 2) {\n  console.log(i);\n}`, ['2 then 4 then 6', '2 then 4', '2 then 3 then 4 then 5 then 6', '0 then 2 then 4'], 'It counts by twos, and <= includes 6.'),
    P(`for (let i = 3; i > 0; i--) {\n  console.log(i);\n}`, ['3 then 2 then 1', '3 then 2 then 1 then 0', '1 then 2 then 3', '0 then 1 then 2'], 'It stops when i is no longer more than 0.'),
    P(`let sum = 0;\nfor (let i = 1; i <= 3; i++) {\n  sum += i;\n}\nconsole.log(sum);`, ['6', '3', '1 then 3 then 6', '0'], '1 + 2 + 3 is 6, shown once at the end.'),
    M('Which loop counts 1, 2, 3, 4?', ['for (let i = 1; i <= 4; i++)', 'for (let i = 0; i < 4; i++)', 'for (let i = 1; i < 4; i++)', 'for (let i = 4; i > 1; i--)'], 'Start at 1 and include 4.'),
    M('What does `i += 10` do each time around?', ['Adds 10 to i', 'Repeats 10 times', 'Makes i equal to 10', 'Outputs 10'], 'It takes steps of 10.'),
  ], gens: ['forStep', 'forSum'] },
  { n: 'While Loops', e: '⏳', cards: [
    ['Keep going while…', 'A **while loop** repeats as long as its question is true. It’s great when you don’t know how many times you’ll need.', `let energy = 3;\nwhile (energy > 0) {\n  console.log("Jump!");\n  energy -= 1;\n}\nconsole.log("So tired...");`],
    ['Danger: forever loops', 'If nothing inside changes, the loop never ends! I’ll stop your program if that happens. Run this, then fix it by adding `fuel -= 1;`.', `let fuel = 3;\nwhile (fuel > 0) {\n  let speed = 10;\n}\nconsole.log("Landed!");`],
    ['Ask until it’s right', 'Here the loop keeps asking until the answer is correct.', `let answer = "";\nwhile (answer !== "4") {\n  answer = prompt("What is 2 + 2?");\n}\nconsole.log("Correct!");`],
  ], tasks: [
    { t: 'Start with 20 cookies. A monster eats 6 at a time. While there are cookies left (more than 0), output `Munch`. Then output `All gone!`', start: `let cookies = 20;\n`, goals: [['Munch 4 times, then All gone!', { out: ['Munch', 'Munch', 'Munch', 'Munch', 'All gone!'] }], ['It uses a while loop', { re: /while\s*\(/ }]], hint: 'Inside the loop, output Munch **and** take away 6 cookies.', sol: `let cookies = 20;\nwhile (cookies > 0) {\n  console.log("Munch");\n  cookies -= 6;\n}\nconsole.log("All gone!");` },
    { t: 'Keep asking `Are we there yet?` until the answer is `yes`. Then output `Finally!`', start: `let answer = "no";\n`, goals: [['It stops at yes', { in: ['no', 'no', 'yes'], out: ['Finally!'] }], ['It works right away too', { in: ['yes'], out: ['Finally!'] }], ['It uses a while loop', { re: /while\s*\(/ }]], hint: 'The question is `answer !== "yes"`. Inside, change `answer` with `prompt(...)`, and no `let`.', sol: `let answer = "no";\nwhile (answer !== "yes") {\n  answer = prompt("Are we there yet?");\n}\nconsole.log("Finally!");` },
  ], quiz: [
    P(`let n = 1;\nwhile (n < 10) {\n  n = n * 2;\n}\nconsole.log(n);`, ['16', '8', '10', '1'], '1, 2, 4, 8, 16. It stops once n isn’t less than 10.'),
    M('What’s wrong here?', ['It never ends', 'It never starts', 'It outputs 5 once', 'Nothing'], 'n never changes, so n > 0 is always true.', `let n = 5;\nwhile (n > 0) {\n  console.log(n);\n}`),
    P(`let n = 3;\nwhile (n > 0) {\n  console.log(n);\n  n -= 1;\n}`, ['3 then 2 then 1', '3 then 2 then 1 then 0', '3', '2 then 1 then 0'], 'It stops when n is 0.'),
    M('When is a while loop a good choice?', ['When you don’t know how many times', 'When you want to draw a box', 'When you want it once', 'Never'], 'Like asking until the answer is right.'),
    P(`let n = 0;\nwhile (n > 5) {\n  console.log("in");\n}\nconsole.log("out");`, ['out', 'in', 'in then out', 'nothing'], '0 is not more than 5, so the loop never starts.'),
  ], gens: ['whileDown', 'whileDouble'] },
  { n: 'Loops With a Twist', e: '🌀', cards: [
    ['A loop in a loop', 'The inside loop runs all the way through **each time** the outside loop goes once. That’s how you make a grid.', `${PEN}pen.fillStyle = "coral";\nfor (let row = 0; row < 4; row++) {\n  for (let col = 0; col < 6; col++) {\n    pen.fillRect(30 + col * 60, 30 + row * 65, 40, 40);\n  }\n}`],
    ['Even or odd?', '`%` gives the **remainder** after dividing. If `i % 2 === 0`, the number is even.', `console.log(7 % 2);\nconsole.log(8 % 2);\nconsole.log(10 % 3);`],
    ['Take turns', 'Put an `if` inside a loop to do something different each time.', `${PEN}for (let i = 0; i < 8; i++) {\n  pen.fillStyle = "gold";\n  if (i % 2 === 0) {\n    pen.fillStyle = "purple";\n  }\n  pen.fillRect(i * 50, 100, 50, 100);\n}`],
  ], tasks: [
    { t: 'Count from 1 to 6. For even numbers output `even`, and for odd numbers output `odd`.', start: `for (let i = 1; i <= 6; i++) {\n\n}`, goals: [['It outputs odd, even, odd, even, odd, even', { out: ['odd', 'even', 'odd', 'even', 'odd', 'even'] }], ['It uses %', { re: /%/ }]], hint: 'Inside the loop: `if (i % 2 === 0) { console.log("even"); } else { ... }`', sol: `for (let i = 1; i <= 6; i++) {\n  if (i % 2 === 0) {\n    console.log("even");\n  } else {\n    console.log("odd");\n  }\n}` },
    { t: 'Use a loop inside a loop to draw a grid with **3 rows of 5** boxes.', start: `${PEN}pen.fillStyle = "seagreen";\n`, goals: [['It draws 15 boxes', { draw: o => has(o, 'box').length === 15 }], ['3 rows and 5 columns', { draw: o => new Set(has(o, 'box').map(b => b.a[1])).size === 3 && new Set(has(o, 'box').map(b => b.a[0])).size === 5 }], ['It has a loop in a loop', { re: /for\s*\([\s\S]*for\s*\(/ }]], hint: 'The outside loop counts rows (for y). The inside loop counts columns (for x).', sol: `${PEN}pen.fillStyle = "seagreen";\nfor (let row = 0; row < 3; row++) {\n  for (let col = 0; col < 5; col++) {\n    pen.fillRect(20 + col * 75, 30 + row * 85, 60, 60);\n  }\n}` },
  ], quiz: [
    P(`console.log(9 % 4);`, ['1', '2', '2.25', '36'], '4 goes into 9 twice, with 1 left over.'),
    M('How many stars does this draw?', ['12', '7', '4', '3'], '3 rows times 4 columns is 12.', `for (let r = 0; r < 3; r++) {\n  for (let c = 0; c < 4; c++) {\n    pen.fillText("⭐", c * 50, r * 50);\n  }\n}`),
    P(`for (let i = 1; i <= 4; i++) {\n  if (i % 2 === 0) {\n    console.log(i);\n  }\n}`, ['2 then 4', '1 then 3', '1 then 2 then 3 then 4', '4'], 'Only even numbers have remainder 0.'),
    M('Which is true only for even numbers?', ['n % 2 === 0', 'n % 2 === 1', 'n / 2 === 0', 'n * 2 === 0'], 'Even numbers divide by 2 with nothing left over.'),
    P(`for (let a = 0; a < 2; a++) {\n  for (let b = 0; b < 2; b++) {\n    console.log(a + b);\n  }\n}`, ['0 then 1 then 1 then 2', '0 then 1 then 2', '0 then 2', '1 then 2 then 3'], '0+0, 0+1, 1+0, 1+1.'),
  ], gens: ['remainder', 'gridCount'] },
], project: { n: 'Pattern Painter', e: '🎨', about: 'Use loops to paint a pattern that would take forever by hand.', start: `// Pattern Painter\n${PEN}${BG('navy')}`, steps: [
  ['Paint a background', { draw: o => has(o, 'clear').length }], ['Use a loop inside a loop', { re: /for\s*\([\s\S]*for\s*\(/ }], ['Draw at least 30 shapes', { draw: o => o.filter(x => x.k !== 'clear').length >= 30 }], ['Use `if` to change something in the pattern', { re: /if\s*\(/ }], ['Use at least 2 different colors for the shapes', { draw: o => new Set(o.filter(x => x.k !== 'clear').map(x => x.k === 'line' ? x.a[4] : x.a.at(-1))).size >= 2 }]],
  sol: `// Pattern Painter\n${PEN}${BG('navy')}for (let row = 0; row < 5; row++) {\n  for (let col = 0; col < 7; col++) {\n    pen.fillStyle = "gold";\n    if ((row + col) % 2 === 0) {\n      pen.fillStyle = "deepskyblue";\n    }\n    pen.fillRect(15 + col * 55, 15 + row * 57, 40, 40);\n  }\n}`, ideas: ['Make the shapes grow with i', 'Use Math.random() * 40 for the size', 'Try a checkerboard'] },
  boss: [P(`let out = "";\nfor (let i = 3; i > 0; i--) {\n  out += i;\n}\nconsole.log(out);`, ['321', '6', '3 then 2 then 1', '123'], 'out is a string, so += glues each number on.'), B(`let n = 0;\nwhile (n < 3) {\n  console.log("tick");\n  n - 1;\n}`, 4, '  n += 1;', 'n - 1 doesn’t change n, so the loop would never end.')],
  placeGens: ['forCount', 'forSay', 'forStep', 'forSum', 'whileDown', 'whileDouble', 'gridCount'],
  place: [P(`for (let i = 1; i <= 3; i++) {\n  console.log(i * 2);\n}`, ['2 then 4 then 6', '1 then 2 then 3', '2 then 4', '6'], 'i is 1, 2 and 3, and each is doubled.'), P(`let n = 10;\nwhile (n > 3) {\n  n -= 3;\n}\nconsole.log(n);`, ['1', '4', '3', '10'], '10, 7, 4, 1. Then 1 > 3 is false.'), P(`let t = 0;\nfor (let i = 0; i < 4; i++) {\n  t += i;\n}\nconsole.log(t);`, ['6', '10', '4', '0'], '0 + 1 + 2 + 3 is 6.')] },
);
