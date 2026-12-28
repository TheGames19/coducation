// The Blocks course. How a lesson in any course is written:
//   cards: [title, text, code]                    things to read and run
//   tasks: { t, start, goals, hint, sol }         things to code (goals: see Runner.goals)
//   quiz:  P(code, [right, ...wrong], why)        "What does this program say?"
//          M(question, [right, ...wrong], why, code?)
//          B(code, line, fixedLine, why)          tap the line with the bug
//          O(question, [lines in order], why)     put the lines in order
//   place: 3 questions for the starting quiz. placeGens: which fresh questions it may use too.
//          Keep both on topic, and free of things only Coducation has (like everyFrame).
//   k:     the name a lesson's progress is saved under. Only for a lesson added later, so the others keep their stars
//   gens:  names from GENS in lessons.js          fresh questions every time
const P = (c, o, x) => ({ t: 'mc', q: 'What does this program say?', c, o, x, run: true });
const M = (q, o, x, c) => ({ t: 'mc', q, c, o, x });
const B = (c, line, fix, x) => ({ t: 'bug', q: 'Tap the line with the bug.', c, line, fix, x });
const O = (q, i, x) => ({ t: 'order', q, i, x });
const has = (ops, k, f = () => true) => ops.filter(o => o.k === k && f(...o.a));

// In this course code is a list of blocks (see SPEC in blocks.js), and `tools` names the blocks on offer.
const V = n => ({ v: n });
const BK1 = ['say', 'beep'], BK2 = ['clear', 'circle', 'box', 'stamp'], BK3 = [...BK1, ...BK2, 'repeat', 'wait'], BK4 = ['say', 'ask', 'join', 'stamp', 'clear', 'repeat'];
const BK5 = ['set', 'change', 'say', 'ask', 'join', 'repeat', 'stamp', 'clear'], BK6 = ['set', 'change', 'say', 'asknum', 'join', '+', '-', '*', '/', 'random', 'repeat', 'stamp', 'circle', 'clear'], BK7 = ['if', 'ifelse', '=', '<', '>', 'set', 'change', 'say', 'ask', 'asknum', 'join', 'random', '+'], BK8 = [...BK7, 'count', 'until', 'repeat', 'and', 'or', 'not', '*', 'circle', 'stamp', 'clear'];
const BK9 = ['forever', 'set', 'change', 'clear', 'stamp', 'circle', 'box', 'random'], BK10 = [...BK9, 'if', 'key', '=', '<', '>'], BK11 = [...BK10, 'and', 'or', 'not', '+', '-', 'beep', 'say', 'join'], BK12 = [...BK11, 'stop', 'ifelse'];

