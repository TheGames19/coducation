// Second versions of the idea questions in HTML + CSS, Python and Web Apps. twins-1.js explains how they're written.
Object.assign(window.TWINS, {
'web-html/0': {
  0: ['You want to add a new paragraph to a page. Where do you write it?', ['In the HTML', 'In the CSS', 'In the web address', 'In a photo'], 'HTML says what’s on the page. CSS only changes how it looks.'],
  1: ['Which one closes `<h1>`?', ['</h1>', '<h1>', '<h1/>', '<close h1>'], 'The closing tag has a slash in front of the name.'],
  2: ['Which heading is the smallest?', ['<h6>', '<h1>', '<h2>', '<h4>'], 'h1 is the biggest, and they get smaller up to h6.'],
},
'web-html/1': {
  0: ['The order of your list doesn’t matter, so you want dots. Which one?', ['<ul>', '<ol>', '<dot>', '<li>'], 'ul is a list with dots, and ol is one with numbers.'],
  1: ['Which tag is for **one** thing in a list?', ['<li>', '<ul>', '<ol>', '<p>'], 'Each thing gets its own li, inside a ul or ol.'],
  3: ['What’s wrong with `<p>I <strong>love</p></strong> cats`?', ['strong should close before p', 'p should come last', 'love needs quotes', 'Nothing'], 'The tag you opened last closes first.'],
},
'web-html/2': {
  0: ['A blind person’s computer reads your page aloud. What does it say for a picture?', ['The words in alt', 'The file size', 'The words in src', 'The width'], 'alt describes the picture for people who can’t see it.'],
  1: ['Which attribute says which picture to show?', ['src', 'href', 'alt', 'pic'], 'src is the picture file. href is for links.'],
  3: ['Which tag **needs** a closing tag?', ['<a>', '<img>', '<br>', '<input>'], 'A link has words inside it, so it needs an end. A picture doesn’t.'],
},
'web-html/3': {
  0: ['You want to put a box around a picture and its text. What do you use?', ['A div', 'An h1', 'A comment', 'An li'], 'A div groups things, so you can style them together.'],
  1: ['How do you leave a note in HTML that nobody sees on the page?', ['<!-- my note -->', '<note>my note</note>', '// my note', '<p>my note</p>'], 'Everything between <!-- and --> is a comment.'],
  2: ['Where does the logo at the top of a page go?', ['<header>', '<footer>', '<main>', '<li>'], 'The header is at the top, and the footer is at the bottom.'],
},
'web-html/boss': {
  0: ['How many mistakes are in this line?', ['1', '2', '0', '3'], 'Only one: it should be href, not hfer.', '<a hfer="zoo.html">Go to the zoo</a>'],
  1: ['What will this show?', ['A list with 2 dots', 'A list with numbers', 'Two pictures', 'A link'], 'ul is a list with dots, and there are two li in it.', '<ul>\n  <li>Cat</li>\n  <li>Dog</li>\n</ul>'],
},
'web-css/0': {
  0: ['You want to make your heading pink. Where do you write that?', ['In the CSS', 'In the alt', 'In the title', 'In a comment'], 'Colors are about how things look, and that’s what CSS is for.'],
  2: ['What does this do?', ['Makes the big headings red', 'Makes everything red', 'Adds a heading', 'Makes the paragraphs red'], 'The name before the { says which tags it’s for.', 'h1 {\n  color: red;\n}'],
  3: ['What goes between `color` and `red` in CSS?', ['A colon :', 'An equals sign =', 'A semicolon ;', 'Nothing'], 'It’s name, colon, value. The semicolon comes at the end.'],
},
'web-css/1': {
  0: ['Which text is the biggest?', ['font-size: 40px', 'font-size: 14px', 'font-size: 9px', 'font-size: 25px'], 'px is pixels, the tiny dots on a screen. More dots is bigger.'],
  1: ['What does `text-align: right;` do?', ['Puts the words on the right', 'Makes the words correct', 'Turns the words around', 'Puts the words in the middle'], 'text-align picks a side: left, center or right.'],
  3: ['Which font looks like handwriting?', ['cursive', 'monospace', 'sans-serif', 'pixels'], 'Cursive looks written by hand. Monospace looks like code.'],
},
'web-css/2': {
  0: ['In CSS, what does the # in `#top` mean?', ['An id', 'A class', 'A number', 'A color'], 'A dot is for a class, and a # is for an id.'],
  1: ['What color is Rose?', ['Red', 'Green', 'Black', 'Red and green'], 'Rose has the class flower, and .flower is red.', '<p class="tree">Oak</p>\n<p class="flower">Rose</p>\n/*== style.css ==*/\n.tree { color: green; }\n.flower { color: red; }'],
  3: ['Five cards should all look the same. What do you give them?', ['The same class', 'The same id', 'Five colors', 'Nothing'], 'Many things can share a class. An id is only for one.'],
},
'web-css/3': {
  0: ['Which one is the space **outside** a box?', ['margin', 'padding', 'border', 'width'], 'Margin is outside, and padding is inside.'],
  1: ['The words in a card touch its edge. What do you add?', ['padding', 'margin', 'color', 'border-radius'], 'Padding makes space inside the box, around the words.'],
  2: ['Your button has sharp corners. How do you make them soft?', ['border-radius: 12px;', 'border: soft;', 'margin: 12px;', 'corner: round;'], 'A bigger border-radius means rounder corners.'],
  3: ['What does `border: 5px dashed blue;` give you?', ['A blue line of dashes', 'A thin blue shadow', '5 blue boxes', 'Blue text'], 'It’s how thick, what kind of line, and which color.'],
},
'web-css/boss': { 1: ['What color is the word Bye?', ['Green', 'Pink', 'Black', 'White'], 'The class wins over the plain tag.', '<h1 class="calm">Bye</h1>\n/*== style.css ==*/\n.calm { color: green; }\nh1 { color: pink; }'] },
'web-layout/0': {
  0: ['Three pictures are in a div. You want them next to each other. What gets `display: flex`?', ['The div', 'Each picture', 'The first picture', 'The page title'], 'It goes on the parent, and the things inside line up.'],
  1: ['The things in your flex row are stuck together. What do you add to the row?', ['gap: 16px;', 'color: 16px;', 'flex: stuck;', 'width: 0;'], 'gap puts space between them.'],
  2: ['What does `justify-content: center;` do in a flex row?', ['Moves the things to the middle', 'Makes the text bold', 'Makes the things round', 'Hides the sides'], 'It decides where the things sit along the row.'],
},
'web-layout/1': {
  0: ['How many columns does this make?', ['3', '2', '100', '1'], 'Each width makes one column, and there are three.', '.grid {\n  display: grid;\n  grid-template-columns: 100px 100px 100px;\n}'],
  1: ['You want the second column to be 3 times as big as the first. What do you write?', ['1fr 3fr', '3fr 1fr', '3fr 3fr', '1fr 1fr 1fr'], 'An fr is one share of the space. The second gets 3 shares.'],
  2: ['You only want to color the pictures inside `.card`. What do you write?', ['.card img', 'img .card', '.card.img', 'img'], 'First the outside, then a space, then what’s inside.'],
  3: ['You want boxes in rows **and** columns. What do you use?', ['display: grid;', 'display: none;', 'text-align: center;', 'float: up;'], 'Grid makes rows and columns at the same time.'],
},
'web-layout/2': {
  0: ['A button should turn gold when the mouse is on it. What do you write?', ['button:hover', 'button.mouse', 'button:gold', 'hover button'], ':hover is for while the mouse is on something.'],
  1: ['A color changes all at once, and you want it to be smooth. What do you add?', ['transition: 0.5s;', 'smooth: true;', 'color: slow;', 'wait: 0.5s;'], 'transition says how long a change takes.'],
  2: ['What does `transform: scale(2);` do?', ['Makes it 2 times as big', 'Turns it around', 'Moves it 2 pixels', 'Makes 2 copies'], 'scale changes the size, and rotate turns.'],
},
'web-layout/3': {
  0: ['You wrote `animation: wiggle 1s;`, but nothing wiggles. What’s missing?', ['@keyframes wiggle', 'A picture', 'transition: wiggle', 'A louder sound'], 'The keyframes describe the steps. Without them, there’s nothing to play.'],
  1: ['How often does this play?', ['3 times', 'Forever', 'Once', '3 seconds long'], 'The number says how many times. infinite would never stop.', 'h1 {\n  animation: bounce 1s 3;\n}'],
  2: ['An animation takes 4 seconds. When does it get to 50%?', ['After 2 seconds', 'After 4 seconds', 'Right away', 'After 50 seconds'], '50% is halfway, and half of 4 is 2.'],
},
'web-layout/boss': {
  0: ['Which one makes 2 columns, with the first one bigger?', ['grid-template-columns: 2fr 1fr;', 'grid-template-columns: 1fr 1fr;', 'grid-template-columns: 1fr 2fr;', 'columns: big small;'], 'The first column gets 2 shares, and the second gets 1.'],
  1: ['What happens when you point at the picture?', ['It grows right away', 'It grows slowly', 'It gets see-through', 'Nothing'], 'There’s no transition here, so it changes all at once.', 'img:hover {\n  transform: scale(1.5);\n}'],
},
'web-forms/0': {
  0: ['A form has three empty boxes and no words. What did they forget?', ['The labels', 'The colors', 'The border', 'The footer'], 'Without a label, nobody knows what to type.'],
  1: ['Which one gives you a slider?', ['<input type="range">', '<slider>', '<input type="color">', '<input slide="yes">'], 'type decides what kind of box you get.'],
  2: ['You want a box to show **Your name** in gray until someone types. What do you use?', ['placeholder', 'label', 'checked', 'title'], 'A placeholder is a hint that goes away when you type.'],
},
'web-forms/1': {
  0: ['People may pick only **one** size: S, M or L. What do you use?', ['Radio buttons', 'Checkboxes', 'Three text boxes', 'A color picker'], 'With radio buttons, picking one lets go of the other.'],
  1: ['You have two questions with radio buttons. How do you keep them apart?', ['Each question gets its own name', 'Each question gets its own color', 'Put them on two pages', 'Give them all one name'], 'Radio buttons with the same name belong together.'],
  2: ['What does `<option>` belong in?', ['A select', 'A ul', 'A label', 'An img'], 'A select is a list that opens, and each choice is an option.'],
  3: ['What does this show?', ['A box without a tick', 'A box with a tick', 'A round button', 'The word pizza'], 'It only starts out ticked if you write checked.', '<input type="checkbox" name="pizza">'],
},
'web-forms/2': {
  0: ['People keep sending your form without a name. What do you add to the box?', ['required', 'name="please"', 'placeholder', 'border'], 'The browser won’t send the form until a required box is filled in.'],
  1: ['Which number is allowed here?', ['8', '4', '21', '0'], 'It has to be from 5 to 20.', '<input type="number" min="5" max="20">'],
  2: ['An email box says `hello`, with no @ in it. Which one styles it now?', ['input:invalid', 'input:valid', 'input:empty', 'input:hover'], 'It isn’t a real email address yet, so it’s invalid.'],
},
'web-forms/3': {
  0: ['What does a `<legend>` do in a fieldset?', ['Gives the group a title', 'Tells an old story', 'Sends the group', 'Hides the group'], 'The fieldset is the frame, and the legend is its title.'],
  1: ['You click in a box and it gets a blue edge. Which one did that?', ['input:focus', 'input:invalid', 'input:first', 'input:blue'], ':focus is for the box you’re typing in.'],
},
'web-forms/boss': {
  0: ['Picking Red lets go of Blue. Why?', ['They have the same name', 'They’re next to each other', 'They’re both colors', 'Blue is broken'], 'Radio buttons with one name are a group, and only one can be picked.', '<input type="radio" name="color"> Red\n<input type="radio" name="color"> Blue'],
  1: ['Which box takes at most 3 letters?', ['The first one', 'The second one', 'Both', 'Neither'], 'maxlength is the most. minlength is the least.', '<input maxlength="3">\n<input minlength="3">'],
},
'web-screens/0': {
  0: ['A box is 600 pixels wide. A picture in it has `width: 50%`. How wide is the picture?', ['300 pixels', '50 pixels', '600 pixels', '550 pixels'], '50% is half of the space it’s in.'],
  1: ['Your text gets much too wide on a big screen. What do you add?', ['max-width: 700px;', 'min-width: 700px;', 'height: 700px;', 'gap: 700px;'], 'max-width is the widest it can get. On small screens it still shrinks.'],
  2: ['Which box fits on **every** screen?', ['.b', '.a', '.c', 'None of them'], '100% is always just as wide as the space there is.', '.a { width: 800px; }\n.b { width: 100%; }\n.c { min-width: 800px; }'],
},
'web-screens/1': {
  0: ['What color is the page on a computer that’s 1200 pixels wide?', ['Gold', 'Navy', 'Black', 'Gold and navy'], '1200 is more than 600, so the @media part doesn’t count.', 'body { background: gold; }\n\n@media (max-width: 600px) {\n  body { background: navy; }\n}'],
  1: ['Which one is only for small screens?', ['@media (max-width: 500px)', '@media (min-width: 500px)', '@media (small)', '@phone (500px)'], 'max-width: 500px means “up to 500 pixels wide”.'],
  2: ['Your menu is stacked, and you want it side by side. What do you write?', ['flex-direction: row;', 'flex-direction: column;', 'display: side;', 'text-align: row;'], 'row is next to each other, and column is on top of each other.'],
  3: ['How many } does this need at the end?', ['2', '1', '0', '3'], 'One closes p, and one closes @media. Each { needs its own }.', '@media (max-width: 400px) {\n  p {\n    color: red;'],
},
'web-screens/2': {
  0: ['A button has `position: fixed`. You scroll down. What does it do?', ['It stays where it is', 'It scrolls away', 'It gets smaller', 'It breaks'], 'fixed sticks to the screen, not to the page.'],
  1: ['Where does the star go?', ['The top right corner', 'The bottom left corner', 'The top left corner', 'The middle'], 'top: 0 is all the way up, and right: 0 is all the way right.', '.star {\n  position: absolute;\n  top: 0;\n  right: 0;\n}'],
  2: ['A card has `position: relative`. What does that do for a badge inside with `position: absolute`?', ['The badge uses the card’s corners', 'The badge gets bigger', 'The badge goes away', 'The badge covers the page'], 'absolute looks for the nearest parent with a position.'],
  3: ['A picture covers your menu. What do you give the menu?', ['A bigger z-index', 'A smaller font', 'A bigger gap', 'A longer name'], 'The one with the bigger z-index is on top.'],
},
'web-screens/3': {
  0: ['What does a CSS variable’s name always start with?', ['Two dashes', 'A dollar sign', 'The word let', 'A dot'], 'Like --main. The dashes tell CSS that you made it.'],
  1: ['What does `background: var(--sky);` do?', ['Uses the color in --sky', 'Makes a variable called sky', 'Draws a sky', 'Changes --sky'], 'var( ) reads a variable. You make one with --sky: blue;'],
  2: ['What color is the button?', ['Purple', 'Orange', 'Black', 'White'], '--hot is purple here, and the button uses --hot.', ':root {\n  --cold: orange;\n  --hot: purple;\n}\n\nbutton {\n  color: var(--hot);\n}'],
  3: ['You use `var(--main)` in 12 places. How many lines do you change for a new color?', ['1', '12', '13', '0'], 'You change it where it’s made, and all 12 follow.'],
},
'web-screens/boss': { 1: ['How wide is the box on a phone that’s 300 pixels wide?', ['150 pixels', '400 pixels', '300 pixels', '50 pixels'], 'Half of 300 is 150, and that’s less than 400, so max-width does nothing.', '.box {\n  width: 50%;\n  max-width: 400px;\n}'] },
'web-js/0': {
  0: ['A button should do something when you click it. Which one makes that work?', ['JavaScript', 'CSS', 'A bigger heading', 'alt'], 'HTML is what’s there, CSS is the look, and JavaScript is what it does.'],
  1: ['How do you change the words of `h` to Bye?', ['h.textContent = "Bye";', 'h.color = "Bye";', 'h = Bye;', 'textContent("Bye");'], 'textContent is the words inside.'],
  2: ['What does this line find?', ['The first thing with class="hero"', 'The thing with id="hero"', 'A <hero> tag', 'Nothing'], 'A dot means a class, just like in CSS.', 'document.querySelector(".hero")'],
},
'web-js/1': {
  0: ['You click the button 4 times. How many times does the code inside run?', ['4', '1', '0', '5'], 'It runs once for each click.', 'button.addEventListener("click", () => {\n  h.textContent = "Ouch!";\n});'],
  1: ['A click counter is made with `const n = 0;`. What happens at `n += 1`?', ['An error', 'n is 1', 'n stays 0', 'n is 01'], 'A const can’t change, so a counter needs let.'],
  2: ['Where does `let clicks = 0;` go, so the counter works?', ['Above the click code', 'Inside the click code', 'In the CSS', 'In the button’s text'], 'Inside, it would start at 0 again with each click.'],
},
'web-js/2': {
  0: ['What is `age.value` for an input called `age`?', ['What someone typed in it', 'How big the box is', 'Its label', 'Its color'], 'value is what’s in the box right now.'],
  1: ['Which one checks that the answer is `cat`?', ['answer === "cat"', 'answer = "cat"', 'answer + "cat"', 'answer.cat'], 'Three === ask if two things are the same.'],
  3: ['What does this show if you type Leo?', ['Leo wins!', 'box.value wins!', 'wins! Leo', 'Leo'], 'What you type comes first, and then the text is added.', 'h1.textContent = box.value + " wins!";'],
},
'web-js/3': {
  0: ['A box doesn’t have the class `big`. What does `box.classList.toggle("big")` do?', ['Adds the class', 'Takes the class away', 'Nothing', 'Makes a second box'], 'toggle puts it on if it’s off, and off if it’s on.'],
  1: ['You want to change **every** paragraph. What do you need?', ['querySelectorAll("p")', 'querySelector("p")', 'querySelector("all")', 'getParagraph()'], 'querySelector only finds the first one.'],
  2: ['How do you run `tick` once every second?', ['setInterval(tick, 1000);', 'setInterval(tick, 1);', 'setInterval(1000, tick);', 'tick(1000);'], 'It counts in milliseconds, and 1000 of them make a second.'],
  3: ['A page has a class `dark` on its body. How do you go back to light?', ['Take the class away', 'Make a new page', 'Add dark again', 'Delete the CSS'], 'One class holds the whole look. toggle turns it on and off.'],
},
'web-js/boss': { 0: ['Someone clicks 2 times. What does the h1 say?', ['Hungry', 'Full', '2', 'Nothing'], 'n is 2. That isn’t bigger than 4, so else runs.', 'let n = 0;\nbutton.addEventListener("click", () => {\n  n += 1;\n  if (n > 4) {\n    h1.textContent = "Full";\n  } else {\n    h1.textContent = "Hungry";\n  }\n});'] },
'py-start/0': {
  1: ['What’s wrong with `Print("Hi!")`?', ['The P should be a small p', 'It needs more quotes', 'It needs a semicolon', 'Nothing'], 'Big and small letters matter in Python.'],
  3: ['How do you leave a note that Python skips?', ['# my note', '// my note', 'note: my note', '"my note"!'], 'Python skips everything after a #.'],
},
'py-start/2': {
  0: ['Which line makes the turtle walk?', ['turtle.forward(90)', 'turtle.left(90)', 'turtle.right(90)', 'turtle.bgcolor("red")'], 'left and right only turn it. forward moves it.'],
  1: ['Which line sends the turtle the furthest to the left?', ['turtle.goto(-150, 0)', 'turtle.goto(150, 0)', 'turtle.goto(0, 150)', 'turtle.goto(0, -150)'], 'The first number is x. Below 0 is left of the middle.'],
  3: ['What do you see in the end?', ['A small red dot on a big blue one', 'Only a blue dot', 'Only a red dot', 'Nothing'], 'The red one is drawn later, so it’s on top. It’s smaller, so you still see blue around it.', 'import turtle\nturtle.dot(120, "blue")\nturtle.dot(40, "red")'],
},
'py-start/3': {
  2: ['You forgot a bracket on line 7. Where might Python say the problem is?', ['Line 8', 'Line 1', 'Line 70', 'It says nothing'], 'Python sometimes notices one line too late, so look at the line before too.'],
  3: ['What’s wrong with this line?', ['A quote is missing', 'There’s a space at the start', 'print needs a big P', 'Nothing'], 'Words need a quote at both ends.', 'print("Hi)'],
},
'py-start/boss': { 1: ['Where does `turtle.goto(-150, 100)` go?', ['The top left', 'The top right', 'The bottom left', 'The bottom right'], 'x is below 0, so it’s left. y is above 0, so it’s up.'] },
'py-vars/0': { 2: ['Which name does **not** work?', ['2nd_place', 'second_place', 'place2', 'place'], 'A name can’t start with a number.'] },
'py-vars/1': { 2: ['`fuel` is 9. What is it after `fuel -= 4`?', ['5', '-4', '4', '13'], '`-=` takes away from what’s there.'] },
'py-vars/2': { 3: ['`pet = "cat"`. What does `print("My {pet}")` print?', ['My {pet}', 'My cat', 'My pet', 'cat'], 'There’s no f before the quotes, so Python prints it just as it is.'] },
'py-vars/3': {
  0: ['The player types 6. What does this print?', ['12', '66', '6 6', 'An error'], 'int turns the text into a number, so * really multiplies.', 'n = int(input("Number? "))\nprint(n * 2)'],
  1: ['How do you turn `"25"` into a number?', ['int("25")', 'str("25")', 'number("25")', '"25" + 0'], 'int makes a whole number out of text.'],
  3: ['`a = input("Number? ")`, and the player types 3. What is `a`?', ['"3"', '3', '3.0', 'Nothing'], 'input always gives text, even if it looks like a number.'],
},
'py-ifs/0': { 3: ['A line after an `if` has **no** spaces in front. Does it belong to the if?', ['No, it always runs', 'Yes, it does', 'Only if it’s short', 'Only with an else'], 'Only the lines with 4 spaces in front are inside.'] },
'py-ifs/1': {
  1: ['An if has five `elif` parts and an else. Is that OK?', ['Yes', 'No, one elif at most', 'No, else isn’t allowed', 'Only in games'], 'You can have as many as you need.'],
  3: ['When does Python look at an `elif`?', ['When everything above it was false', 'Always', 'When the if was true', 'Only after else'], 'It means “otherwise, if”.'],
},
'py-ifs/2': { 2: ['x is 25. What is `10 < x < 20`?', ['False', 'True', '25', 'An error'], '25 is bigger than 10, but it isn’t smaller than 20.'] },
'py-ifs/3': {
  0: ['How do you roll a dice from 1 to 6?', ['random.randint(1, 6)', 'random.randint(0, 6)', 'random.randint(6)', 'random.dice()'], 'randint counts both ends, so you get 1, 6 and all in between.'],
  1: ['`random.randint(1, 6)` gives an error at the top of your program. What did you forget?', ['import random', 'print', 'A loop', 'random = 6'], 'You have to import the tools before you use them.'],
  3: ['How do you pick a surprise pet from the list `pets`?', ['random.choice(pets)', 'pets.random', 'random.randint(pets)', 'choice = pets'], 'choice picks one thing out of a list.'],
},
'py-ifs/boss': { 1: ['Which one is true when `n` is 7?', ['n > 5 and n < 10', 'n > 5 and n < 6', 'n < 5 or n > 10', 'not n == 7'], '7 is bigger than 5 and smaller than 10, so both parts are true.'] },
'py-loops/1': {
  0: ['How many dots does this draw?', ['8', '7', '9', '15'], 'range(8) goes around 8 times.', 'for i in range(8):\n    turtle.goto(0, i * 15)\n    turtle.dot(10, "blue")'],
  1: ['Where is the **last** dot?', ['x is 60', 'x is 90', 'x is 20', 'x is 4'], 'i is 0, 1, 2 and then 3. And 3 * 20 is 60.', 'for i in range(4):\n    turtle.goto(i * 20, 0)\n    turtle.dot(10, "red")'],
  2: ['You want each star in a new place. Where does `x = random.randint(-200, 200)` go?', ['Inside the loop', 'Above the loop', 'After the loop', 'In the color'], 'Inside, a new number is picked each time around.'],
  3: ['How do you make the dots go up instead of across?', ['turtle.goto(0, i * 60)', 'turtle.goto(i * 90, 0)', 'turtle.goto(i, i)', 'range(60)'], 'The second number is y, and that’s how high it is.', 'for i in range(3):\n    turtle.goto(i * 60, 0)\n    turtle.dot(10, "red")'],
},
'py-loops/2': {
  1: ['What makes this loop stop?', ['n -= 1', 'print("Hi")', 'n = 4', 'The colon'], 'n gets smaller each time, until it isn’t bigger than 0.', 'n = 4\nwhile n > 0:\n    print("Hi")\n    n -= 1'],
  3: ['You want to print something exactly 7 times. Which loop?', ['for', 'while', 'if', 'def'], 'for i in range(7) counts for you.'],
},
'py-loops/3': {
  2: ['How many stars does this print?', ['10', '7', '5', '2'], '5 times around, with 2 stars each time.', 'for a in range(5):\n    for b in range(2):\n        print("*")'],
  3: ['You add up numbers in a loop. Where does `total = 0` go?', ['Above the loop', 'Inside the loop', 'After the print', 'Nowhere'], 'Inside, it would start at 0 again each time around.'],
},
'py-funcs/0': { 1: ['How many times does this print Hop?', ['2', '1', '0', '3'], 'def only makes it. The two lines hop() call it.', 'def hop():\n    print("Hop")\n\nhop()\nhop()'] },
'py-funcs/1': { 2: ['`x = add(2, 3)` leaves None in x. What did add forget?', ['return', 'print', 'a loop', 'input'], 'Without return, a function hands back nothing, and that’s None.'] },
'py-funcs/2': { 2: ['The list has 4 things. What’s the index of the last one?', ['3', '4', '5', '1'], 'Counting starts at 0, so it’s 0, 1, 2, 3.'] },
'py-games/0': { 1: ['`ages = {"Mia": 9}`. What is `"Mia"` here?', ['A key', 'A value', 'An index', 'A function'], 'You look up the value 9 with the key "Mia".'] },
'py-games/1': {
  0: ['A function changes `score`, which was made outside of it. What does it need first?', ['global score', 'import score', 'return score', 'score = score'], 'global says: use the one from outside.'],
  1: ['Your turtle game leaves old pictures all over. What did you forget?', ['turtle.clear()', 'turtle.done()', 'turtle.listen()', 'turtle.left(90)'], 'clear wipes the old picture before you draw the new one.'],
  3: ['What does `x -= 4` do?', ['Moves it left', 'Moves it right', 'Moves it up', 'Moves it down'], 'x is across, and a smaller x is more to the left.'],
},
'py-games/2': {
  1: ['You wrote `turtle.onkey(up, "Up")`, but the key does nothing. What’s missing?', ['turtle.listen()', 'turtle.forward(1)', 'turtle.clear()', 'print("Up")'], 'listen tells the window to pay attention to the keys.'],
  2: ['What’s wrong with `turtle.onscreenclick(jump())`?', ['The brackets after jump', 'The name jump', 'It needs a color', 'Nothing'], 'With brackets, jump runs right away. You give its name, and turtle calls it later.'],
},
'py-games/3': {
  0: ['The score is always 0 or 1. Why?', ['score = 0 is inside the go function', 'The game is too hard', 'score needs quotes', 'The timer is too fast'], 'go runs again and again, so the score starts over each time.'],
  1: ['You have a list of 30 rocks. How do you move all of them?', ['for rock in rocks:', 'rocks += 30', 'move(30)', 'if rocks:'], 'The loop does the same thing for each rock.'],
  3: ['What keeps a turtle game going?', ['The function calls ontimer again', 'turtle.done() is at the top', 'A very long list', 'print'], 'Each time, it plans the next time. Without that, it stops.'],
},
'py-games/boss': { 1: ['What does this print after 2 taps?', ['1, and then 2', '1, and then 1', '0, and then 1', 'An error'], 'global lets tap change the lives from outside, so it keeps counting.', 'lives = 0\n\ndef tap(x, y):\n    global lives\n    lives += 1\n    print(lives)\n\nturtle.onscreenclick(tap)'] },
'py-text/0': { 3: ['What is `"star"[::-1]`?', ['"rats"', '"star"', '"r"', '"sta"'], 'A step of -1 goes from the end to the start.'] },
'py-text/3': { 3: ['Which one makes the same list as this loop?', ['out = [w.upper() for w in words]', 'out = words.upper()', 'out = [upper for words]', 'out = [w for w in upper]'], 'First what you want, then where it comes from.', 'out = []\nfor w in words:\n    out.append(w.upper())'] },
'py-smart/0': { 3: ['`f = lambda n: n * 3`. What is `f(5)`?', ['15', '53', '8', 'n * 3'], 'It’s a small function: it takes n, and gives back n * 3.'] },
'py-smart/2': { 2: ['Which error does `int("cat")` give?', ['ValueError', 'IndexError', 'KeyError', 'ZeroDivisionError'], 'It’s text, but the value can’t be turned into a number.'] },
'py-smart/3': { 3: ['What does every recursive function need?', ['A time when it stops', 'A for loop', 'Two names', 'A list'], 'Without one, it calls itself until Python gives up.'] },
'py-class/0': { 2: ['In a class, how does a method get to the dog’s own name?', ['self.name', 'Dog.name()', 'name.self', 'the.name'], 'self is the object itself, so self.name is **its** name.'] },
'py-class/2': {
  2: ['How do you make a list of 5 cats from `class Cat`?', ['[Cat() for i in range(5)]', 'Cat * 5', 'Cat(5)', '[Cat, 5]'], 'It makes a new Cat each time around.'],
  3: ['`a = Enemy()` and `b = Enemy()`. You take 5 health from a. What happens to b?', ['Nothing', 'It loses 5 too', 'It goes away', 'It gets 5'], 'Each object keeps its own values.'],
},
'py-class/3': { 3: ['A Robot should have everything a Toy has, plus more. What do you write?', ['class Robot(Toy):', 'class Toy(Robot):', 'class Robot + Toy:', 'Robot = Toy'], 'The one in the brackets is the one it gets everything from.'] },
'py-algo/0': { 3: ['`grid` is 3 by 3. Where is `grid[2][0]`?', ['The bottom left', 'The top right', 'The middle', 'The top left'], 'First the row, counting down from 0. Then the place in that row.'] },
'py-algo/1': {
  0: ['The list is `[8, 1, 5, 3]`. What do you have to do before a binary search?', ['Sort it', 'Make it longer', 'Turn it into text', 'Nothing'], 'It throws away half each time, and that only works if things are in order.'],
  2: ['You guess a number from 1 to 100. 50 was too **low**. What’s the best next guess?', ['75', '51', '25', '100'], 'It’s from 51 to 100 now, and 75 is about the middle.'],
  3: ['A list gets twice as long. How many more checks does binary search need?', ['1 more', 'Twice as many', '100 more', 'None'], 'One check cuts the list in half, so twice as long is just one extra.'],
},
'py-algo/2': { 2: ['One bubble sort trip goes over `[7, 2, 9, 4]`. Which number is last now?', ['9', '4', '7', '2'], 'The biggest one is pushed all the way to the end.'] },
'py-algo/3': { 2: ['A maze search doesn’t remember where it was. What could happen?', ['It never ends', 'It finds the way faster', 'The maze gets smaller', 'Nothing'], 'It could walk the same circle again and again.'] },
'app-files/0': {
  0: ['You call your first page `home.html`, and visitors get an error at `my-site.com`. How do you fix it?', ['Call it index.html', 'Call it HOME.html', 'Add more CSS', 'Make it shorter'], 'If nobody asks for a file by name, the server looks for index.html.'],
  1: ['Where do the things that people **see** on a page go?', ['In the <body>', 'In the <head>', 'In the <title>', 'In the <link>'], 'The head has facts about the page. The body is the page.'],
  2: ['The browser tab just says “index.html”. What’s missing?', ['A <title>', 'An <h1>', 'A <footer>', 'Some CSS'], 'The title is the name on the tab.'],
},
'app-files/1': {
  0: ['What does `<link rel="stylesheet" href="look.css">` do?', ['Uses the CSS in look.css', 'Makes a link to click', 'Runs look.css as JavaScript', 'Copies look.css'], 'It connects the CSS file to the page.'],
  1: ['Your file is `styles.css`, and the page links `style.css`. What do you see?', ['A page without your CSS', 'A normal page', 'A blank page', 'Only the CSS'], 'The name has to be just the same, or the browser can’t find it.'],
  2: ['`a.css` makes p red. `b.css` makes p blue. You link a.css, then b.css. What color is p?', ['Blue', 'Red', 'Purple', 'Black'], 'With the same selector, the last one wins.'],
},
'app-files/2': {
  0: ['What’s wrong with `<script href="app.js"></script>`?', ['It should be src', 'It should be a link', 'app.js needs a folder', 'Nothing'], 'Scripts use src. Only link and a use href.'],
  1: ['A script in the head can’t find your button. What do you add to the script tag?', ['defer', 'href', 'hidden', 'alt'], 'With defer, it waits until the whole page is read, button and all.'],
  2: ['You want to check a value while you code, without changing the page. What do you use?', ['console.log(value);', 'value.title', '<p>value</p>', 'alt="value"'], 'It shows in the console, where only coders look.'],
},
'app-files/3': {
  0: ['`cat.png` is in a folder called `pics`. What does index.html write?', ['src="pics/cat.png"', 'src="cat.png/pics"', 'src="cat.png"', 'src="pics.cat"'], 'First the folder, then a slash, then the file.'],
  1: ['What does `<a href="games.html">Play</a>` do when you click it?', ['Opens games.html', 'Plays a sound', 'Changes the word Play', 'Makes a new file'], 'href is where the link goes.'],
  2: ['You want the same colors on 5 pages. What’s the best way?', ['One CSS file that all 5 link', '5 copies of the CSS', 'Color each tag', 'One very long page'], 'Then you only change one file.'],
  3: ['The file is `Cat.png`, and you wrote `cat.png`. It works at home but not online. Why?', ['Big and small letters count online', 'Pictures don’t work online', 'Cats aren’t allowed', 'The file is too big'], 'Most web servers see them as two different files.'],
},
'app-files/boss': { 0: ['The button is there and looks nice, but it does nothing. Which file do you open?', ['app.js', 'style.css', 'index.html', 'cat.png'], 'What an app **does** is in the JavaScript.'] },
'app-state/0': {
  0: ['Which one is state in a quiz app?', ['How many points you have', 'The color of the buttons', 'The name of the CSS file', 'The font'], 'State is what the app has to remember while you use it.'],
  1: ['You change the state. What do you call next?', ['render()', 'reload()', 'state()', 'export()'], 'render draws the page again from the new state.'],
  3: ['`lives -= 1` runs, but the hearts on the page stay the same. What do you add?', ['render(); after it', 'Another life', 'let lives; inside it', 'More hearts'], 'Changing a variable doesn’t change the page. render does that.'],
},
'app-state/1': {
  0: ['You made an li with `createElement`, but you can’t see it. What’s missing?', ['list.append(li);', 'createElement(li);', 'li.delete();', 'A bigger li'], 'A new element is nowhere until you put it on the page.'],
  1: ['You append Milk, and then Eggs. Which one is lower on the page?', ['Eggs', 'Milk', 'Neither', 'They’re on top of each other'], 'append always puts it at the end.'],
  2: ['Each time you add something, the whole list shows twice. What did render forget?', ['list.replaceChildren();', 'list.append(li);', 'A second list', 'console.log(list);'], 'You have to clear the old ones before you draw them all again.'],
},
'app-state/2': {
  0: ['You press Enter in a form and the page flashes and reloads. What did you forget?', ['event.preventDefault();', 'event.reload();', 'input.value = "";', 'form.hidden = true;'], 'Forms reload the page by themselves. This stops it.'],
  1: ['How do you empty a text box?', ['input.value = "";', 'input.empty();', 'input = 0;', 'input.textContent = "";'], 'value is what’s in the box, so make it an empty text.'],
  2: ['What is `"  ".trim() === ""`?', ['true', 'false', '"  "', 'An error'], 'trim takes the spaces off both ends, and then nothing is left.'],
  3: ['Which event happens if you click Send **or** press Enter?', ['submit', 'click', 'keydown', 'open'], 'submit is for the whole form, however it’s sent.'],
},
'app-state/3': {
  0: ['`open` is false. What is it after `open = !open;`?', ['true', 'false', '"open"', 'null'], '! turns it around.'],
  1: ['What does `pets.filter(p => p !== "Rex")` give you?', ['All pets but Rex', 'Only Rex', 'Rex at the end', 'Nothing'], 'It keeps each one that isn’t Rex.'],
  2: ['A game list needs a name **and** stars for each game. What do you put in the list?', ['Objects', 'Only names', 'Only numbers', 'Functions'], 'An object can hold more than one fact.'],
},
'app-state/boss': { 0: ['Someone clicks 3 times. What does the h1 show?', ['3', '0', '1', 'Nothing'], 'render runs after each change, so the page keeps up.', 'let count = 0;\nfunction render() {\n  h1.textContent = count;\n}\nbutton.addEventListener("click", () => {\n  count += 1;\n  render();\n});\nrender();'] },
'app-modules/0': {
  0: ['app.js can’t import `add` from math.js. What does math.js have to write before `function add`?', ['export', 'import', 'return', 'await'], 'Only things with export can be used by other files.'],
  1: ['The browser says: “Cannot use import outside a module”. What do you add to the script tag?', ['type="module"', 'type="import"', 'href="module"', 'export'], 'A script needs to be a module before it can import.'],
  2: ['`data.js` is next to `app.js`. What does app.js write?', ['from "./data.js"', 'from "data.js"', 'from "../data.js"', 'from data'], './ means: in the same folder as this file.'],
},
'app-modules/1': {
  0: ['All 2000 lines of an app are in one file. What’s the problem?', ['It’s hard to find things', 'It can’t run', 'It’s too heavy to save', 'The colors get lost'], 'Smaller files with one job each are easier to work with.'],
  1: ['An app has data.js, view.js and style.css. Where do you change **how a card is drawn on the page**?', ['view.js', 'data.js', 'style.png', 'In every file'], 'view.js makes what you see out of the data.'],
  2: ['`js/view.js` wants `js/store.js`. What’s wrong with `from "./js/store.js"`?', ['It looks for a js folder inside js', 'It needs quotes', 'store is a bad name', 'Nothing'], './ starts in the folder of the file you’re in, and that’s already js.'],
  3: ['`js/app.js` needs `data/pets.js`. What does it write?', ['from "../data/pets.js"', 'from "./data/pets.js"', 'from "pets.js"', 'from "js/data/pets.js"'], 'Go up out of js with ../, and then into data.'],
},
'app-modules/2': {
  0: ['Where do you put `let coins = 0;` and `addCoin()`?', ['In store.js', 'In style.css', 'In index.html', 'In a comment'], 'The store keeps the state and the ways to change it.'],
  1: ['How does app.js give the player a coin, if coins is private in store.js?', ['It calls addCoin() from the store', 'It writes coins += 1', 'It copies store.js', 'It can’t'], 'The store exports functions, and those change the state.'],
  2: ['a.js adds a coin in the store. Then b.js looks at the coins. What does it see?', ['The new number', 'The old number', 'Its own coins', 'An error'], 'There’s only one store, and they share it.'],
  3: ['Players found a button that makes their lives go below 0. Where’s the best place to stop that?', ['In the store’s function', 'In that one button', 'In the CSS', 'In a sign on the page'], 'Then no button can ever break the rule.'],
},
'app-modules/3': {
  0: ['What’s wrong with this JSON: `{ name: "Bo" }`?', ['name needs double quotes', 'Bo needs no quotes', 'The colon should be =', 'Nothing'], 'In JSON, each name has double quotes around it.'],
  1: ['`fetch` gives you a promise, not the answer. What do you put in front of it?', ['await', 'export', 'let', 'wait()'], 'await waits until the answer is there.'],
},
'app-modules/boss': { 0: ['What does app.js show?', ['Hi Mia!', 'Hi name!', 'hello(Mia)', 'An error'], 'app.js gets hello from the other file, and calls it with "Mia".', '// words.js\nexport function hello(name) {\n  return "Hi " + name + "!";\n}\n\n// app.js\nimport { hello } from "./words.js";\nconsole.log(hello("Mia"));'] },
'app-save/0': {
  0: ['A normal variable has your high score. What happens to it when you reload?', ['It’s gone', 'It’s still there', 'It doubles', 'It’s sent to a friend'], 'Only things you save, like in localStorage, are still there.'],
  1: ['`localStorage.getItem("best")` gives you `null`. What does that mean?', ['Nothing was saved with that name', 'The best is 0', 'The browser is broken', 'It was saved twice'], 'null means there’s nothing there.'],
  2: ['What does this output?', ['8', '71', '7 1', 'null'], 'Number turns the text "7" into 7, so + adds.', 'localStorage.setItem("n", 7);\nconsole.log(Number(localStorage.getItem("n")) + 1);'],
  3: ['Which one is fine to keep in localStorage?', ['Dark mode on or off', 'Your password', 'A bank card number', 'A friend’s secret'], 'Anyone who uses that computer can read it, so no secrets.'],
},
'app-save/1': {
  0: ['What is `JSON.stringify([1, 2])`?', ['The text "[1,2]"', 'The list [1, 2]', 'The number 12', 'An error'], 'stringify makes text, so you can save it.'],
  1: ['What does `JSON.parse("[1,2]")` give you?', ['A real list', 'Some text', 'The number 3', 'A file'], 'parse turns the text back into a list you can use.'],
  2: ['What is `null ?? "[]"`?', ['"[]"', 'null', '"null[]"', 'An error'], '?? gives the thing on the right if the left one is null.'],
},
'app-save/2': {
  0: ['How do you bring back a section that you hid?', ['section.hidden = false;', 'section.show = 1;', 'section.append();', 'hidden(section);'], 'It was only off the screen, so you can switch it on again.'],
  1: ['A button should remember `42`, and `button.dataset.id` should give it. What do you write in the HTML?', ['data-id="42"', 'dataset="42"', 'id="data"', 'value-id="42"'], 'data-id in HTML is dataset.id in JavaScript.'],
  2: ['On a phone, your page looks tiny, like it’s far away. What’s missing in the head?', ['The viewport line', 'The title', 'The script', 'A bigger h1'], 'It tells the phone to use its own width.'],
  3: ['How do you hide **all** pages before you show one?', ['Loop over querySelectorAll(".page")', 'querySelector(".page").hidden', 'Delete the pages', 'Close the browser'], 'querySelectorAll gives you every one of them.'],
},
'app-save/3': {
  0: ['Saved data might be broken, and your app shouldn’t crash. What do you use?', ['try and catch', 'if and else', 'export and import', 'let and const'], 'If something in try goes wrong, catch takes over.'],
  1: ['Someone types `<b>Hi</b>`. You show it with `textContent`. What do people see?', ['<b>Hi</b>', 'Hi in bold', 'Nothing', 'An error'], 'textContent shows it as plain text. The browser won’t run it, so it’s safe.'],
  2: ['Your app is only on your own computer. Can a friend open it at home?', ['No, it has to be on a web server', 'Yes, always', 'Only at night', 'Only with your password'], 'A web server is a computer that’s always on and shares your files.'],
  3: ['What does this output?', ['Hi', 'Plan B', 'Hi and Plan B', 'Nothing'], 'This JSON is fine, so nothing goes wrong and catch is skipped.', 'try {\n  JSON.parse("[1, 2]");\n  console.log("Hi");\n} catch (error) {\n  console.log("Plan B");\n}'],
},
'app-save/boss': { 0: ['Someone adds "Milk", then reloads the page. What’s in the list?', ['Milk', 'Nothing. It was never saved', 'Milk twice', 'An error'], 'This time, add saves the list too, so it’s still there.', 'const items = JSON.parse(localStorage.getItem("items") ?? "[]");\n\nfunction add(item) {\n  items.push(item);\n  localStorage.setItem("items", JSON.stringify(items));\n  render();\n}'] },
});

