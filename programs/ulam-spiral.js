// ulam-spiral.js
//
// The Ulam spiral: start at 1 in the center, wind outward, mark the primes.
// The result looks like it "should" be random — but it isn't.
// Primes cluster along diagonals in ways that are partially explained by
// quadratic forms (some diagonals are of the form n² + n + 41, which produces
// primes for a suspiciously long run) but mostly just... not fully understood.
//
// Stanislaw Ulam doodled this during a boring meeting in 1963.
// Martin Gardner wrote about it. It's still producing papers.
//
// Run: node ulam-spiral.js [size]
// size is the half-width; total grid is (2*size+1) × (2*size+1)

const SIZE = parseInt(process.argv[2]) || 30;
const DIM  = 2 * SIZE + 1;

// Sieve of Eratosthenes up to n
function sieve(n) {
    const composite = new Uint8Array(n + 1);
    composite[0] = composite[1] = 1;
    for (let i = 2; i * i <= n; i++) {
        if (!composite[i]) {
            for (let j = i * i; j <= n; j += i) composite[j] = 1;
        }
    }
    return n => !composite[n];
}

const isPrime = sieve(DIM * DIM + 10);

// Build the spiral grid
// Walk: right, up, left, left, down, down, right, right, right, ...
// (each direction taken n steps, then n+1, alternating)
const grid = Array.from({ length: DIM }, () => new Array(DIM).fill(0));

let x = SIZE, y = SIZE;
let n = 1;
grid[y][x] = n++;

let step = 1;
while (n <= DIM * DIM) {
    // right `step`, up `step`, left `step+1`, down `step+1`... actually:
    // The standard walk: right 1, up 1, left 2, down 2, right 3, up 3, left 4, down 4...
    // Directions: [right, up, left, down], steps increase every 2 turns
    const dirs = [[1,0],[0,-1],[-1,0],[0,1]];
    for (let d = 0; d < 4 && n <= DIM * DIM; d++) {
        const steps = step + (d >= 2 ? 1 : 0);
        for (let s = 0; s < steps && n <= DIM * DIM; s++) {
            x += dirs[d][0];
            y += dirs[d][1];
            if (x >= 0 && x < DIM && y >= 0 && y < DIM) grid[y][x] = n;
            n++;
        }
    }
    step += 2;
}

// Render: primes as █, composites as space, 1 as ·
const PRIME_CHAR = '█';
const ONE_CHAR   = '·';
const COMP_CHAR  = ' ';

for (let row = 0; row < DIM; row++) {
    const line = grid[row].map(v => {
        if (v === 0) return ' ';
        if (v === 1) return ONE_CHAR;
        return isPrime(v) ? PRIME_CHAR : COMP_CHAR;
    }).join('');
    console.log(line);
}

// Count primes in grid
let primeCount = 0;
for (let row = 0; row < DIM; row++)
    for (let col = 0; col < DIM; col++)
        if (grid[row][col] > 1 && isPrime(grid[row][col])) primeCount++;

console.log(`\nUlam spiral | ${DIM}×${DIM} grid | numbers 1–${DIM*DIM}`);
console.log(`Primes shown: ${primeCount} (${(primeCount/(DIM*DIM)*100).toFixed(1)}% of grid)`);
console.log(`The diagonals are real. Nobody fully knows why.`);
