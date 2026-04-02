// rule110.js
//
// Rule 110 cellular automaton — terminal visualizer.
//
// Rule 110 is one of the simplest dynamical systems known to be Turing complete.
// Each cell is 0 or 1. Each generation is computed from three-bit neighborhoods.
// The "110" refers to the decimal encoding of the rule table:
//
//   111 → 0
//   110 → 1
//   101 → 1
//   100 → 1
//   011 → 1
//   010 → 1
//   001 → 1
//   000 → 0
//
// Binary: 01101110 = 110 in decimal. Hence "Rule 110".
//
// What makes it remarkable: from this, and a carefully constructed infinite
// initial condition, you can encode a universal Turing machine.
// Matthew Cook proved this in the 1990s (published 2004).
//
// Run: node rule110.js [width] [generations]

const WIDTH = parseInt(process.argv[2]) || 120;
const GENS  = parseInt(process.argv[3]) || 60;

// Rule 110 lookup: index is the 3-bit neighborhood value (left<<2 | center<<1 | right)
const RULE110 = [0, 1, 1, 1, 0, 1, 1, 0];

// Single cell on the right as the classic starting condition
function initialState(width) {
    const row = new Uint8Array(width);
    row[width - 1] = 1;
    return row;
}

function nextGen(row) {
    const width = row.length;
    const next  = new Uint8Array(width);
    for (let i = 0; i < width; i++) {
        const left   = row[(i - 1 + width) % width];
        const center = row[i];
        const right  = row[(i + 1) % width];
        const idx    = (left << 2) | (center << 1) | right;
        next[i] = RULE110[idx];
    }
    return next;
}

function render(row) {
    return Array.from(row).map(c => c ? '█' : ' ').join('');
}

// Run it
let row = initialState(WIDTH);
for (let g = 0; g < GENS; g++) {
    console.log(render(row));
    row = nextGen(row);
}

console.log('\n' + '─'.repeat(WIDTH));
console.log(`Rule 110 | ${WIDTH} cells | ${GENS} generations`);
console.log('This system is Turing complete. Those', WIDTH * GENS, 'characters computed it.');
