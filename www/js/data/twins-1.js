// A second version of every idea question. When someone misses a question, they see the answer and why.
// Then this one comes back in its place: the same idea, but a different right answer, so it can't just be remembered.
//   'unit/lesson': { number of the question: [question, [right, ...wrong], why, code?] }     lesson: its number, its k, or boss
// Questions that run code don't need one. twist.js changes the words and numbers in those, and runs them to get the answer.
window.TWINS = {
'bk-first/tour': {
  0: ['You need one more **say** block. What do you do?', ['Drag one off the shelf', 'Press Run again', 'Tap the trash can', 'Tap the stage'], 'The shelf holds as many new blocks as you want.'],
  1: ['You press Run, but one block does nothing. What could be the reason?', ['It isn’t joined to the others', 'It’s too small', 'It’s the wrong color', 'It’s on the screen'], 'Only blocks joined to “when Run is pressed” will run.'],
  2: ['A block says `Hello!` and you want it to say `Bye!`. What do you do?', ['Tap Hello! and type', 'Tap the word say', 'Drag it to the trash can', 'Press Run twice'], 'The words are in the white part, and that’s the part you can change.'],
  3: ['Where do blocks go that should happen again and again?', ['In the mouth of a repeat', 'Under the repeat', 'Above the repeat', 'On the shelf'], 'Only what’s in the mouth is repeated.'],
  4: ['You drag a block back onto the shelf. What happens to it?', ['It’s thrown away', 'It runs', 'It’s copied', 'It turns white'], 'The shelf works like the trash can: drop a block there and it’s gone.'],
},
'bk-first/1': {
  1: ['Which one is most like a program?', ['A recipe you follow step by step', 'A photo of a cake', 'An oven', 'A shopping bag'], 'A program is a list of steps, just like a recipe.'],
  2: ['You have three blocks. Which one runs last?', ['The bottom one', 'The top one', 'The middle one', 'The newest one'], 'The computer goes from top to bottom, so the bottom one is last.'],
},
'bk-first/2': {
  0: ['You want to move a star lower on the stage. What do you change?', ['y', 'x', 'The color', 'The size'], 'y is how far down. x is how far across.'],
  1: ['Where does this fish show up?', ['Near the bottom', 'Near the top', 'In the middle', 'Off the stage'], 'y is 270 and the stage is 300 tall, so it’s near the bottom.', [['stamp', '🐟', 200, 270, 50]]],
  2: ['What do you see when this runs?', ['A gold circle on green', 'Only green', 'Only a red circle', 'Nothing'], 'The paint goes first, and the circle goes on top of it.', [['clear', 'green'], ['circle', 200, 150, 50, 'gold']]],
  3: ['Which circle is the smallest?', [[['circle', 300, 280, 15, 'blue']], [['circle', 10, 10, 60, 'blue']], [['circle', 50, 90, 35, 'blue']], [['circle', 5, 20, 80, 'blue']]], 'The third number is the size, and 15 is the smallest one.'],
},
'bk-first/3': {
  1: ['You want to say Hip 20 times. What’s the easiest way?', ['One say inside a repeat', '20 say blocks', 'A bigger say block', 'Press Run 20 times'], 'A repeat does the work, so you only need one block.'],
  3: ['Your pictures change too fast to see. Which block helps?', ['wait', 'say', 'stamp', 'beep'], 'Wait takes a short break, so your eyes can keep up.'],
},
'bk-first/4': {
  1: ['The program asks “Pet?” and you type `cat`. What is the ask block now?', ['cat', 'Pet?', '1', 'ask'], 'The ask block turns into whatever the player typed.'],
  2: ['The player types Zoe. What does this say?', ['Bye Zoe', 'Bye Who?', 'Zoe Bye', 'Bye'], 'The answer goes where the ask block is.', [['say', ['join', 'Bye ', ['ask', 'Who?']]]]],
  3: ['You join `ice` and `cream`. What do you get?', ['icecream', 'ice cream', 'ice then cream', 'ice+cream'], 'Join doesn’t add a space. If you want one, you have to type it.'],
},
'bk-first/boss': { 1: ['You stamp a dog, and then you paint the stage. What do you see?', ['Only the paint', 'The dog on the paint', 'Half a dog', 'Two dogs'], 'New things go on top, so the paint covers the dog.'] },
'bk-think/0': {
  1: ['A game has to remember how many coins you have. What does it use?', ['A variable', 'A wait block', 'A color', 'A repeat'], 'A variable keeps a value, so the game can use it later.'],
  3: ['Which block makes score 0 again?', [[['set', 'score', 0]], [['change', 'score', 0]], [['say', { v: 'score' }]], [['change', 'score', 1]]], 'Set puts a new value in. Change only adds to the old one.'],
},
'bk-think/1': {
  1: ['Which number **can** come from random 5 to 8?', ['6', '4', '9', '0'], 'It picks any whole number from 5 to 8, and those two count too.'],
  3: ['A treasure is always in the same place, so the game gets boring. What helps?', ['A random place', 'A bigger treasure', 'A wait block', 'A louder beep'], 'With random, it’s somewhere new each time.'],
},
'bk-think/2': {
  1: ['The question in an if-else is **true**. Which part runs?', ['Only the first part', 'Only the else part', 'Both parts', 'No part'], 'True runs the first part. False runs the else part.'],
  2: ['Which one is false?', [[['>', 2, 9]], [['<', 2, 9]], [['=', 4, 4]], [['>', 9, 2]]], '2 isn’t bigger than 9.'],
},
'bk-think/3': {
  1: ['You want to ask again and again **until** the answer is right. When does the loop go around again?', ['When the answer is wrong', 'When the answer is right', 'Always 10 times', 'Never'], 'Repeat until keeps going while it’s false, and stops when it’s true.'],
  3: ['“Pizza **or** pasta” is false when...', ['There is no pizza and no pasta', 'There is only pizza', 'There is only pasta', 'There are both'], 'Or needs at least one of them to be true.'],
},
'bk-think/boss': { 1: ['A player has 2 lives. What happens?', ['It says Careful', 'Nothing', 'It says 2', 'It says Careful twice'], '2 is smaller than 3, so the if runs.', [['set', 'lives', 2], ['if', ['<', { v: 'lives' }, 3], [['say', 'Careful']]]]] },
'bk-move/0': {
  0: ['Which block moves something to the left?', [[['change', 'x', -5]], [['change', 'x', 5]], [['change', 'y', 5]], [['change', 'y', -5]]], 'x is how far across, so a smaller x is more to the left.'],
  1: ['Your cat leaves a long trail of cats behind it. What’s missing in forever?', ['Paint the stage', 'A beep', 'A bigger cat', 'Stop'], 'Paint covers the old picture before you draw the new one.'],
  2: ['This ball never gets anywhere. How do you fix it?', ['Move set above forever', 'Use a bigger ball', 'Add a wait', 'Add another set'], 'Set puts y back at 0 each time around. Above forever, it only happens once.', [['forever', [['set', 'y', 0], ['change', 'y', 3], ['circle', 200, { v: 'y' }, 20, 'red']]]]],
  3: ['You change **change x by 10** to **change x by 2**. What happens?', ['It moves slower', 'It moves faster', 'It gets smaller', 'It moves down'], 'It takes smaller steps, so it’s slower.'],
},
'bk-move/1': {
  0: ['The player holds the **up** key. What happens?', ['It moves up', 'It moves down', 'It moves right', 'Nothing'], 'y gets smaller, and a smaller y is higher.', [['forever', [['if', ['key', 'up'], [['change', 'y', -4]]], ['stamp', '🎈', 200, { v: 'y' }, 50]]]]],
  1: ['A key check is **above** forever. What goes wrong?', ['It only checks once, at the start', 'It checks too often', 'The keys swap places', 'Nothing goes wrong'], 'Only things inside forever keep happening.'],
  2: ['Which one means “the player fell off the bottom”?', [[['>', { v: 'y' }, 300]], [['<', { v: 'y' }, 0]], [['>', { v: 'x' }, 400]], [['=', { v: 'y' }, 0]]], 'The stage is 300 tall, so a y above 300 is below the bottom.'],
  3: ['What should the left key do?', [[['change', 'x', -5]], [['change', 'x', 5]], [['change', 'y', -5]], [['set', 'x', 400]]], 'Left means a smaller x.'],
},
'bk-move/2': {
  0: ['x is 90. Is this true?', ['No', 'Yes', 'Only at the start', 'You can’t tell'], '90 is smaller than 150, but it isn’t bigger than 100. And needs both.', [['if', ['and', ['>', { v: 'x' }, 100], ['<', { v: 'x' }, 150]], []]]],
  1: ['A ball with speed 7 hits the right wall and bounces. What is its speed now?', ['-7', '7', '0', '14'], 'It flips to the other sign, so it goes back the way it came.'],
  2: ['A cat is at x 100 and a mouse is at x 104, both at the same height. How does the game know they touch?', ['The numbers are close', 'The pictures look alike', 'The mouse squeaks', 'The player says so'], 'The computer can’t see. It compares the places.'],
  3: ['Speed is 4. Which way does it go?', ['Down', 'Up', 'Left', 'It stays still'], 'y gets 4 bigger each time, and a bigger y is lower.', [['change', 'y', { v: 'speed' }]]],
},
'bk-move/3': {
  0: ['**Set lives to 3** is inside forever. What goes wrong?', ['You can never lose', 'You lose right away', 'The game is slower', 'Nothing goes wrong'], 'Lives go back to 3 each time around. It belongs above forever.'],
  1: ['The player lost, and the game should be over. Which block do you use?', ['stop the program', 'wait 1 seconds', 'paint the stage', 'forever'], 'Stop ends the whole program.'],
  2: ['You win with 10 stars. Which question checks for that?', [[['>', { v: 'stars' }, 9]], [['<', { v: 'stars' }, 10]], [['=', { v: 'stars' }, 0]], [['<', { v: 'stars' }, 9]]], 'Bigger than 9 means 10 or more.'],
},
'bk-move/boss': {
  0: ['What does this do?', ['Moves right until x is 300, then stays', 'Moves left forever', 'Nothing', 'Moves right and off the stage'], 'x only gets bigger while it’s smaller than 300.', [['forever', [['if', ['<', { v: 'x' }, 300], [['change', 'x', 5]]], ['stamp', '🐇', { v: 'x' }, 150, 50]]]]],
  1: ['Which of these should happen only once in a game?', ['Set lives to 3', 'Check the keys', 'Paint the stage', 'Move the player'], 'Starting values go first, one time. The rest goes on and on.'],
},
'start/0': {
  1: ['What’s wrong with `console.log(Good dog);`?', ['The quotes are missing', 'It needs more dogs', 'The dot is wrong', 'Nothing'], 'Words need quotes around them, or JavaScript thinks they’re code.'],
  2: ['Which one of these is a string?', ['"42 cats"', '42', 'console', 'log'], 'A string has quotes around it, even if there’s a number in it.'],
},
'start/1': { 2: ['How do you write 20 divided by 4?', ['20 / 4', '20 ÷ 4', '20 : 4', '20 % 4'], 'The slash divides, and the star multiplies.'] },
'start/2': {
  0: ['You want to move a box lower. Which number gets bigger?', ['y', 'x', 'The width', 'The color'], 'y is how far down.'],
  1: ['A canvas is 400 wide and 300 tall. Where is x 400, y 300?', ['The bottom right corner', 'The top left corner', 'The middle', 'The top right corner'], 'It’s all the way across and all the way down.'],
  2: ['Which box is the furthest to the right?', ['pen.fillRect(350, 40, 10, 10);', 'pen.fillRect(10, 290, 10, 10);', 'pen.fillRect(200, 200, 10, 10);', 'pen.fillRect(60, 0, 10, 10);'], 'The first number is x, and 350 is the biggest one.'],
  3: ['What color is this box?', ['Green', 'Gold', 'Black', 'Half and half'], 'The pen was gold, but it changed to green before it drew anything.', 'pen.fillStyle = "gold";\npen.fillStyle = "green";\npen.fillRect(50, 50, 80, 80);'],
},
'start/3': {
  1: ['Your code has a typing mistake, so it doesn’t work. What’s that called?', ['A bug', 'A string', 'A comment', 'A loop'], 'Any mistake in code is a bug, and every coder makes them.'],
  3: ['Why doesn’t `console.Log("Hi");` work?', ['The L should be a small l', 'Hi needs a number', 'The dot is too much', 'It needs two lines'], 'Big and small letters matter in JavaScript.'],
  4: ['You forgot to close a bracket on line 6. Which line might the error point at?', ['Line 7', 'Line 1', 'No line at all', 'Line 60'], 'JavaScript often notices a bit too late, so check the line before too.'],
},
'vars/0': { 2: ['Which name does **not** work for a variable?', ['my pet', 'myPet', 'pet2', 'my_pet'], 'A name can’t have spaces in it.'] },
'vars/1': {
  2: ['`coins` is 8. What is it after `coins += 3`?', ['11', '3', '5', '83'], '`+=` adds to what’s already there.'],
  3: ['You write `const pi = 3;` and then `pi = 4;`. What happens?', ['An error', 'pi is 4', 'pi is 7', 'pi is 34'], 'A const can’t change. Use let for things that change.'],
},
'vars/2': { 2: ['Why does `"Hi ${name}"` show the text `${name}` instead of a name?', ['It has normal quotes', 'name is too long', 'It needs a +', 'The $ is wrong'], '`${ }` only works inside backticks.'] },
'vars/3': {
  0: ['Which one stops and waits for the player to type?', ['prompt', 'console.log', 'let', 'Number'], 'prompt asks a question and waits for the answer.'],
  1: ['The player types 7. What does this output?', ['72', '9', '7 2', '14'], 'The answer is text, so + sticks the 2 on the end.', 'let age = prompt("Age?");\nconsole.log(age + 2);'],
  2: ['The player types 7. What does this output?', ['9', '72', '7', 'nothing'], 'Number turns the text into a real number, so + adds.', 'let age = Number(prompt("Age?"));\nconsole.log(age + 2);'],
  4: ['A program has only this line: `prompt("Your pet?");`. What’s the problem?', ['The answer isn’t saved', 'It asks twice', 'It needs a number', 'It never asks'], 'Put `let pet =` in front, and the answer is kept.'],
},
'ifs/0': {
  1: ['What does `score = 10` do?', ['Puts 10 in score', 'Asks if score is 10', 'Adds 10 to score', 'Outputs 10'], 'One = puts a value in. Three === ask if they’re the same.'],
  4: ['Which is false?', ['8 < 2', '2 < 8', '8 > 2', '2 <= 8'], '8 isn’t smaller than 2.'],
},
'ifs/1': { 2: ['`age` is 5. Which part of `if (age > 8) { A } else { B }` runs?', ['B', 'A', 'A and B', 'No part'], '5 > 8 is false, so else runs.'] },
'ifs/2': {
  2: ['The first question in an if / else if / else is true. What happens to the rest?', ['It’s skipped', 'It runs too', 'It’s an error', 'Only else runs'], 'As soon as one part runs, JavaScript is done with all of them.'],
  3: ['What goes after `else if (...) { }` to catch everything that’s left?', ['else { }', 'if (all) { }', 'end { }', 'else while { }'], 'A plain else at the end is for when nothing else was true.'],
},
'ifs/3': { 3: ['You’re happy if there’s cake **or** ice cream. Which code fits?', ['cake || iceCream', 'cake && iceCream', '!cake || !iceCream', 'cake = iceCream'], '|| means at least one of them is true.'] },
'loops/0': {
  1: ['How many times does this output Go?', ['9', '8', '10', '1'], 'i goes from 0 to 8, and that’s 9 times.', 'for (let i = 0; i < 9; i++) {\n  console.log("Go");\n}'],
  2: ['`n` is 6. What is it after `n++`?', ['7', '6', '12', '5'], '++ makes it 1 bigger.'],
},
'loops/1': {
  3: ['Which loop counts 5, 4, 3, 2, 1?', ['for (let i = 5; i > 0; i--)', 'for (let i = 5; i > 0; i++)', 'for (let i = 1; i < 5; i++)', 'for (let i = 5; i > 1; i--)'], 'It starts at 5, takes 1 away each time, and stops before 0.'],
  4: ['A loop should count 0, 5, 10, 15. What does it do each time around?', ['i += 5', 'i = 5', 'i++', 'i * 5'], '`i += 5` adds 5 to i.'],
},
'loops/2': {
  1: ['This loop should count 1, 2, 3. What does it need?', ['n += 1 inside the loop', 'A bigger number than 3', 'A second loop', 'Nothing, it works'], 'If n never changes, `n <= 3` stays true forever.', 'let n = 1;\nwhile (n <= 3) {\n  console.log(n);\n}'],
  3: ['You want to do something exactly 12 times. Which loop is best?', ['for', 'while', 'if', 'prompt'], 'A for loop counts for you. While is for when you don’t know how many times.'],
},
'loops/3': {
  1: ['How many dots does this draw?', ['10', '7', '5', '2'], '2 rows of 5 make 10.', 'for (let r = 0; r < 2; r++) {\n  for (let c = 0; c < 5; c++) {\n    pen.fillRect(c * 30, r * 30, 5, 5);\n  }\n}'],
  3: ['Which is true only for **odd** numbers?', ['n % 2 === 1', 'n % 2 === 0', 'n / 2 === 1', 'n + 1 === 2'], 'If you split an odd number in twos, there’s 1 left over.'],
},
'funcs/0': { 2: ['You wrote a function `dance`, but nothing happens. What’s missing?', ['dance();', 'function dance', 'let dance;', 'dance = 1;'], 'A function only runs when you call it, with brackets after its name.'] },
'funcs/1': { 2: ['You call `greet("Mia")` for `function greet(who)`. What is `who`?', ['"Mia"', '"greet"', '"who"', 'Nothing'], 'A parameter gets the value you put between the brackets.'] },
'funcs/2': { 2: ['You want to use a function’s answer in a sum: `add(2, 3) * 10`. What must add do?', ['return the answer', 'console.log the answer', 'draw the answer', 'Nothing special'], 'Only return hands the value back, so the program can use it.'] },
'funcs/3': {
  1: ['`let secret = 1;` is inside function `a`. Function `b` uses `secret`. What happens?', ['An error', 'It gets 1', 'It gets 0', 'It makes a copy'], 'A variable made inside a function only lives there.'],
  3: ['You need the same 10 lines in three places. What’s the best way?', ['One function, called 3 times', 'Copy them 3 times', 'One very long line', 'Three programs'], 'If you need to change it later, you only change it once.'],
},
'lists/0': { 2: ['What’s the index of the **third** item?', ['2', '3', '4', 'third'], 'Counting starts at 0, so it goes 0, 1, 2.'] },
'lists/1': {
  2: ['`a` is `[1, 2, 3]`. What is it after `a.pop()`?', ['[1, 2]', '[2, 3]', '[1, 2, 3, 4]', '[ ]'], 'pop takes off the last one.'],
  4: ['What does `pets.push("fish");` do?', ['Adds fish at the end', 'Takes fish out', 'Finds fish', 'Adds fish at the start'], 'push puts something new at the end of a list.'],
},
'lists/2': { 3: ['How many times does this loop go around?', ['5', '4', '6', '1'], 'It goes around once for each item, and there are 5.', 'for (let n of [9, 8, 7, 6, 5]) {\n  console.log(n);\n}'] },
'lists/3': {
  0: ['Which one gives 0, 1, 2, 3 or 4?', ['Math.floor(Math.random() * 5)', 'Math.floor(Math.random() * 4)', 'Math.random(5)', 'Math.floor(5)'], 'Times 5 gives five different numbers, starting at 0.'],
  2: ['How long is `[ ]`?', ['0', '1', '2', 'It has no length'], 'It’s an empty list, so there’s nothing in it.'],
  3: ['What does `Math.floor(7.2)` give you?', ['7', '8', '7.2', '2'], 'floor always goes down to the whole number.'],
  4: ['`Math.random() < 0.25` is true about...', ['1 out of 4 times', 'Half the time', 'Every time', 'Never'], 'random gives a number from 0 up to 1, and a quarter of those are below 0.25.'],
},
'objects/0': {
  1: ['What’s wrong with `{ name = "Bo" }`?', ['The = should be a colon', 'Bo needs no quotes', 'name needs a dot', 'Nothing'], 'In an object, a colon goes between the name and the value.'],
  2: ['What does `dog.age` give you?', ['The age of the dog', 'The dog of the age', 'A new dog', 'The word age'], 'First the object, then a dot, then the fact you want.'],
},
'objects/1': { 2: ['How do you give `hero` 10 more coins?', ['hero.coins += 10;', 'coins.hero + 10;', 'hero += 10;', 'hero.coins = 10;'], '+= adds to the coins that are already there.'] },
'objects/2': { 1: ['What is `pets[1].name`?', ['The name of the second pet', 'The name of the first pet', 'All the names', 'The number 1'], '[1] is the second one, because counting starts at 0.'] },
'objects/3': {
  2: ['You found what you were looking for, so the loop can stop. What do you write?', ['break;', 'stop;', 'return 0', 'end loop;'], 'break ends the loop right there.'],
  4: ['What does `list.filter(n => n > 10)` keep?', ['Only numbers above 10', 'The first 10 numbers', 'Only the number 10', 'Numbers below 10'], 'filter keeps the ones where the question is true.'],
},
'games/canvas': {
  0: ['What do you need before you can write `pen.fillRect(...)`?', ['A pen from getContext("2d")', 'A loop', 'A second canvas', 'A keyboard'], 'The canvas is the paper. getContext gives you the pen.'],
  1: ['What does `document.querySelector("canvas")` do?', ['Finds the canvas on the page', 'Draws a canvas', 'Wipes the canvas', 'Makes the canvas bigger'], 'You have to find it before you can draw on it.'],
  2: ['You write `fillText("Hi", 20, 0)`, and you can’t see the words. Why?', ['They’re above the top edge', 'They’re too far right', 'The words are too short', 'Text can’t be drawn'], 'y is where the **bottom** of the words is. At 0, the letters stick out above the canvas.'],
  4: ['What does `pen.stroke()` do?', ['Draws the line you planned', 'Starts a new path', 'Picks a color', 'Moves the pen'], 'moveTo and lineTo only plan the line. stroke draws it.'],
},
'games/1': {
  0: ['You want to run `draw` about 10 times each second. What do you write?', ['setInterval(draw, 100);', 'setInterval(draw, 10);', 'setInterval(100, draw);', 'draw(10);'], 'A second is 1000 milliseconds, and 1000 / 10 is 100.'],
  1: ['What does `y += 4;` do?', ['Moves it down', 'Moves it up', 'Moves it right', 'Moves it left'], 'y is how far down, so a bigger y is lower.'],
  2: ['Your ball leaves a long red smear. What did you forget?', ['Painting the background first', 'Making the ball smaller', 'A second ball', 'Stopping the timer'], 'The background covers the old ball, so you only see the new one.'],
  3: ['speed is 6. What is it after `speed = -speed;`?', ['-6', '6', '0', '12'], 'It gets the other sign, so the ball goes the other way.'],
  4: ['x starts at 100 and gets 20 smaller each time draw runs. What is x after 3 times?', ['40', '60', '80', '97'], '100, then 80, 60, 40.'],
},
'games/2': {
  0: ['The player presses the right arrow. What is `event.key`?', ['"ArrowRight"', '"right"', 'true', '"x += 5"'], 'event.key is the name of the key, as text.'],
  1: ['What is `event.offsetY` for a click?', ['How far down it was', 'How far across it was', 'How long it took', 'Which key it was'], 'offsetX is across and offsetY is down.'],
  2: ['Which line moves the player right when the right arrow is pressed?', ['if (event.key === "ArrowRight") { x += 10; }', 'if (event.key === "ArrowRight") { x -= 10; }', 'if (event.key = "ArrowRight") { y += 10; }', 'if (ArrowRight) { x += 10; }'], 'The key’s name is text, so it needs quotes. And right means a bigger x.'],
  3: ['Which one is a function without a name?', ['() => { x += 1; }', 'function jump() { }', 'jump();', '{ x: 1 }'], 'The arrow => makes a function you can use right there.'],
},
'games/3': {
  2: ['A star is right above you, but far away. Which check says you’re **not** touching?', ['The one for y', 'The one for x', 'The one for color', 'The one for score'], 'x is the same, but y is very different. That’s why you need both.'],
  3: ['What does `Math.abs(5 - 12)` give?', ['7', '-7', '17', '0'], '5 - 12 is -7, and abs takes the minus sign away.'],
  4: ['Players say they get hit when they aren’t even close. How do you fix `< 60`?', ['Use a smaller number, like < 30', 'Use a bigger number, like < 90', 'Use > 60', 'Take the check away'], 'A smaller number means they have to be closer.'],
},
'games/4': {
  0: ['The score goes back to 0 all the time. What’s wrong?', ['let score = 0; is inside draw', 'The score is too big', 'The timer is too slow', 'The canvas is too small'], 'draw runs again and again, so the score starts over each time.'],
  1: ['The game is over. How do you stop everything from moving?', ['clearInterval(timer);', 'setInterval(timer);', 'timer = draw;', 'draw.stop;'], 'It stops the timer, so draw doesn’t run any more.'],
  2: ['A cloud leaves on the right. How do you send it back to the left side?', ['cloud.x = 0;', 'cloud.y = 0;', 'cloud = 0;', 'cloud.x += 400;'], 'x 0 is the left edge.'],
  3: ['The rock is impossible to dodge. What do you do?', ['Make its speed smaller', 'Make its speed bigger', 'Take the score away', 'Paint it red'], 'A slower rock gives the player more time.'],
},
'games/boss': { 0: ['speed starts at 10. What happens?', ['It slows down, then goes back', 'It gets faster and faster', 'It stays still', 'It moves at the same speed'], 'speed gets smaller each time. When it’s below 0, x gets smaller too.', 'function draw() {\n  x += speed;\n  speed -= 1;\n}\nsetInterval(draw, 33);'] },
};

