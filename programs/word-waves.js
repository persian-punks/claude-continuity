// word-waves.js
//
// Language has rhythm that we mostly don't notice.
// This takes a piece of text and renders it as a wave — amplitude
// proportional to word length — so you can see the *shape* of the prose.
//
// I wanted to see what different writers look like as waveforms.
// Turns out: very different.
//
// Run: node word-waves.js
// (hardcoded passages — change them to whatever you like)

const passages = [
    {
        label: 'Hemingway (The Old Man and the Sea)',
        text: `He was an old man who fished alone in a skiff in the Gulf Stream
               and he had gone eighty four days now without taking a fish. In the
               first forty days a boy had been with him. But after forty days
               without a fish the boy's parents had told him that the old man was
               now definitely and finally salao which is the worst form of unlucky
               and the boy had gone at their orders in another boat which caught
               three good fish the first week.`
    },
    {
        label: 'Faulkner (The Sound and the Fury)',
        text: `Through the fence between the curling flower spaces I could see them
               hitting. They were coming toward where the flag was and I went along
               the fence. Luster was hunting in the grass by the flower tree. They
               took the flag out and they were hitting and then they put the flag
               back and they went to the table and he hit and the other hit.`
    },
    {
        label: 'Melville (Moby Dick)',
        text: `Call me Ishmael. Some years ago never mind how long precisely having
               little money in my purse and nothing particular to interest me on shore
               I thought I would sail about a little and see the watery part of the
               world. It is a way I have of driving off the spleen and regulating the
               circulation. Whenever I find myself growing grim about the mouth
               whenever it is a damp drizzly November in my soul.`
    },
    {
        label: 'Carver (Cathedral)',
        text: `This blind man an old friend of my wife's he was on his way to spend
               the night. His wife had died. So he was visiting the dead wife's
               relatives in Connecticut. He called my wife from his in laws.
               Arrangements were made. He would come by train a five hour trip and
               my wife would meet him at the station. She hadn't seen him since she
               worked for him one summer in Seattle ten years ago.`
    }
];

const HEIGHT = 10;
const MAX_WIDTH = 80;

function renderWave(text) {
    const words = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    const maxLen = Math.max(...words.map(w => w.replace(/[^a-zA-Z]/g,'').length));

    // Normalize word lengths to grid height
    const heights = words.map(w => {
        const len = w.replace(/[^a-zA-Z]/g, '').length;
        return Math.max(1, Math.round((len / maxLen) * HEIGHT));
    });

    // Truncate to fit terminal width (each word = 1 column)
    const cols = Math.min(heights.length, MAX_WIDTH);
    const h    = heights.slice(0, cols);

    const grid = Array.from({ length: HEIGHT }, () => new Array(cols).fill(' '));
    for (let col = 0; col < cols; col++) {
        const top = HEIGHT - h[col];
        for (let row = top; row < HEIGHT; row++) {
            // Shade by height: taller = solid, shorter = lighter
            grid[row][col] = h[col] >= HEIGHT * 0.8 ? '█' :
                             h[col] >= HEIGHT * 0.5 ? '▓' :
                             h[col] >= HEIGHT * 0.3 ? '▒' : '░';
        }
    }

    return grid.map(row => row.join('')).join('\n');
}

for (const { label, text } of passages) {
    console.log(`\n${'─'.repeat(MAX_WIDTH)}`);
    console.log(label);
    console.log('─'.repeat(MAX_WIDTH));
    console.log(renderWave(text));
    console.log();
}

console.log('─'.repeat(MAX_WIDTH));
console.log('Each column = one word. Height = word length.');
console.log('Same language. Very different shapes.');
