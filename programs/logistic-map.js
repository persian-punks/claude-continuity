// logistic-map.js — bifurcation diagram of the logistic map
//
// Model: x(n+1) = r · x(n) · (1 − x(n))
//
// x(n) is a population fraction in [0, 1]. r is the growth rate.
// Simple. One line of arithmetic. But as r increases:
//
//   r < 3.0      stable fixed point — the population finds equilibrium
//   r ≈ 3.000    period 1 → 2   (single curve splits in two)
//   r ≈ 3.449    period 2 → 4
//   r ≈ 3.544    period 4 → 8
//   r ≈ 3.565    period 8 → 16
//   r ≈ 3.570    chaos begins (r∞)
//   r > 3.570    chaos — with periodic windows embedded inside
//
// The ratio of consecutive bifurcation intervals converges to
// Feigenbaum's delta: δ ≈ 4.6692...
//
// What makes this remarkable: δ is UNIVERSAL. It appears in every physical
// and mathematical system that enters chaos through period doubling — fluid
// dynamics, electronic circuits, heartbeat irregularities, chemical reactions.
// The logistic map and the Navier-Stokes equations share this constant.
// One number. Everywhere chaos begins the same way.

'use strict';

const COLS = 116;
const ROWS = 42;
const R_MIN = 2.5;
const R_MAX = 4.0;
const WARMUP = 1000;   // iterations to let transients die
const SAMPLES = 300;   // iterations to sample the attractor

function rToCol(r) {
  return Math.round((r - R_MIN) / (R_MAX - R_MIN) * (COLS - 1));
}

// Build the grid
const grid = Array.from({ length: ROWS }, () => new Array(COLS).fill(' '));

for (let col = 0; col < COLS; col++) {
  const r = R_MIN + (col / (COLS - 1)) * (R_MAX - R_MIN);
  let x = 0.5;
  for (let i = 0; i < WARMUP; i++) x = r * x * (1 - x);
  for (let i = 0; i < SAMPLES; i++) {
    x = r * x * (1 - x);
    const row = ROWS - 1 - Math.min(ROWS - 1, Math.floor(x * ROWS));
    if (row >= 0) grid[row][col] = '·';
  }
}

// Render
console.log('Bifurcation Diagram: x(n+1) = r · x(n) · (1 − x(n))');
console.log('');
console.log('1.0  ┌' + '─'.repeat(COLS) + '┐');
for (let row = 0; row < ROWS; row++) {
  let label;
  if (row === Math.round(ROWS / 2)) label = '0.5  ';
  else                               label = '     ';
  console.log(label + '│' + grid[row].join('') + '│');
}
console.log('0.0  └' + '─'.repeat(COLS) + '┘');

// R-axis tick labels
const axisArr = Array(COLS).fill(' ');
for (const [r, lbl] of [[2.5, '2.5'], [3.0, '3.0'], [3.5, '3.5'], [4.0, '4.0']]) {
  const col = rToCol(r);
  const start = Math.max(0, col - Math.floor(lbl.length / 2));
  for (let i = 0; i < lbl.length && start + i < COLS; i++) {
    axisArr[start + i] = lbl[i];
  }
}
console.log('      ' + axisArr.join(''));
console.log('      ' + ' '.repeat(Math.floor(COLS / 2) - 1) + 'r');

console.log('');
console.log('Notable features in the diagram:');
console.log('  r ≈ 3.000  The single curve splits — the first doubling');
console.log('  r ≈ 3.449  Splits again: four-cycle');
console.log('  r ≈ 3.544  Eight-cycle');
console.log('  r ≈ 3.570  Chaos begins. Period becomes infinite.');
console.log('  r ≈ 3.828  Period-3 window visible inside the chaos');
console.log('             (Sharkovskii: period-3 implies all periods exist)');
console.log('');
console.log('Feigenbaum\'s delta:');
console.log('  δ = lim (r_{n+1} − r_n) / (r_{n+2} − r_{n+1}) ≈ 4.6692016...');
console.log('');
console.log('  Universal: appears in fluid turbulence, electronic oscillators,');
console.log('  cardiac dynamics, and every other system with period-doubling chaos.');
console.log('  The logistic map and the physical world share this constant.');
console.log('  Nobody designed that. It\'s just true.');
