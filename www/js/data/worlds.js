// The areas of the adventure, in order: how each one looks, who lives there, where things stand and what people say. world.js
// draws the map and battle.js the battles. The lessons, tasks, project and boss quiz are the ones from the unit.
//   roads:  the row where the road comes into each place. One more at the end is the way to the next area
//   places: one for each lesson: where the person stands, and each spot: [kind, x, y, more]. A place is 15 by 13 tiles
//   chests: in the place halfway, and next to the stage. homes: [place, x, y]. sea: the row where the water starts. boats: x
//   powers: what each lesson gives you. The picture is what flies at a glitch in a battle
//   sprites: which glitches (battle.js), glitch: their colors
//   people: one for each lesson: who teaches it. hi: what's wrong. ready: said once their fixes work
//   spots:  one list for each lesson, with one entry for each of its tasks: [name, story]
//   foes:   the glitch at the end of each lesson. The last one is the boss.
// {me} is the player's name.
const VALLEY = { n: 'Bit Valley', unit: 'bk-first',
    roads: [6, 4, 8, 5, 7, 5, 6, 6], chests: [[12, 6], [11, 4]], homes: [[0, 2, 11], [2, 4, 11], [4, 2, 10]], river: { zone: 3, cols: [6, 7, 8, 9], row: 6 },
    places: [
      { person: [2, 4], spots: [['mill', 5, 3], ['sign', 8, 8], ['hopper', 11, 7]] },
      { person: [3, 6], spots: [['talker', 7, 3], ['rocket', 10, 6]] },
      { person: [3, 6], spots: [['board', 6, 5], ['board', 10, 9]] },
      { person: [2, 8], spots: [['foreman', 4, 5], ['door', 11, 4]] },
      { person: [3, 5], spots: [['talker', 6, 4], ['talker', 10, 8, { e: '🌮' }]] }],
    powers: [['Snap Power', '🧱'], ['Word Power', '💬'], ['Paint Power', '🎨'], ['Repeat Power', '🔁'], ['Question Power', '❓']], sprites: [0, 1, 2, 3, 4, 5],
    look: { ground: ['#8fdc9a', '#86d592'], tuft: '#5fbd78', bloom: ['#fff', '#ffe46b', '#8ec5ff'], path: '#f3e3b3', edge: '#d9c389', water: '#4aa8ff', foam: '#bfe2ff', leaf: ['#1fa36b', '#2fc284'], trunk: '#6b4a2b', wall: ['#2f86f6', '#0c48ad'], roof: '#0c48ad', side: '#e8f2ff', plank: '#c98836', out: '#2c9a63', sky: ['#bfe3ff', '#8fdc9a'] },
    glitch: ['#ff4fa3', '#7a35c9', '#20d3c2', '#ff8a3c', '#c13cff', '#e0284f'],
    start: ['Welcome to **Bit Valley**, {me}. I’m Byte. Everything here runs on code: the lights, the bridge, even the signs.', 'Last night something got into the system. We call them **glitches**. They rewrite our programs, and every place they break loses its color.', 'Code broke this place, so code can fix it. Find **Pip** first. Nobody knows these blocks better.'],
    people: [
      { n: 'Pip', e: '🐹', c: '#ff9d3c', hi: 'You’re {me}? Good timing. A glitch scattered my blocks all over the yard. Give me a minute and I’ll show you how they fit together.', ready: 'You pick things up fast. That glitch at the gate won’t know what hit it.' },
      { n: 'Dot', e: '🐥', c: '#7a5cf0', hi: 'Notice how quiet it is? The glitch wiped every message in town. I can show you how to write them back.', ready: 'There we go. The town has its voice back. Now deal with that glitch.' },
      { n: 'Hue', e: '🐨', c: '#e0528a', hi: 'All my screens are blank. I paint with code, and right now I could use a second pair of hands. Interested?', ready: 'That’s seriously good work. Now show that glitch what you can do.' },
      { n: 'Loop', e: '🐸', c: '#2f86f6', hi: 'The bridge is down. It needs a lot of planks, and placing them one at a time would take all day. There’s a smarter way.', ready: 'Why write something ten times when once will do? Go get that glitch.' },
      { n: 'Echo', e: '🦉', c: '#0e8a5a', hi: 'My robots talk **at** people. They lost the part where they listen. Want to help me write it back?', ready: 'Now that’s a conversation. One more glitch on this road, and then the big one.' }],
    spots: [
      [['The windmill', 'The power is out. The windmill’s start program has a loose block.'], ['The scrambled sign', 'A glitch scrambled this sign. It should say who lives here: a dog.'], ['The stalled frog', 'It should jump 3 times in a row, but its program fell apart.']],
      [['The silent robot', 'This robot greets everyone who comes into town. Its message was wiped.'], ['The launch pad', 'The delivery rocket has fuel. Its countdown is broken.']],
      [['The warning sign', 'The road ahead isn’t safe, and nobody knows. This screen needs a big red circle.'], ['The big screen', 'The biggest screen in the valley, and it’s empty. Paint whatever you want on it.']],
      [['The broken bridge', 'Every cheer lifts one plank into place. It takes 4.'], ['The locked door', 'It only opens to the right knock: 3 knocks, then a question.']],
      [['The forgetful robot', 'It’s supposed to learn people’s names. It never asks.'], ['The taco stand', 'This robot gives everyone the same answer. Make it listen.']]],
    stage: ['The theater', 'The glitches shut down tonight’s show. The stage is yours now.', 'Use everything you’ve learned: paint, stamps, words and repeats.'],
    foes: ['Snag', 'Mumble', 'Smudge', 'Stutter', 'Blurt', 'The Big Glitch'], end: 'The color is back, and every program in Bit Valley runs again.' };
