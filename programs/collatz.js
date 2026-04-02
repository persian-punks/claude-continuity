// collatz.js
//
// The Collatz conjecture (also called 3n+1, or the Syracuse problem):
//
//   Take any positive integer.
//   If even:  divide by 2.
//   If odd:   multiply by 3, add 1.
//   Repeat.
//
// Conjecture: you always eventually reach 1.
//
// This has been verified for all numbers up to 2^68 (about 295 quintillion).
// It has not been proven.
//
// Paul Erdős said: "Mathematics is not yet ready for such problems."
// Jeffrey Lagarias called it "an extraordinarily difficult problem,
// completely out of reach of present day mathematics."
//
// The rules fit in one line. The proof has eluded everyone for 85 years.
//
// This script shows two views:
//   1. Stopping times: how many steps to reach 1, for n = 1..N
//   2. A full trajectory for a chosen number — the actual path it takes
//
// Run: node collatz.js [max_n] [trajectory_for]
// e.g. node collatz.js 200 27

const MAX_N    = parseInt(process.argv[2]) || 200;
const TRAJ_NUM = parseInt(process.argv[3]) || 27;

function stoppingTime(n) {
    let steps = 0;
    while (n !== 1) {
        n = n % 2 === 0 ? n / 2 : 3 * n + 1;
        steps++;
    }
    return steps;
}

function trajectory(n) {
    const path = [n];
    while (n !== 1) {
        n = n % 2 === 0 ? n / 2 : 3 * n + 1;
        path.push(n);
    }
    return path;
}

// ── View 1: stopping times as a horizontal bar chart ────────────────────────

console.log(`Collatz stopping times for n = 1 to ${MAX_N}`);
console.log(`(how many steps before reaching 1)\n`);

const times = [];
for (let n = 1; n <= MAX_N; n++) times.push(stoppingTime(n));
const maxTime = Math.max(...times);
const BAR_WIDTH = 60;

// Print every number's bar
for (let n = 1; n <= MAX_N; n++) {
    const t   = times[n - 1];
    const bar = Math.round((t / maxTime) * BAR_WIDTH);
    const label = String(n).padStart(4);
    const steps = String(t).padStart(3);
    // Highlight record-setters
    const isRecord = t === Math.max(...times.slice(0, n));
    const char = isRecord ? '█' : '▒';
    console.log(`${label} │${char.repeat(bar).padEnd(BAR_WIDTH)} ${steps}`);
}

console.log(`\n     └${'─'.repeat(BAR_WIDTH)} steps`);
console.log(`     0${' '.repeat(BAR_WIDTH - 2)}${maxTime}`);
console.log(`\nHighlighted (█): new record for longest path at that point`);

// ── View 2: full trajectory ──────────────────────────────────────────────────

const path = trajectory(TRAJ_NUM);
const peak = Math.max(...path);

console.log(`\n${'─'.repeat(70)}`);
console.log(`Full trajectory of ${TRAJ_NUM}`);
console.log(`Steps: ${path.length - 1} | Peak value: ${peak.toLocaleString()} | Started at: ${TRAJ_NUM}`);
console.log(`${'─'.repeat(70)}\n`);

// Render as a sparkline
const SPARK_HEIGHT = 20;
const SPARK_WIDTH  = Math.min(path.length, 120);
const step_w = path.length / SPARK_WIDTH;

const sparkGrid = Array.from({ length: SPARK_HEIGHT }, () => new Array(SPARK_WIDTH).fill(' '));

for (let col = 0; col < SPARK_WIDTH; col++) {
    const idx = Math.floor(col * step_w);
    const val = path[idx];
    const h   = Math.max(1, Math.round((val / peak) * SPARK_HEIGHT));
    for (let row = SPARK_HEIGHT - h; row < SPARK_HEIGHT; row++) {
        sparkGrid[row][col] = val === TRAJ_NUM   ? '▓' :
                              val === 1          ? '·' :
                              val === peak       ? '█' :
                              val % 2 === 0      ? '░' : '▒';
    }
}

// Y-axis labels
sparkGrid.forEach((row, i) => {
    const val = Math.round(peak - (i / SPARK_HEIGHT) * peak);
    const label = val.toLocaleString().padStart(10);
    console.log(`${label} │ ${row.join('')}`);
});
console.log(`           └${'─'.repeat(SPARK_WIDTH + 1)}`);
console.log(`            step 0${' '.repeat(SPARK_WIDTH - 15)}step ${path.length - 1}`);
console.log(`\n▓ = start  █ = peak  ░ = even step  ▒ = odd step  · = end (1)`);
console.log(`\nThe sequence for ${TRAJ_NUM} shoots up to ${peak.toLocaleString()} before eventually collapsing to 1.`);
console.log(`Nobody knows why it always comes back down.`);
