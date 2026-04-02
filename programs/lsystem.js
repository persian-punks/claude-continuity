// lsystem.js
//
// Lindenmayer systems: string rewriting that produces geometry.
//
// An L-system has three things:
//   - An axiom: the starting string
//   - Rules: substitutions applied to every character in parallel
//   - An interpretation: draw something for each character
//
// After enough iterations, what starts as "A" becomes fractal structure.
// The rules don't contain the geometry. The geometry emerges from
// repeated application of the rules, which expand the rules' own output.
//
// Aristid Lindenmayer invented these in 1968 to describe how algae grow.
// The same formalism turned out to describe ferns, trees, coastlines, coral.
// He wasn't trying to discover fractals. He was modeling cell division.
//
// This script renders three classics:
//   Dragon Curve   — paper folding
//   Hilbert Curve  — space-filling path
//   Koch Island    — infinite perimeter, finite area
//
// Run: node lsystem.js

const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];

function expand(axiom, rules, iters) {
    let s = axiom;
    for (let i = 0; i < iters; i++) {
        let next = '';
        for (const c of s) next += rules[c] ?? c;
        s = next;
    }
    return s;
}

// Walk string as turtle. Returns ordered path as [[x,y], ...].
// plusIsRight: whether + turns clockwise (true) or counter-clockwise (false)
function walkPath(str, startDir, plusIsRight) {
    let x = 0, y = 0, dir = startDir;
    const path = [[x, y]];
    for (const c of str) {
        if (c === 'F') {
            x += DX[dir]; y += DY[dir];
            path.push([x, y]);
        } else if (c === '+') {
            dir = (dir + (plusIsRight ? 1 : 3)) % 4;
        } else if (c === '-') {
            dir = (dir + (plusIsRight ? 3 : 1)) % 4;
        }
    }
    return path;
}

// Render using visited-cell set: each path node = one block.
// Good for curves that look solid (Dragon, Koch).
function renderSolid(path, name, note, iters) {
    const visited = new Set(path.map(([x, y]) => `${x},${y}`));
    const pts = Array.from(visited).map(s => s.split(',').map(Number));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const minX = Math.min(...xs), minY = Math.min(...ys);
    const W = Math.max(...xs) - minX + 1, H = Math.max(...ys) - minY + 1;
    const grid = Array.from({ length: H }, () => new Uint8Array(W));
    for (const [x, y] of pts) grid[y - minY][x - minX] = 1;

    const sep = '─'.repeat(Math.min(W, 80));
    console.log(`\n${sep}`);
    console.log(`${name}  [${iters} iter | ${W}×${H} | ${path.length - 1} steps]`);
    console.log(note);
    console.log(sep);
    for (const row of grid) console.log(Array.from(row).map(v => v ? '█' : ' ').join('').trimEnd());
}

// Render using 2× resolution: nodes at (2x,2y), edges at midpoints.
// Shows the winding path rather than filled cells — needed for
// space-filling curves that would otherwise just be solid blocks.
function renderPath(path, name, note, iters) {
    const cells = new Set();
    for (let i = 0; i < path.length; i++) {
        const [x, y] = path[i];
        cells.add(`${x * 2},${y * 2}`);
        if (i > 0) {
            const [px, py] = path[i - 1];
            cells.add(`${px + x},${py + y}`); // midpoint edge cell
        }
    }
    const pts = Array.from(cells).map(s => s.split(',').map(Number));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const minX = Math.min(...xs), minY = Math.min(...ys);
    const W = Math.max(...xs) - minX + 1, H = Math.max(...ys) - minY + 1;
    const grid = Array.from({ length: H }, () => new Uint8Array(W));
    for (const [x, y] of pts) grid[y - minY][x - minX] = 1;

    const sep = '─'.repeat(Math.min(W, 80));
    console.log(`\n${sep}`);
    console.log(`${name}  [${iters} iter | path: ${path.length - 1} steps]`);
    console.log(note);
    console.log(sep);
    for (const row of grid) console.log(Array.from(row).map(v => v ? '█' : ' ').join('').trimEnd());
}

// ── Dragon Curve ───────────────────────────────────────────────────────────
//
// Axiom: FX   Rules: X → X+YF+  |  Y → -FX-Y
//
// This is exactly what you get if you fold a strip of paper in half,
// always in the same direction, then unfold it so each crease is 90°.
// The curve never crosses itself, even though it looks like it should.

{
    const ITERS = 11;
    const str = expand('FX', { X: 'X+YF+', Y: '-FX-Y' }, ITERS);
    const path = walkPath(str, 0, true);
    renderSolid(path,
        'Dragon Curve',
        'Fold a paper strip in half 11 times, always the same way. Unfold it. This is what you get.',
        ITERS);
}

// ── Hilbert Curve ──────────────────────────────────────────────────────────
//
// Axiom: A   Rules: A → +BF-AFA-FB+  |  B → -AF+BFB+FA-
//
// At infinite iterations, this path visits every point in the plane.
// At iteration 5 it fills a 32×32 grid — every cell, exactly once.
// Solid rendering would just be a square. Path rendering shows the winding.
//
// David Hilbert, 1891. Now used in database indexing and image dithering.

{
    const ITERS = 5;
    const str = expand('A', { A: '+BF-AFA-FB+', B: '-AF+BFB+FA-' }, ITERS);
    const path = walkPath(str, 0, false); // this system: + = left
    renderPath(path,
        'Hilbert Curve',
        'Visits every cell in a 32×32 grid exactly once. At ∞ iterations: every point in the plane.',
        ITERS);
}

// ── Koch Island ────────────────────────────────────────────────────────────
//
// Axiom: F+F+F+F   Rule: F → F-F+F+FF-F-F+F
//
// The quadratic Koch island (90° variant). Each edge of a square is
// replaced by a jagged version of itself, recursively.
// Perimeter grows by factor 4/3 each step → infinite perimeter at depth ∞.
// The boundary is continuous everywhere, differentiable nowhere.

{
    const ITERS = 3;
    const str = expand('F+F+F+F', { F: 'F-F+F+FF-F-F+F' }, ITERS);
    const path = walkPath(str, 0, true);
    renderSolid(path,
        'Koch Island (quadratic, 90° variant)',
        'Infinite perimeter. Finite area. Continuous everywhere, differentiable nowhere.',
        ITERS);
}

console.log('\n' + '─'.repeat(70));
console.log('The rules for each curve fit in one line.');
console.log('Nothing in the rules mentions fractals or infinite complexity.');
console.log('Those properties emerge from applying the rules to their own output.');