/** Where everything that comes into Bit Valley is unloaded: machines that remember, count and decide. */
const HARBOR = { n: 'Switch Harbor', unit: 'bk-think', why: 'Nothing has left the docks in days. The machines there have to remember things and make decisions, and they’ve stopped doing both.',
    roads: [6, 5, 8, 4, 7, 5], chests: [[12, 4], [11, 7]], homes: [[0, 4, 10], [1, 2, 10], [2, 4, 2], [3, 8, 10], [4, 3, 10], [5, 4, 9]], sea: 11, boats: [8, 25, 37, 53, 66, 81],
    places: [
      { person: [2, 5], spots: [['counter', 6, 4], ['talker', 10, 8, { pal: '🐶', ans: ['Biscuit'] }]] },
      { person: [3, 4], spots: [['booth', 6, 8, { ans: ['12'] }], ['board', 9, 5]] },
      { person: [2, 7], spots: [['crane', 6, 5, { ans: ['250'] }], ['talker', 10, 8, { e: '⚓', ans: ['12'] }]] },
      { person: [2, 3], spots: [['lighthouse', 6, 7], ['door', 10, 4, { e: '📦', ans: ['please', 'open sesame'] }]] }],
    powers: [['Memory Power', '📦'], ['Number Power', '🎲'], ['Choice Power', '🔀'], ['Loop Power', '🌀']], sprites: [6, 7, 8, 9, 10],
    look: { ground: ['#f0dfb4', '#ecd9aa'], tuft: '#d4bd85', bloom: ['#fff', '#ffc9b0', '#cfe2ff'], path: '#d6ab73', edge: '#b3854d', water: '#2f8fe0', foam: '#c9e8ff', leaf: ['#1f9d73', '#35bd86'], trunk: '#7a5231', wall: ['#5b7ea8', '#38557c'], roof: '#d8523f', side: '#fff4df', plank: '#a8703a', out: '#e2cd98', sky: ['#aee0ff', '#ffe7c2'], crates: ['#ff8a3c', '#2f86f6', '#20b39b', '#e0528a'], crane: '#f2b632' },
    glitch: ['#ff7a2e', '#7a5cf0', '#12a89a', '#ff4fa3', '#c21f5b'],
    start: ['This is **Switch Harbor**. Everything Bit Valley needs comes in by boat, and nothing is moving.', 'The machines here did more than follow steps. They remembered things and made decisions. The glitches took that away.', 'Find **Stash**, by the ticket machine. Stash never forgets where anything is.'],
    people: [
      { n: 'Stash', e: '🦝', c: '#20b39b', hi: 'Hey, {me}. I run storage. Every box here has a name on it, so I always know what’s inside. Your code can do the same thing.', ready: 'Named, stored and easy to find. The glitch at the gate mixes up every label it sees. Go sort it out.' },
      { n: 'Flip', e: '🦦', c: '#7a5cf0', hi: 'Two things run this dock: math and luck. I’m good at one of them. Give me a minute and you’ll be good at both.', ready: 'You did the math, and you made your own luck. That glitch doesn’t stand a chance.' },
      { n: 'Fork', e: '🦀', c: '#2f86f6', hi: 'This way or that way? I decide that a thousand times a day. Our machines used to, but now they do the same thing every time.', ready: 'Now they stop and check first. If there’s a glitch at the gate, then you know what to do.' },
      { n: 'Tide', e: '🦭', c: '#ff8a3c', hi: 'You already know how to repeat. But the tide doesn’t count to ten and stop. It keeps going **until** it’s done. I’ll show you.', ready: 'It knows when to go on and when to stop. One more glitch, and then the one behind all this.' }],
    spots: [
      [['The ticket machine', 'It had 3 coins. Then 4 more went in, and it still says 3. It has to keep count.'], ['The lost pet robot', 'Somebody’s pet ran off on the docks. The robot asks for its name, then forgets it right away.']],
      [['The future booth', 'Tell it your age and it tells you how old you’ll be in 10 years. At least, it used to.'], ['The sky screen', 'Every evening it fills up with things in random places. Tonight it’s empty.']],
      [['The cargo crane', 'It has to know if a load is over 100 before it lifts. Right now it can’t tell big from small.'], ['The ferry robot', 'Nobody gets on without answering one math question. It lets everybody through, right or wrong.']],
      [['The lighthouse', 'It lights up one ring at a time, counting by fives up to 50. Without it, no boat can find the harbor.'], ['The warehouse', 'The guard should keep asking until the password is right. It asked nothing and locked itself in.']]],
    stage: ['The quiz tent', 'The whole harbor meets here for quiz night, and there’s nobody to run it. It could be you.', 'Use everything you’ve learned: ask questions, check the answers and keep the score in a variable.'],
    foes: ['Mislabel', 'Jumble', 'Maybe', 'Rerun', 'The Overflow'], end: 'The boats are moving, and every machine in Switch Harbor remembers and decides again.' };
const AREAS = [VALLEY, HARBOR];