window.UNITS = [
{ course: 'blocks', id: 'bk-first', e: '🧱', n: 'First Blocks', d: 'Snap blocks together to talk, draw and repeat.', lessons: [
  { k: 'tour', n: 'Meet the Blocks', e: '🧰', tools: ['say', 'stamp', 'clear', 'repeat'], cards: [
    ['The shelf', 'New blocks wait on the **shelf**. It’s on the left on a computer, and at the bottom on a phone. Drag a **say** block out of it and drop it in the big space.', [['say', 'Hello!']]],
    ['Snap them together', 'One block here is floating on its own. Drag it under the other **say** until you see a gray shape, then let go. **Snap!** Now press **Run**.', { go: [['say', 'I’m connected']], loose: [[24, 220, [['say', 'Me too!']]]], vars: [] }],
    ['Fill in the white parts', 'Tap a **white part** to type your own words or numbers. A part with a small arrow opens a list to pick from. Try a new animal and a new color!', [['clear', 'skyblue'], ['stamp', '🐱', 200, 150, 100]]],
    ['Blocks with a mouth', 'Some blocks have a **mouth** that holds other blocks. **Repeat** does everything in its mouth again and again. Drag the floating **say** into it, then press Run.', { go: [['repeat', 3, []]], loose: [[24, 260, [['say', 'Yum!']]]], vars: [] }],
    ['Throw it away', 'Don’t want a block? Drag it to the **trash can**, or back to the shelf. Throw away the block that says Oops!', [['say', 'Keep me'], ['say', 'Oops!']]],
  ], tasks: [
    { t: 'The `Go!` block is floating on its own. Snap it on under `Ready`, then press Run.', start: { go: [['say', 'Ready']], loose: [[24, 220, [['say', 'Go!']]]], vars: [] }, goals: [['It says Ready, then Go!', { out: ['Ready', 'Go!'] }]], hint: 'Drag the floating block until a gray shape shows up under **say Ready**, then let go.', sol: [['say', 'Ready'], ['say', 'Go!']] },
    { t: 'Throw away the `Oops!` block. Then change `cat` to `dog`.', start: [['say', 'Oops!'], ['say', 'cat']], goals: [['The Oops! block is gone', { see: s => !s.includes('Oops!') }], ['It only says dog', { out: ['dog'] }]], hint: 'A block takes the ones under it along when you drag it. So move the **cat** block away first, or put it back after.', sol: [['say', 'dog']] },
    { t: 'Put the **say** block in the mouth of the **repeat**, so it says `Hop!` 3 times.', start: [['repeat', 3, []], ['say', 'Hop!']], goals: [['It says Hop! 3 times', { out: ['Hop!', 'Hop!', 'Hop!'] }], ['It uses a repeat', { re: /for \(/ }]], hint: 'Drag **say** into the gap in the middle of the **repeat** block.', sol: [['repeat', 3, [['say', 'Hop!']]]] },
  ], quiz: [
    M('Where do you get new blocks?', ['From the shelf', 'From the Run button', 'From the trash can', 'From the stage'], 'Drag a block off the shelf and drop it in the big space.'),
    M('A block is floating on its own. What happens to it when you press Run?', ['It’s skipped', 'It runs first', 'It runs twice', 'It gets deleted'], 'Only blocks joined to “when Run is pressed” will run.'),
    M('Which part of a block do you tap to type your own words?', ['The white part', 'The colored edge', 'The bump at the bottom', 'The corner'], 'White parts are for your words and numbers.'),
    M('Which block has a mouth for other blocks?', [[['repeat', 3, []]], [['say', 'Open wide!']], [['clear', 'red']], [['stamp', '👄', 200, 150, 90]]], 'The blocks in the mouth of a repeat happen again and again.'),
    M('How do you throw a block away?', ['Drag it to the trash can', 'Press Run', 'Tap its white part', 'Snap it under another block'], 'You can also drag it back to the shelf.'),
  ], gens: ['bkSay', 'bkLast'] },
  { n: 'Talk to Me', e: '💬', tools: BK1, cards: [
    ['Your first program', 'A **program** is a list of instructions for a computer. These blocks are a program! Press **Run** to start it.', [['say', 'Hello, world!']]],
    ['Top to bottom', 'The computer starts at the top and does one block at a time. Drag another **say** block from the side and snap it on the bottom.', [['say', 'Knock knock!'], ['say', 'Who’s there?']]],
    ['Change the words', 'Click the white part of a block to type your own words. To throw a block away, drag it back to the side.', [['say', 'My name is Bitsy'], ['beep', 600], ['say', 'What’s yours?']]],
  ], tasks: [
    { t: 'Make your program say `Hello!`', start: [], goals: [['It says Hello!', { out: ['Hello!'] }]], hint: 'Drag a **say** block and snap it under **when Run is pressed**.', sol: [['say', 'Hello!']] },
    { t: 'Finish the countdown: say `3`, `2`, `1` and then `Blast off!`', start: [['say', '3']], goals: [['It counts 3, 2, 1', { has: ['3', '2', '1'] }], ['It ends with Blast off!', { out: ['3', '2', '1', 'Blast off!'] }]], hint: 'You need four **say** blocks in a row. Type different words in each.', sol: [['say', '3'], ['say', '2'], ['say', '1'], ['say', 'Blast off!']] },
  ], quiz: [
    P([['say', 'cat'], ['say', 'dog']], ['cat then dog', 'dog then cat', 'only cat', 'nothing'], 'The computer starts at the top.'),
    M('What is a program?', ['A list of instructions', 'A kind of computer', 'A game you buy', 'A robot'], 'A program tells the computer what to do, step by step.'),
    M('Which block runs first?', ['The top one', 'The bottom one', 'The biggest one', 'All at the same time'], 'It goes from top to bottom.'),
    O('Put the joke in order.', ['say Why did the cookie cry?', 'say I don’t know. Why?', 'say Because it felt crumby!'], 'The question comes first and the funny part comes last.'),
  ], gens: ['bkSay', 'bkLast'] },
  { n: 'Paint the Stage', e: '🎨', tools: BK2, cards: [
    ['Drawing blocks', '**Paint the stage** fills the background. **Stamp** draws any emoji you type. Press Run!', [['clear', 'skyblue'], ['stamp', '🐶', 200, 150, 120]]],
    ['Where does it go?', '**x** is how far **across**. **y** is how far **down**. The stage is 400 wide and 300 tall, so the middle is x 200, y 150. Move the ball!', [['circle', 60, 150, 40, 'red']]],
    ['Layers', 'New things go **on top** of old things. Paint the background first, or it covers everything!', [['clear', 'navy'], ['circle', 200, 150, 100, 'gold'], ['stamp', '🚀', 200, 150, 90]]],
  ], tasks: [
    { t: 'Put a **red** circle in the middle of the stage: x `200`, y `150`.', start: [], goals: [['A circle is in the middle', { draw: o => has(o, 'circle', (x, y) => x === 200 && y === 150).length }], ['It’s red', { draw: o => has(o, 'circle', (x, y, r, c) => c === 'red').length }]], hint: 'Use the **circle** block. Check x, y and the color.', sol: [['circle', 200, 150, 50, 'red']] },
    { t: 'Make a scene! Paint the background first, then add at least **three** stamps.', start: [], goals: [['It paints the background first', { draw: o => o[0] && o[0].k === 'clear' }], ['It has 3 or more stamps', { draw: o => has(o, 'write').length >= 3 }]], hint: '**Paint the stage** goes at the top. Give each stamp a different x so they don’t hide each other.', sol: [['clear', 'green'], ['stamp', '🐄', 80, 200, 60], ['stamp', '🐖', 200, 200, 60], ['stamp', '🐓', 320, 200, 60]] },
  ], quiz: [
    M('What does x change?', ['How far across', 'How far down', 'The color', 'The size'], 'x goes across and y goes down.'),
    M('Where does this rocket show up?', ['Near the top', 'Near the bottom', 'In the middle', 'Off the stage'], 'y is only 30, so it’s near the top.', [['stamp', '🚀', 200, 30, 50]]),
    M('What do you see when this runs?', ['Only blue', 'A red circle on blue', 'Only red', 'Nothing'], 'The paint goes on last, so it covers the circle.', [['circle', 200, 150, 50, 'red'], ['clear', 'blue']]),
    M('Which circle is the biggest?', [[['circle', 50, 50, 90, 'red']], [['circle', 90, 90, 20, 'red']], [['circle', 300, 200, 40, 'red']], [['circle', 200, 250, 60, 'red']]], 'The size number decides how big it is.'),
  ], gens: ['bkWhere', 'bkSize'] },
  { n: 'Do It Again', e: '🔁', tools: BK3, cards: [
    ['Repeat', 'Don’t copy a block ten times. Put it inside a **repeat** block! Everything inside happens again and again.', [['repeat', 5, [['say', 'Ha!']]]]],
    ['Inside or outside?', 'Only the blocks **inside** repeat. What’s below runs once, at the end.', [['repeat', 3, [['say', 'Clap!']]], ['say', 'The end']]],
    ['Take a break', '**Wait** stops for a moment, so you can see each step.', [['repeat', 3, [['clear', 'gold'], ['stamp', '😀', 200, 150, 120], ['wait', 0.5], ['clear', 'navy'], ['stamp', '😴', 200, 150, 120], ['wait', 0.5]]]]],
  ], tasks: [
    { t: 'Cheer! Use a **repeat** to say `Hooray!` 4 times.', start: [], goals: [['It says Hooray! 4 times', { out: ['Hooray!', 'Hooray!', 'Hooray!', 'Hooray!'] }], ['It uses a repeat', { re: /for \(/ }]], hint: 'Put one **say** inside a **repeat**, and change the number to 4.', sol: [['repeat', 4, [['say', 'Hooray!']]]] },
    { t: 'Say `Knock` 3 times with a repeat. Then say `Who is there?` just once.', start: [['repeat', 3, []]], goals: [['It says Knock 3 times', { see: s => s.filter(x => x === 'Knock').length === 3 }], ['It asks once, at the end', { out: ['Knock', 'Knock', 'Knock', 'Who is there?'] }], ['It uses a repeat', { re: /for \(/ }]], hint: 'One **say** goes inside the repeat. The other snaps on underneath it.', sol: [['repeat', 3, [['say', 'Knock']]], ['say', 'Who is there?']] },
  ], quiz: [
    P([['repeat', 2, [['say', 'Hop']]], ['say', 'Stop']], ['Hop then Hop then Stop', 'Hop then Stop', 'Hop then Stop then Hop then Stop', 'Stop'], 'Only Hop is inside the repeat.'),
    M('Why use a repeat block?', ['So you don’t copy blocks', 'To make it louder', 'To stop the program', 'To change the color'], 'One block inside a repeat can do the work of a hundred.'),
    P([['repeat', 2, [['say', 'Tick'], ['say', 'Tock']]]], ['Tick then Tock then Tick then Tock', 'Tick then Tick then Tock then Tock', 'Tick then Tock', 'Tick'], 'It does everything inside, then starts again.'),
    M('What does wait do?', ['Takes a short break', 'Ends the program', 'Repeats a block', 'Asks a question'], 'After the wait, the program carries on.'),
  ], gens: ['bkRepeat', 'bkInOut'] },
  { n: 'Ask and Answer', e: '🙋', tools: BK4, cards: [
    ['Ask a question', 'The round **ask** block asks something and waits. Then it **becomes** the answer! Here, say shows what you typed.', [['say', ['ask', 'What’s your favorite animal?']]]],
    ['Stick words together', '**Join** glues two pieces into one. Put a space at the end of the first piece, or the words get squished.', [['say', ['join', 'I love ', 'pizza']]]],
    ['Put them together', 'Round blocks fit inside white spaces. This is an **ask** inside a **join** inside a **say**.', [['say', ['join', 'Hello, ', ['ask', 'What’s your name?']]], ['stamp', '👋', 200, 150, 120]]],
  ], tasks: [
    { t: 'Ask `What is your name?` and then say the answer back.', start: [['say', 'Hi!']], goals: [['It asks a question', { re: /prompt/ }], ['It says the answer', { in: ['Zoe'], see: s => s.some(x => x.includes('Zoe')) }]], hint: 'Drop an **ask** block right into the white part of a **say** block.', sol: [['say', 'Hi!'], ['say', ['ask', 'What is your name?']]] },
    { t: 'Make a friendly robot. If I type `tacos`, it should say `I like tacos too!`. You’ll need **two** joins.', start: [], goals: [['It asks a question', { re: /prompt/ }], ['It answers in a sentence', { in: ['tacos'], has: ['I like tacos too!'] }], ['It works with any food', { in: ['soup'], has: ['I like soup too!'] }]], hint: 'Join `I like ` with another join. The second one joins the **ask** with ` too!`. Mind the spaces!', sol: [['say', ['join', 'I like ', ['join', ['ask', 'What food do you like?'], ' too!']]]] },
  ], quiz: [
    P([['say', ['join', 'sun', 'flower']]], ['sunflower', 'sun flower', 'sun then flower', 'join'], 'Join adds nothing in between.'),
    M('What does the ask block turn into?', ['The answer', 'The question', 'A number', 'Nothing'], 'Whatever the player types takes its place.'),
    M('The player types Max. What does this say?', ['Hi Max', 'Hi Name?', 'Max Hi', 'Hi'], 'The answer goes where the ask block is.', [['say', ['join', 'Hi ', ['ask', 'Name?']]]]),
    M('How do you put a space between two joined words?', ['Type it after the first word', 'Use a wait block', 'Use two say blocks', 'You can’t'], 'A space is a character too, like a letter.'),
  ], gens: ['bkJoin', 'bkJoin2'] },
], project: { n: 'Emoji Theater', e: '🎭', about: 'Put on a little show with a stage, characters and a story.', tools: [...BK3, 'ask', 'join'], start: [['clear', 'skyblue'], ['stamp', '🐻', 100, 180, 80]], steps: [
    ['Paint a background', { draw: o => has(o, 'clear').length }], ['Use at least 3 stamps', { in: ['Bo'], draw: o => has(o, 'write').length >= 3 }], ['Say at least 2 things', { in: ['Bo'], see: s => s.length >= 2 }], ['Use a repeat', { re: /for \(/ }]],
    sol: [['clear', 'skyblue'], ['stamp', '🐻', 100, 180, 80], ['say', 'Bear is hungry.'], ['wait', 1], ['repeat', 3, [['stamp', '🍯', 300, 180, 60], ['beep', 700], ['wait', 0.4]]], ['say', 'Honey! Yum yum yum.'], ['stamp', '😋', 200, 80, 60]], ideas: ['Ask the audience for a name', 'Change the background between scenes', 'Add a beep when something funny happens'] },
  boss: [P([['say', 'A'], ['repeat', 2, [['say', 'B']]], ['say', 'C']], ['A then B then B then C', 'A then B then C', 'A then B then C then B then C', 'B then B'], 'Only B is inside the repeat.'), M('The background covers your drawing. How do you fix it?', ['Move the paint block to the top', 'Make the drawing bigger', 'Add a wait', 'Repeat the drawing'], 'New things go on top, so paint first.')],
  placeGens: ['bkSay', 'bkLast', 'bkRepeat', 'bkInOut'],
  place: [P([['say', 'one'], ['say', 'two']], ['one then two', 'two then one', 'only two', 'nothing'], 'It runs from the top.'), P([['repeat', 3, [['say', 'Go']]]], ['Go then Go then Go', 'Go', '3', 'Go then 3'], 'It repeats 3 times.'), P([['repeat', 2, [['say', 'Clap']]], ['say', 'Bow']], ['Clap then Clap then Bow', 'Clap then Bow then Clap then Bow', 'Clap then Bow', 'Bow then Clap then Clap'], 'Only Clap is inside the repeat.')] },

{ course: 'blocks', id: 'bk-think', e: '🧠', n: 'Remember and Choose', d: 'Variables, math, luck and decisions.', lessons: [
  { n: 'Boxes for Things', e: '📦', tools: BK5, cards: [
    ['Meet variables', 'A **variable** is like a box with a name on it. **Set** puts something in the box. Drag out the round block with its name to use what’s inside.', [['set', 'score', 10], ['say', V('score')]]],
    ['Change it', '**Change** adds to what’s already there. Use a minus number to take away.', [['set', 'score', 0], ['change', 'score', 5], ['change', 'score', 5], ['say', V('score')]]],
    ['Remember an answer', 'Set a variable to an **ask**, and you can use the answer as many times as you like.', [['set', 'name', ['ask', 'What’s your name?']], ['say', ['join', 'Hi ', V('name')]], ['say', ['join', 'Bye ', V('name')]]]],
  ], tasks: [
    { t: 'You have `3` coins and find `4` more. **Set** `coins` to 3, **change** it by 4, then say `coins`.', start: [['set', 'coins', 3]], goals: [['It says 7', { out: ['7'] }], ['It changes the variable', { re: /coins \+= 4/ }]], hint: 'Snap on a **change** block and pick `coins`. Then put the round `coins` block inside a **say**.', sol: [['set', 'coins', 3], ['change', 'coins', 4], ['say', V('coins')]] },
    { t: 'Ask for a pet’s name and save it in a variable. Then use it in **two** different say blocks.', start: [['set', 'pet', '']], goals: [['It asks a question', { re: /prompt/ }], ['It uses the name twice', { in: ['Pip'], see: s => s.filter(x => x.includes('Pip')).length >= 2 }], ['It only asks once', { see: s => s, no: /prompt[^]*prompt/ }]], hint: 'Put an **ask** inside the **set** block. Then use the round `pet` block with **join**.', sol: [['set', 'pet', ['ask', 'What’s your pet called?']], ['say', ['join', 'Come here, ', V('pet')]], ['say', ['join', V('pet'), ' is a good pet']]] },
  ], quiz: [
    P([['set', 'lives', 3], ['change', 'lives', -1], ['say', V('lives')]], ['2', '3', '-1', '4'], 'Changing by -1 takes one away.'),
    M('What is a variable?', ['A named box for a value', 'A kind of loop', 'A mistake', 'A drawing'], 'It remembers something so you can use it later.'),
    P([['set', 'pet', 'cat'], ['set', 'pet', 'dog'], ['say', V('pet')]], ['dog', 'cat', 'cat then dog', 'pet'], 'Set throws away the old value.'),
    M('Which block adds 5 to score?', [[['change', 'score', 5]], [['set', 'score', 5]], [['say', V('score')]], [['change', 'score', -5]]], 'Set would replace it. Change adds.'),
  ], gens: ['bkVar', 'bkSetAgain'] },
  { n: 'Math and Luck', e: '🎲', tools: BK6, cards: [
    ['Do the math', 'Round math blocks fit inside other blocks. `×` means multiply and `÷` means divide.', [['say', ['+', 12, 30]], ['say', ['*', 6, 7]], ['say', ['/', 20, 4]]]],
    ['Roll the dice', '**Random** picks a surprise number. Run this a few times!', [['say', ['join', 'You rolled a ', ['random', 1, 6]]]]],
    ['Random art', 'Use random for x and y, and every picture is different.', [['clear', 'navy'], ['repeat', 25, [['stamp', '⭐', ['random', 0, 400], ['random', 0, 300], 25]]]]],
  ], tasks: [
    { t: 'Ask how old the player is, then say how old they’ll be in **10** years. Use **ask for a number**.', start: [['set', 'age', 0]], goals: [['A 9 year old will be 19', { in: ['9'], see: s => /\b19\b/.test(s.join(' ')) }], ['It works for any age', { in: ['12'], see: s => /\b22\b/.test(s.join(' ')) }]], hint: 'Set `age` to **ask for a number**. Then say `age` `+` 10.', sol: [['set', 'age', ['asknum', 'How old are you?']], ['say', ['+', V('age'), 10]]] },
    { t: 'Fill the sky! Use a **repeat** to stamp at least 10 things in **random** places.', start: [['clear', 'skyblue']], goals: [['It uses a repeat', { re: /for \(/ }], ['It uses random', { re: /random\(/ }], ['It stamps 10 or more', { draw: o => has(o, 'write').length >= 10 && new Set(has(o, 'write').map(x => x.a[1])).size > 3 }]], hint: 'Put a **stamp** in a **repeat**. Then drop **random** 0 to 400 into its x.', sol: [['clear', 'skyblue'], ['repeat', 12, [['stamp', '🎈', ['random', 0, 400], ['random', 0, 300], 40]]]] },
  ], quiz: [
    P([['say', ['*', 5, 4]]], ['20', '9', '54', '5 × 4'], 'The block works out the answer.'),
    M('Which number can’t come from random 1 to 6?', ['7', '1', '6', '3'], 'It picks from 1 to 6, and both ends count.'),
    P([['set', 'x', 4], ['say', ['+', V('x'), V('x')]]], ['8', '44', '4', 'x + x'], '4 plus 4 is 8.'),
    M('Why use random in a game?', ['So it’s different each time', 'To make it faster', 'To save the score', 'To fix bugs'], 'Surprises make games fun.'),
  ], gens: ['bkMath', 'bkMath2'] },
  { n: 'If This, Then That', e: '🔀', tools: BK7, cards: [
    ['Ask yourself a question', '**If** only does what’s inside when the pointy block is **true**. Try changing 12 to 5.', [['set', 'score', 12], ['if', ['>', V('score'), 10], [['say', 'You win!']]], ['say', 'Game over']]],
    ['Or else!', '**If / else** always does one or the other. Try different passwords.', [['set', 'word', ['ask', 'What’s the password?']], ['ifelse', ['=', V('word'), 'banana'], [['say', 'Welcome in!']], [['say', 'Go away!']]]]],
    ['Three pointy blocks', '`=` checks if two things are the same. `<` means less than and `>` means more than.', [['set', 'coin', ['random', 1, 2]], ['ifelse', ['=', V('coin'), 1], [['say', 'Heads']], [['say', 'Tails']]]]],
  ], tasks: [
    { t: 'Ask for a number. If it’s **more than 100**, say `Big!`. Otherwise say `Small!`', start: [['set', 'n', ['asknum', 'Pick a number']]], goals: [['150 is Big!', { in: ['150'], out: ['Big!'] }], ['20 is Small!', { in: ['20'], out: ['Small!'] }]], hint: 'Use **if / else**. Put `n > 100` in the pointy space.', sol: [['set', 'n', ['asknum', 'Pick a number']], ['ifelse', ['>', V('n'), 100], [['say', 'Big!']], [['say', 'Small!']]]] },
    { t: 'Make a quiz question! Ask `What is 3 times 4?` Say `Correct!` for 12, and `Try again` for anything else.', start: [], goals: [['12 is Correct!', { in: ['12'], out: ['Correct!'] }], ['Anything else is Try again', { in: ['7'], out: ['Try again'] }]], hint: 'Save the answer with **ask for a number**, then check if it `=` 12.', sol: [['set', 'answer', ['asknum', 'What is 3 times 4?']], ['ifelse', ['=', V('answer'), 12], [['say', 'Correct!']], [['say', 'Try again']]]] },
  ], quiz: [
    P([['set', 'n', 5], ['if', ['>', V('n'), 10], [['say', 'Yes']]], ['say', 'Done']], ['Done', 'Yes then Done', 'Yes', 'nothing'], '5 isn’t more than 10, so it skips Yes. Done is outside.'),
    M('When does the else part run?', ['When the question is false', 'Always', 'When it’s true', 'Never'], 'Either the first part runs or the else part does. Never both.'),
    M('Which one is true?', [[['<', 3, 8]], [['>', 3, 8]], [['=', 3, 8]], [['<', 8, 3]]], '3 is less than 8.'),
    P([['set', 'pet', 'cat'], ['ifelse', ['=', V('pet'), 'dog'], [['say', 'Woof']], [['say', 'Hmm']]]], ['Hmm', 'Woof', 'Woof then Hmm', 'cat'], 'cat isn’t the same as dog.'),
  ], gens: ['bkIf', 'bkIfElse'] },
  { n: 'Smarter Loops', e: '🌀', tools: BK8, cards: [
    ['Count for me', '**Count** repeats too, but it also puts the number in a variable. It goes up by 1 each time.', [['count', 'n', 1, 5, [['say', V('n')]]]]],
    ['Use the number', 'The number changes every time, so you can draw patterns with it.', [['clear', 'white'], ['count', 'n', 1, 7, [['circle', ['*', V('n'), 50], 150, 22, 'purple']]]]],
    ['Repeat until', '**Repeat until** keeps going until something is true. Good for games where you guess!', [['set', 'secret', ['random', 1, 5]], ['set', 'guess', 0], ['until', ['=', V('guess'), V('secret')], [['set', 'guess', ['asknum', 'Guess 1 to 5']]]], ['say', 'You got it!']]],
  ], tasks: [
    { t: 'Say the 5 times table: `5`, `10`, `15` and so on up to `50`. Use a **count** block.', start: [['count', 'n', 1, 10, []]], goals: [['It says 5 up to 50', { out: ['5', '10', '15', '20', '25', '30', '35', '40', '45', '50'] }]], hint: 'Inside the loop, say `n × 5`.', sol: [['count', 'n', 1, 10, [['say', ['*', V('n'), 5]]]]] },
    { t: 'A guard keeps asking for the password **until** it’s `open sesame`. Then say `Come in!`', start: [['set', 'word', '']], goals: [['It keeps asking', { in: ['hi', 'please', 'open sesame'], out: ['Come in!'] }], ['It uses repeat until', { re: /while \(/ }]], hint: 'Put `word = open sesame` in **repeat until**. Inside it, set `word` to an **ask**.', sol: [['set', 'word', ''], ['until', ['=', V('word'), 'open sesame'], [['set', 'word', ['ask', 'Password?']]]], ['say', 'Come in!']] },
  ], quiz: [
    P([['count', 'n', 2, 4, [['say', V('n')]]]], ['2 then 3 then 4', '2 then 4', '1 then 2 then 3 then 4', 'n then n then n'], 'It starts at 2 and stops after 4.'),
    M('When does repeat until stop?', ['When it’s true', 'When it’s false', 'After 10 times', 'Never'], 'It repeats until the question is true.'),
    P([['set', 'n', 1], ['until', ['>', V('n'), 3], [['say', V('n')], ['change', 'n', 1]]]], ['1 then 2 then 3', '1 then 2 then 3 then 4', '1', '3'], 'When n is 4 it’s more than 3, so it stops.'),
    M('“Sunny **and** warm” is true when...', ['Both are true', 'One is true', 'None are true', 'It’s always true'], 'And needs both. Or needs just one.'),
  ], gens: ['bkCount', 'bkUntil', 'bkLogic'] },
], project: { n: 'Quiz Master', e: '🎤', about: 'Make your own quiz show. Ask questions, count points and give a prize.', tools: BK8, start: [['set', 'score', 0], ['say', 'Welcome to my quiz!']], steps: [
    ['Ask at least 2 questions', { re: /prompt[^]*prompt/ }], ['Keep score in a variable', { re: /score \+= 1/ }], ['Use an if to check answers', { re: /if \(/ }], ['Say the score at the end', { in: ['x', 'x', 'x', 'x'], see: s => /\b0\b/.test(s[s.length - 1] || '') || s.some(x => /score|points/i.test(x)) }]],
    sol: [['set', 'score', 0], ['say', 'Welcome to my quiz!'], ['set', 'a', ['ask', 'What color is the sky?']], ['ifelse', ['=', V('a'), 'blue'], [['say', 'Correct!'], ['change', 'score', 1]], [['say', 'It’s blue!']]], ['set', 'a', ['asknum', 'How many legs does a spider have?']], ['ifelse', ['=', V('a'), 8], [['say', 'Correct!'], ['change', 'score', 1]], [['say', 'It has 8!']]], ['say', ['join', 'Your score is ', V('score')]]], ideas: ['Say something special for a perfect score', 'Give a hint when they’re wrong', 'Ask again until they get it'] },
  boss: [P([['set', 'n', 2], ['repeat', 3, [['change', 'n', 2]]], ['say', V('n')]], ['8', '6', '2', '4 then 6 then 8'], '2, then 4, 6 and 8. The say is outside the loop.'), M('A game has a score of 5. What happens?', ['Nothing', 'It says Win', 'It says Lose', 'It says Win then Lose'], '5 isn’t more than 9, and there’s no else.', [['set', 'score', 5], ['if', ['>', V('score'), 9], [['say', 'Win']]]])],
  placeGens: ['bkVar', 'bkSetAgain', 'bkIf', 'bkIfElse', 'bkCount'],
  place: [P([['set', 'a', 3], ['change', 'a', 4], ['say', V('a')]], ['7', '4', '3', '34'], '3 plus 4 is 7.'), P([['set', 'n', 8], ['ifelse', ['<', V('n'), 5], [['say', 'Low']], [['say', 'High']]]], ['High', 'Low', 'Low then High', '8'], '8 isn’t less than 5.'), P([['count', 'n', 1, 3, [['say', ['*', V('n'), 2]]]]], ['2 then 4 then 6', '1 then 2 then 3', '6', '2 then 2 then 2'], 'n is 1, then 2, then 3.')] },

{ course: 'blocks', id: 'bk-move', e: '🕹️', n: 'Make It Move', d: 'Animation, keys and your first real game.', lessons: [
  { n: 'Forever and Ever', e: '🎞️', tools: BK9, cards: [
    ['Animation is a trick', '**Forever** runs what’s inside 30 times a second. Move a little, then draw again. It looks like it’s moving!', [['set', 'x', 0], ['forever', [['change', 'x', 3], ['clear', 'navy'], ['stamp', '🚀', V('x'), 150, 60]]]]],
    ['Why paint first?', 'Paint the stage each time to wipe away the old picture. Take the **paint** block out and see what happens!', [['set', 'y', 0], ['forever', [['change', 'y', 4], ['clear', 'white'], ['circle', 200, V('y'), 20, 'red']]]]],
    ['Start outside', '**Set** goes above forever, so it only happens once. If it’s inside, it starts over 30 times a second and nothing moves.', [['set', 'size', 10], ['forever', [['change', 'size', 1], ['clear', 'pink'], ['stamp', '🎈', 200, 150, V('size')]]]]],
  ], tasks: [
    { t: 'Make the fish swim to the **right**. Change `x` a little inside **forever**.', start: [['set', 'x', 0], ['forever', [['clear', 'teal'], ['stamp', '🐟', V('x'), 150, 60]]]], goals: [['The fish moves right', { frames: 10, draw: o => { const w = has(o, 'write'); return w.length > 5 && w[w.length - 1].a[1] > w[0].a[1]; } }], ['It wipes the stage each time', { frames: 10, draw: o => has(o, 'clear').length >= 5 }]], hint: 'Snap a **change x by 3** block inside forever.', sol: [['set', 'x', 0], ['forever', [['change', 'x', 3], ['clear', 'teal'], ['stamp', '🐟', V('x'), 150, 60]]]] },
    { t: 'Make it snow! Stamp a ❄️ that falls **down** the stage.', start: [['set', 'y', 0]], goals: [['It uses forever', { re: /everyFrame/ }], ['Something falls down', { frames: 10, draw: o => { const w = o.filter(q => q.k === 'write' || q.k === 'circle'); return w.length > 5 && w[w.length - 1].a[w[0].k === 'write' ? 2 : 1] > w[0].a[w[0].k === 'write' ? 2 : 1]; } }]], hint: 'Down means a bigger **y**. In forever: change y, paint the stage, then stamp with `y`.', sol: [['set', 'y', 0], ['forever', [['change', 'y', 3], ['clear', 'navy'], ['stamp', '❄️', 200, V('y'), 40]]]] },
  ], quiz: [
    M('Which block moves something up?', [[['change', 'y', -5]], [['change', 'y', 5]], [['change', 'x', 5]], [['change', 'x', -5]]], 'y gets smaller as you go up.'),
    M('Why paint the stage inside forever?', ['To wipe away the old picture', 'To make it faster', 'To stop the program', 'To change x'], 'Without it, you see a trail.'),
    M('What’s wrong here?', ['Set is inside forever, so x starts over each time', 'The color is wrong', 'There’s no wait', 'Nothing is wrong'], 'Put set above forever so it only runs once.', [['forever', [['set', 'x', 0], ['change', 'x', 5], ['stamp', '🐢', V('x'), 150, 50]]]]),
    M('How do you make it move faster?', ['Change x by a bigger number', 'Make the stamp bigger', 'Add more colors', 'Paint twice'], 'Bigger steps look faster.'),
  ], gens: ['bkFrames', 'bkDir'] },
  { n: 'Take Control', e: '🎮', tools: BK10, cards: [
    ['Listen for keys', '**Key held?** is true while the player holds that key. Use the arrow keys, or the buttons under the stage.', [['set', 'x', 200], ['forever', [['if', ['key', 'left'], [['change', 'x', -6]]], ['if', ['key', 'right'], [['change', 'x', 6]]], ['clear', 'skyblue'], ['stamp', '🚗', V('x'), 200, 70]]]]],
    ['Up and down', 'It works the same way for `y`. Up makes y smaller.', [['set', 'y', 150], ['forever', [['if', ['key', 'up'], [['change', 'y', -6]]], ['if', ['key', 'down'], [['change', 'y', 6]]], ['clear', 'navy'], ['stamp', '🛸', 200, V('y'), 70]]]]],
    ['Stay on the stage', 'When it goes too far, bring it back. This car shows up again on the other side.', [['set', 'x', 0], ['forever', [['change', 'x', 8], ['if', ['>', V('x'), 420], [['set', 'x', -20]]], ['clear', 'gray'], ['stamp', '🏎️', V('x'), 150, 70]]]]],
  ], tasks: [
    { t: 'The penguin can go left. Make it go **right** too!', start: [['set', 'x', 200], ['forever', [['if', ['key', 'left'], [['change', 'x', -6]]], ['clear', 'skyblue'], ['stamp', '🐧', V('x'), 200, 70]]]], goals: [['Left still works', { frames: 8, hold: ['left'], draw: o => { const w = has(o, 'write'); return w[w.length - 1].a[1] < w[0].a[1]; } }], ['Right works', { frames: 8, hold: ['right'], draw: o => { const w = has(o, 'write'); return w[w.length - 1].a[1] > w[0].a[1]; } }]], hint: 'Add another **if** with **right key held?**, and change x by 6.', sol: [['set', 'x', 200], ['forever', [['if', ['key', 'left'], [['change', 'x', -6]]], ['if', ['key', 'right'], [['change', 'x', 6]]], ['clear', 'skyblue'], ['stamp', '🐧', V('x'), 200, 70]]]] },
    { t: 'The bird flies off the stage and never comes back. If x is more than `420`, set it to `-20`.', start: [['set', 'x', 0], ['forever', [['change', 'x', 10], ['clear', 'skyblue'], ['stamp', '🐦', V('x'), 100, 60]]]], goals: [['It never goes too far', { frames: 60, draw: o => has(o, 'write').every(w => w.a[1] <= 430) }], ['It keeps flying', { frames: 60, draw: o => new Set(has(o, 'write').map(w => w.a[1])).size > 20 }]], hint: 'Inside forever, add **if** `x > 420` and put **set x to -20** inside it.', sol: [['set', 'x', 0], ['forever', [['change', 'x', 10], ['if', ['>', V('x'), 420], [['set', 'x', -20]]], ['clear', 'skyblue'], ['stamp', '🐦', V('x'), 100, 60]]]] },
  ], quiz: [
    M('The player holds the right key. What happens?', ['It moves right', 'It moves left', 'It moves up', 'Nothing'], 'x gets bigger, and x goes across.', [['forever', [['if', ['key', 'right'], [['change', 'x', 5]]], ['stamp', '🐱', V('x'), 150, 50]]]]),
    M('Why is the key check inside forever?', ['So it keeps checking', 'So it’s louder', 'So it runs once', 'So it looks nice'], 'Outside forever, it would check only once.'),
    M('Which one means “the player went off the right side”?', [[['>', V('x'), 400]], [['<', V('x'), 0]], [['>', V('y'), 300]], [['=', V('x'), 0]]], 'The stage is 400 wide.'),
    M('What should the up key do?', [[['change', 'y', -5]], [['change', 'y', 5]], [['change', 'x', -5]], [['set', 'y', 300]]], 'Up is a smaller y.'),
  ], gens: ['bkDir', 'bkFrames'] },
  { n: 'Bump!', e: '💥', tools: BK11, cards: [
    ['Are they touching?', 'The computer can’t see. It checks numbers! When the mouse’s x gets past the cheese’s x, they touch.', [['set', 'x', 0], ['forever', [['change', 'x', 4], ['clear', 'gold'], ['stamp', '🧀', 300, 150, 60], ['stamp', '🐭', V('x'), 150, 50], ['if', ['>', V('x'), 280], [['stamp', 'Yum!', 200, 60, 50]]]]]]],
    ['Between two numbers', 'Use **and** to check that it’s near: more than one number **and** less than another.', [['set', 'x', 0], ['forever', [['change', 'x', 3], ['clear', 'white'], ['box', 180, 100, 40, 100, 'green'], ['circle', V('x'), 150, 15, 'red'], ['if', ['and', ['>', V('x'), 165], ['<', V('x'), 235]], [['stamp', 'Touching!', 200, 50, 40]]]]]]],
    ['Bounce', 'Keep the speed in a variable. When the ball hits a side, flip the speed.', [['set', 'x', 200], ['set', 'speed', 7], ['forever', [['change', 'x', V('speed')], ['if', ['>', V('x'), 380], [['set', 'speed', -7]]], ['if', ['<', V('x'), 20], [['set', 'speed', 7]]], ['clear', 'skyblue'], ['stamp', '⚽', V('x'), 150, 50]]]]],
  ], tasks: [
    { t: 'When the dog reaches the bone (x more than `290`), stamp the word `Woof!`', start: [['set', 'x', 0], ['forever', [['change', 'x', 10], ['clear', 'green'], ['stamp', '🦴', 320, 150, 50], ['stamp', '🐕', V('x'), 150, 60]]]], goals: [['No Woof! at the start', { frames: 10, draw: o => !has(o, 'write', t => /woof/i.test(t)).length }], ['Woof! at the bone', { frames: 40, draw: o => has(o, 'write', t => /woof/i.test(t)).length }]], hint: 'Add an **if** with `x > 290` at the end of forever. Put a **stamp** inside and type `Woof!`', sol: [['set', 'x', 0], ['forever', [['change', 'x', 10], ['clear', 'green'], ['stamp', '🦴', 320, 150, 50], ['stamp', '🐕', V('x'), 150, 60], ['if', ['>', V('x'), 290], [['stamp', 'Woof!', 200, 60, 40]]]]]] },
    { t: 'The ball bounces off the bottom, but not the **top**. If y is less than `20`, set the speed to `8`.', start: [['set', 'y', 150], ['set', 'speed', 8], ['forever', [['change', 'y', V('speed')], ['if', ['>', V('y'), 280], [['set', 'speed', -8]]], ['clear', 'purple'], ['stamp', '🏀', 200, V('y'), 40]]]], goals: [['It stays on the stage', { frames: 120, draw: o => has(o, 'write').every(w => w.a[2] > 0 && w.a[2] < 300) }], ['It keeps bouncing', { frames: 120, draw: o => new Set(has(o, 'write').map(w => w.a[2])).size > 10 }]], hint: 'Copy the **if** that’s already there, but use `y < 20` and set speed to 8.', sol: [['set', 'y', 150], ['set', 'speed', 8], ['forever', [['change', 'y', V('speed')], ['if', ['>', V('y'), 280], [['set', 'speed', -8]]], ['if', ['<', V('y'), 20], [['set', 'speed', 8]]], ['clear', 'purple'], ['stamp', '🏀', 200, V('y'), 40]]]] },
  ], quiz: [
    M('x is 200. Is this true?', ['Yes', 'No', 'Only at the start', 'You can’t tell'], '200 is more than 150 and less than 250.', [['if', ['and', ['>', V('x'), 150], ['<', V('x'), 250]], []]]),
    M('How does a ball bounce?', ['Its speed flips to the other sign', 'It gets bigger', 'It changes color', 'The stage moves'], 'From 5 to -5, it goes the other way.'),
    M('How does a computer know two things touch?', ['It compares their numbers', 'It looks with a camera', 'It asks the player', 'It guesses'], 'If their x and y are close, they touch.'),
    M('Speed is -6. Which way does it go?', ['Left', 'Right', 'Down', 'It stays still'], 'x gets smaller, so it goes left.', [['change', 'x', V('speed')]]),
  ], gens: ['bkLogic', 'bkFrames'] },
  { n: 'Win or Lose', e: '🏁', tools: BK12, cards: [
    ['Keep score', 'Set the score to 0 above forever. Then change it when something good happens, and stamp it on the stage.', [['set', 'y', 0], ['set', 'score', 0], ['forever', [['change', 'y', 9], ['if', ['>', V('y'), 300], [['set', 'y', 0], ['change', 'score', 1]]], ['clear', 'navy'], ['stamp', '🪐', 200, V('y'), 50], ['stamp', V('score'), 50, 40, 40]]]]],
    ['The end', '**Stop** ends the program. Use it when the game is over.', [['set', 'time', 90], ['forever', [['change', 'time', -1], ['clear', 'gold'], ['stamp', V('time'), 200, 150, 90], ['if', ['<', V('time'), 1], [['stamp', 'Time’s up!', 200, 60, 50], ['stop']]]]]]],
    ['A whole game', 'Read this one slowly. Catch 5 apples! You already know every block in it.', [['set', 'x', 200], ['set', 'ax', 100], ['set', 'ay', 0], ['set', 'score', 0], ['forever', [['if', ['key', 'left'], [['change', 'x', -9]]], ['if', ['key', 'right'], [['change', 'x', 9]]], ['change', 'ay', 6], ['clear', 'skyblue'], ['stamp', '🍎', V('ax'), V('ay'), 40], ['stamp', '🧺', V('x'), 260, 60], ['stamp', V('score'), 370, 30, 30], ['if', ['>', V('ay'), 240], [['if', ['and', ['>', V('ax'), ['-', V('x'), 45]], ['<', V('ax'), ['+', V('x'), 45]]], [['change', 'score', 1], ['beep', 700]]], ['set', 'ay', 0], ['set', 'ax', ['random', 30, 370]]]], ['if', ['=', V('score'), 5], [['stamp', 'You win!', 200, 150, 60], ['stop']]]]]]],
  ], tasks: [
    { t: 'The timer counts down but never ends. When `time` is less than `1`, say `Time is up!` and **stop**.', start: [['set', 'time', 20], ['forever', [['change', 'time', -1], ['clear', 'gold'], ['stamp', V('time'), 200, 150, 90]]]], goals: [['It says Time is up! once', { frames: 60, out: ['Time is up!'] }], ['It stops', { re: /stop\(\)/ }]], hint: 'Add an **if** `time < 1` inside forever. Put a **say** and then **stop** inside it.', sol: [['set', 'time', 20], ['forever', [['change', 'time', -1], ['clear', 'gold'], ['stamp', V('time'), 200, 150, 90], ['if', ['<', V('time'), 1], [['say', 'Time is up!'], ['stop']]]]]] },
    { t: 'Every time the star falls off the bottom, give the player a point: **change** `score` by 1.', start: [['set', 'y', 0], ['set', 'score', 0], ['forever', [['change', 'y', 20], ['if', ['>', V('y'), 300], [['set', 'y', 0]]], ['clear', 'navy'], ['stamp', '⭐', 200, V('y'), 40], ['stamp', V('score'), 50, 40, 40]]]], goals: [['The score starts at 0', { frames: 3, draw: o => has(o, 'write', t => t === '0').length }], ['It goes up by 1 each time', { frames: 40, draw: o => has(o, 'write', t => t === '1').length && has(o, 'write', t => t === '2').length }]], hint: 'Put **change score by 1** inside the **if**, next to **set y to 0**.', sol: [['set', 'y', 0], ['set', 'score', 0], ['forever', [['change', 'y', 20], ['if', ['>', V('y'), 300], [['set', 'y', 0], ['change', 'score', 1]]], ['clear', 'navy'], ['stamp', '⭐', 200, V('y'), 40], ['stamp', V('score'), 50, 40, 40]]]] },
  ], quiz: [
    M('Where should “set score to 0” go?', ['Above forever', 'Inside forever', 'After stop', 'Inside the if'], 'Inside forever it would go back to 0 all the time.'),
    M('What does stop do?', ['Ends the program', 'Takes a short break', 'Wipes the stage', 'Starts again'], 'Nothing runs after stop.'),
    M('Lives start at 3 and drop by 1 for each crash. When is the game over?', [[['<', V('lives'), 1]], [['>', V('lives'), 1]], [['=', V('lives'), 3]], [['>', V('lives'), 3]]], 'When lives is 0, that’s less than 1.'),
    P([['set', 'n', 0], ['forever', [['change', 'n', 1], ['if', ['=', V('n'), 3], [['say', 'Bye'], ['stop']]]]]], ['Bye', 'Bye then Bye then Bye', '3', 'nothing'], 'It counts to 3, says Bye once and stops.'),
  ], gens: ['bkFrames', 'bkUntil'] },
], project: { n: 'My First Game', e: '👾', about: 'Make a real game with keys, a score and an ending. This is the big one!', tools: BK12, start: [['set', 'x', 200], ['set', 'score', 0], ['forever', [['clear', 'navy'], ['stamp', '🚀', V('x'), 250, 50]]]], steps: [
    ['The player moves with keys', { frames: 8, hold: ['right'], re: /keys\./, draw: o => { const w = has(o, 'write'); return new Set(w.map(q => q.a[1] + ',' + q.a[2])).size > 3; } }], ['Something else moves by itself', { frames: 8, draw: o => { const by = {}; o.filter(q => q.k !== 'clear').forEach(q => { (by[q.k + (q.k === 'write' ? q.a[0] : '')] ||= new Set()).add(q.a.join()); }); return Object.values(by).some(s => s.size > 4); } }], ['The score can go up', { re: /score \+= \d/ }], ['The game can end', { re: /stop\(\)/ }]],
    sol: [['set', 'x', 200], ['set', 'rock', 100], ['set', 'y', 0], ['set', 'score', 0], ['forever', [['if', ['key', 'left'], [['change', 'x', -8]]], ['if', ['key', 'right'], [['change', 'x', 8]]], ['change', 'y', 8], ['if', ['>', V('y'), 310], [['set', 'y', 0], ['set', 'rock', ['random', 20, 380]], ['change', 'score', 1]]], ['clear', 'navy'], ['stamp', '☄️', V('rock'), V('y'), 45], ['stamp', '🚀', V('x'), 250, 50], ['stamp', V('score'), 370, 30, 30], ['if', ['and', ['>', V('y'), 215], ['and', ['>', V('rock'), ['-', V('x'), 35]], ['<', V('rock'), ['+', V('x'), 35]]]], [['stamp', 'Crash!', 200, 120, 60], ['beep', 150], ['stop']]]]]], ideas: ['Make it faster as the score grows', 'Give the player 3 lives', 'Add something good to catch'] },
  boss: [M('What does this do?', ['Moves left until x is 0, then stays', 'Moves right forever', 'Nothing', 'Moves left and off the stage'], 'It only moves while x is more than 0.', [['forever', [['if', ['>', V('x'), 0], [['change', 'x', -5]]], ['stamp', '🐌', V('x'), 150, 50]]]]), M('A game needs these in order. What comes first?', ['Set the score to 0', 'Check if the player lost', 'Move the player', 'Stop the program'], 'Set things up once, before forever.')],
  placeGens: ['bkFrames', 'bkUntil', 'bkLogic'],
  place: [M('Which one makes an animation?', [[['forever', [['change', 'x', 5], ['clear', 'white'], ['stamp', '🐝', V('x'), 100, 50]]]], [['change', 'x', 5], ['stamp', '🐝', V('x'), 100, 50]], [['stamp', '🐝', 100, 100, 50]], [['set', 'x', 5], ['say', V('x')]]], 'It has to move and draw again and again.'), M('The left key should move the player left. What goes in the if?', [[['change', 'x', -5]], [['change', 'x', 5]], [['change', 'y', -5]], [['set', 'x', 400]]], 'Left is a smaller x.'), P([['set', 'x', 90], ['ifelse', ['and', ['>', V('x'), 100], ['<', V('x'), 200]], [['say', 'Yes']], [['say', 'No']]]], ['No', 'Yes', 'Yes then No', 'nothing'], '90 isn’t more than 100, and “and” needs both.')] },
];
