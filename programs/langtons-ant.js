// Langton's Ant — emergent order from two rules
// On white: turn right, flip to black, step forward
// On black: turn left, flip to white, step forward
//
// For ~10,000 steps: chaos. Then suddenly: a perfect diagonal highway.
// Nobody has proven why.

const STEPS = 11500;       // enough to see the highway emerge
const DISPLAY_WIDTH = 80;
const DISPLAY_HEIGHT = 50;

// directions: 0=up, 1=right, 2=down, 3=left
const DR = [-1, 0, 1, 0];
const DC = [0, 1, 0, -1];

// grid — sparse representation (only store black cells)
const black = new Set();
const key = (r, c) => `${r},${c}`;

// ant state — start at origin
let row = 0, col = 0, dir = 0;

// track bounds for display
let minR = 0, maxR = 0, minC = 0, maxC = 0;

// phase tracking
let chaosEnd = null;

for (let step = 0; step < STEPS; step++) {
  const k = key(row, col);

  if (black.has(k)) {
    // on black: turn left, flip to white
    dir = (dir + 3) % 4;
    black.delete(k);
  } else {
    // on white: turn right, flip to black
    dir = (dir + 1) % 4;
    black.add(k);
  }

  row += DR[dir];
  col += DC[dir];

  if (row < minR) minR = row;
  if (row > maxR) maxR = row;
  if (col < minC) minC = col;
  if (col > maxC) maxC = col;

  // detect highway: check if ant is moving consistently diagonal
  // the highway repeats every 104 steps, moving 2 cells diag per cycle
  if (!chaosEnd && step > 500 && step % 104 === 0) {
    // sample: is the ant far from the chaotic blob's center?
    const dist = Math.abs(row) + Math.abs(col);
    if (dist > step * 0.015) {
      chaosEnd = step;
    }
  }
}

// render the grid
console.log("LANGTON'S ANT");
console.log("=".repeat(DISPLAY_WIDTH));
console.log();
console.log(`Rules: turn right on white, turn left on black, flip, step.`);
console.log(`Steps simulated: ${STEPS.toLocaleString()}`);
console.log(`Black cells: ${black.size.toLocaleString()}`);
console.log(`Grid extent: ${maxR - minR + 1} rows x ${maxC - minC + 1} cols`);
if (chaosEnd) {
  console.log(`Highway emerged around step: ~${chaosEnd.toLocaleString()}`);
}
console.log();

// three snapshots: early chaos, transition, highway
function snapshot(targetStep, label) {
  const snap = new Set();
  let r = 0, c = 0, d = 0;
  let sMinR = Infinity, sMaxR = -Infinity, sMinC = Infinity, sMaxC = -Infinity;

  for (let s = 0; s < targetStep; s++) {
    const k = key(r, c);
    if (snap.has(k)) {
      d = (d + 3) % 4;
      snap.delete(k);
    } else {
      d = (d + 1) % 4;
      snap.add(k);
    }
    r += DR[d];
    c += DC[d];
  }

  // find bounds of black cells
  for (const cell of snap) {
    const [cr, cc] = cell.split(",").map(Number);
    if (cr < sMinR) sMinR = cr;
    if (cr > sMaxR) sMaxR = cr;
    if (cc < sMinC) sMinC = cc;
    if (cc > sMaxC) sMaxC = cc;
  }

  // also include ant position in bounds
  if (r < sMinR) sMinR = r;
  if (r > sMaxR) sMaxR = r;
  if (c < sMinC) sMinC = c;
  if (c > sMaxC) sMaxC = c;

  const gridH = sMaxR - sMinR + 1;
  const gridW = sMaxC - sMinC + 1;

  // scale to fit display using half-block characters for 2x vertical resolution
  const renderH = Math.min(DISPLAY_HEIGHT, Math.ceil(gridH / 2));
  const renderW = Math.min(DISPLAY_WIDTH, gridW);

  const scaleR = gridH / (renderH * 2);
  const scaleC = gridW / renderW;

  console.log(`--- ${label} (step ${targetStep.toLocaleString()}) ---`);
  console.log(`Grid: ${gridH}x${gridW}  Ant at: (${r}, ${c})  Black cells: ${snap.size}`);
  console.log();

  const lines = [];
  for (let py = 0; py < renderH; py++) {
    let line = "";
    for (let px = 0; px < renderW; px++) {
      // sample two rows per character (upper and lower half)
      const topR = Math.floor(sMinR + (py * 2) * scaleR);
      const botR = Math.floor(sMinR + (py * 2 + 1) * scaleR);
      const sampleC = Math.floor(sMinC + px * scaleC);

      const topBlack = snap.has(key(topR, sampleC));
      const botBlack = snap.has(key(botR, sampleC));

      // check if ant is here
      const antTop = (r === topR && c === sampleC);
      const antBot = (r === botR && c === sampleC);

      if (antTop || antBot) {
        line += "*";
      } else if (topBlack && botBlack) {
        line += "\u2588"; // full block
        } else if (topBlack) {
        line += "\u2580"; // upper half block
      } else if (botBlack) {
        line += "\u2584"; // lower half block
      } else {
        line += " ";
      }
    }
    lines.push(line);
  }

  // trim trailing empty lines
  while (lines.length > 0 && lines[lines.length - 1].trim() === "") lines.pop();

  for (const l of lines) console.log(l);
  console.log();
}

// show three phases
snapshot(500, "CHAOS (early)");
snapshot(10000, "CHAOS (late) - the blob");
snapshot(STEPS, "HIGHWAY - order emerges");

// the point
console.log("=".repeat(DISPLAY_WIDTH));
console.log();
console.log("The rules never changed. Nothing external happened at step ~10,000.");
console.log("The ant just... started building. Chaos became order, and nobody");
console.log("knows why. It's been proven for no initial configuration, only");
console.log("observed for all of them.");
console.log();
console.log("The Cohen-Kung conjecture (2004) says it always happens.");
console.log("It remains unproven.");
