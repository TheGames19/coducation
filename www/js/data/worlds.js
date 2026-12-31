// Bit Valley, the world of the adventure: how it looks, who lives there and what they say. world.js draws the map and
// battle.js the battles. The lessons are the ones from the unit 'bk-first'.
//   people: one for each lesson: who teaches it. hi: what's wrong. ready: said once their fixes work
//   spots:  one list for each lesson, with one entry for each of its tasks: [name, story]
//   foes:   the glitch at the end of each lesson. The last one is the boss.
// {me} is the player's name.
const VALLEY = { n: 'Bit Valley',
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
    stage: ['The theater', 'The glitches shut down tonight’s show. The stage is yours now.'],
    foes: ['Snag', 'Mumble', 'Smudge', 'Stutter', 'Blurt', 'The Big Glitch'], end: 'The color is back, and every program in Bit Valley runs again.' };
/** What each lesson gives you. The picture is what flies at a glitch in a battle. */
const POWERS = [['Snap Power', '🧱'], ['Word Power', '💬'], ['Paint Power', '🎨'], ['Repeat Power', '🔁'], ['Question Power', '❓']];