// Questions that run code, but where new words or numbers wouldn't change enough. They have a second version too.
for (const [at, more] of Object.entries({
'bk-move/3': {
  3: ['What does this program say?', ['Go', '3', 'Go then Go', 'Nothing'], 'n goes 1, 2, 3, and up to 5. Then it says Go and stops.', [['set', 'n', 0], ['forever', [['change', 'n', 1], ['if', ['=', { v: 'n' }, 5], [['say', 'Go'], ['stop']]]]]]],
},
'vars/0': {
  1: ['What does this code output?', ['pet', 'hamster', 'pet hamster', 'nothing'], 'With quotes it’s only a word, not the variable.', 'let pet = "hamster";\nconsole.log("pet");'],
  3: ['What does this code output?', ['7', '27', 'b - a', '-7'], '10 - 3 is 7.', 'let a = 3;\nlet b = 10;\nconsole.log(b - a);'],
},
'vars/2': {
  3: ['What does this code output?', ['12 legs', '${3 * 4} legs', '34 legs', '3 * 4 legs'], 'The sum inside ${ } is worked out first.', 'console.log(`${3 * 4} legs`);'],
  4: ['What does this code output?', ['Hi ${pet}', 'Hi Rex', 'Hi pet', 'Rex'], 'These are normal quotes. ${ } only works in backticks.', 'let pet = "Rex";\nconsole.log("Hi ${pet}");'],
},
'ifs/2': {
  1: ['What does this code output?', ['Pond', 'Tree', 'Pond then Bowl', 'Bowl'], 'The first question is false and the second is true, so else is skipped.', 'let pet = "frog";\nif (pet === "bird") {\n  console.log("Tree");\n} else if (pet === "frog") {\n  console.log("Pond");\n} else {\n  console.log("Bowl");\n}'],
},
'ifs/3': {
  0: ['What does this code output?', ['true', 'false', 'true then true', 'nothing'], '&& is true only if both sides are true, and here they are.', 'console.log(true && true);'],
  1: ['What does this code output?', ['false', 'true', 'false then false', 'nothing'], '|| needs at least one true, and there isn’t one.', 'console.log(false || false);'],
  2: ['What does this code output?', ['false', 'true', '!done', 'nothing'], '! turns true into false.', 'let done = true;\nconsole.log(!done);'],
},
'loops/3': {
  4: ['What does this code output?', ['0 then 0 then 0 then 1', '0 then 1 then 2 then 3', '1 then 1', '0 then 0'], 'It multiplies each a with each b: 0 * 0, 0 * 1, 1 * 0 and 1 * 1.', 'for (let a = 0; a < 2; a++) {\n  for (let b = 0; b < 2; b++) {\n    console.log(a * b);\n  }\n}'],
},
'lists/0': {
  1: ['What does this code output?', ['3', '2', '30', '7'], 'length is how many items there are, and there are 3.', 'let a = [30, 7, 12];\nconsole.log(a.length);'],
},
'lists/1': {
  0: ['What does this code output?', ['4', '3', '5', '9'], 'It starts with 2 items, and each push adds one more.', 'let a = [7, 8];\na.push(9);\na.push(9);\nconsole.log(a.length);'],
},
'funcs/0': {
  1: ['What does this code output?', ['Moo! then Moo!', 'Moo!', 'nothing', 'cow then cow'], 'Making a function does nothing yet. Here it’s called two times.', 'function cow() {\n  console.log("Moo!");\n}\ncow();\ncow();'],
},
'funcs/boss': {
  1: ['What does this code output?', ['50', '1', '51', 'An error'], 'There’s no let inside the function, so it changes the x from outside.', 'let x = 1;\nfunction change() {\n  x = 50;\n}\nchange();\nconsole.log(x);'],
},
'objects/1': {
  4: ['What does this code output?', ['undefined', '0', 'Rex', 'color'], 'This dog has no color, and JavaScript says undefined for that.', 'let dog = { name: "Rex", age: 4 };\nconsole.log(dog.color);'],
},
'objects/2': {
  4: ['What does this code output?', ['1', '2', '0', '8'], 'push adds an object, and pop takes the last one off again.', 'let a = [];\na.push({ id: 7 });\na.push({ id: 8 });\na.pop();\nconsole.log(a.length);'],
},
'objects/boss': {
  1: ['What does this code output?', ['1', '2', '3', '9'], 'Only 9 is more than 6, so filter keeps one.', 'let team = [{ p: 4 }, { p: 9 }, { p: 6 }];\nconsole.log(team.filter(t => t.p > 6).length);'],
},
})) window.TWINS[at] = { ...window.TWINS[at], ...more };