// Questions that run code, but where new words or numbers wouldn't change enough. They have a second version too.
for (const [at, more] of Object.entries({
'py-vars/0': {
  1: ['What does this code output?', ['pet', 'hamster', 'pet hamster', 'An error'], 'With quotes it’s only a word, not the variable.', 'pet = "hamster"\nprint("pet")'],
},
'py-vars/1': {
  1: ['What does this code output?', ['7', '2', '9', 'b'], 'b is a copy of what a was at that moment, and that was 7.', 'a = 7\nb = a\na = a + 2\nprint(b)'],
},
'py-vars/2': {
  1: ['What does this code output?', ['Hi {pet}', 'Hi Rex', 'Hi pet', 'Rex'], 'There’s no f before the quotes, so nothing is swapped.', 'pet = "Rex"\nprint("Hi {pet}")'],
},
'py-ifs/2': {
  0: ['What does this code output?', ['True', 'False', 'True True', 'An error'], 'and is True only if both sides are, and here they are.', 'print(True and True)'],
},
'py-loops/boss': {
  1: ['What does this code output?', ['0 then 0 then 0 then 1', '0 then 1 then 2 then 3', '1 then 1', '0 then 0'], 'It multiplies each a with each b: 0 * 0, 0 * 1, 1 * 0 and 1 * 1.', 'for a in range(2):\n    for b in range(2):\n        print(a * b)'],
},
'py-games/2': {
  0: ['What does this code output?', ['15', '-15', '25', '0'], '5 - 20 is -15, and abs takes the minus sign away.', 'print(abs(5 - 20))'],
},
'py-text/2': {
  0: ['What does this code output?', ['5', '0', 'a', 'None'], '"a" is in there, so get gives its value. The 0 is only for when it’s missing.', 'd = {"a": 5}\nprint(d.get("a", 0))'],
  1: ['What does this code output?', ['3', '5', '7', '2'], 'A set keeps each one only once: 1, 2 and 7.', 'print(len(set([1, 1, 2, 2, 7])))'],
  2: ['What does this code output?', ['3', '2', '1', 'b'], 'It counts each letter, and there are three b’s.', 'c = {}\nfor x in "abbb":\n    c[x] = c.get(x, 0) + 1\nprint(c["b"])'],
},
'py-text/boss': {
  0: ['What does this code output?', ['4 2', '4 4', '2 4', '2 2'], 'There are 4 words, but only 2 different ones.', 'words = "tick tock tick tock".split()\nprint(len(words), len(set(words)))'],
},
'py-class/1': {
  0: ['What does this code output?', ['False', 'True', 'press', 'None'], 'The first press turns it on, and the second turns it off again.', 'class Lamp:\n    def __init__(self):\n        self.on = False\n    def press(self):\n        self.on = not self.on\n\nl = Lamp()\nl.press()\nl.press()\nprint(l.on)'],
  2: ['What does this code output?', ['Robot 7', 'Robot', '7', 'self.n'], 'print uses what __str__ gives back.', 'class Robot:\n    def __init__(self, n):\n        self.n = n\n    def __str__(self):\n        return f"Robot {self.n}"\n\nprint(Robot(7))'],
},
'py-class/3': {
  0: ['What does this code output?', ['4', 'Dog', 'Animal', 'An error'], 'Dog has no legs method of its own, so it uses the one from Animal.', 'class Animal:\n    def legs(self):\n        return 4\n\nclass Dog(Animal):\n    pass\n\nprint(Dog().legs())'],
  1: ['What does this code output?', ['2', '4', '6', 'An error'], 'Bird has its own legs method, and that one wins.', 'class Animal:\n    def legs(self):\n        return 4\n\nclass Bird(Animal):\n    def legs(self):\n        return 2\n\nprint(Bird().legs())'],
  2: ['What does this code output?', ['10', '4', '6', '46'], 'super().legs() gives 4 from Animal, and then Ant adds 6.', 'class Animal:\n    def legs(self):\n        return 4\n\nclass Ant(Animal):\n    def legs(self):\n        return super().legs() + 6\n\nprint(Ant().legs())'],
},
'py-algo/0': {
  1: ['What does this code output?', ['3 2', '2 3', '6 1', '3 3'], 'There are 3 rows, and 2 places in each row.', 'g = [[0, 0], [0, 0], [0, 0]]\nprint(len(g), len(g[0]))'],
},
'py-algo/2': {
  1: ['What does this code output?', ['[3, 1, 9]', '[1, 3, 9]', '[9, 3, 1]', '[9, 1, 3]'], '9 swaps with 3, and then with 1. One trip isn’t enough to sort it all.', 'a = [9, 3, 1]\nfor i in range(2):\n    if a[i] > a[i + 1]:\n        a[i], a[i + 1] = a[i + 1], a[i]\nprint(a)'],
},
'py-algo/3': {
  3: ['What does this code output?', ['4', '3', '6', '1'], 'It goes 6, 5, 4, 3. 3 isn’t more than 3, so nothing new is added.', 'q = [6]\ncount = 0\nwhile q:\n    n = q.pop(0)\n    count += 1\n    if n > 3:\n        q.append(n - 1)\nprint(count)'],
},
'py-algo/boss': {
  1: ['What does this code output?', ['2', '4', '1', '3'], '4 items, then 2, then 1. That’s 2 cuts.', 'def f(a, x):\n    n = 0\n    while len(a) > 1:\n        a = a[len(a) // 2:] if x >= a[len(a) // 2] else a[:len(a) // 2]\n        n += 1\n    return n\n\nprint(f([1, 2, 3, 4], 1))'],
},
})) window.TWINS[at] = { ...window.TWINS[at], ...more };
