// mandelbrot.js
//
// The Mandelbrot set rendered in ASCII.
//
// A complex number c is in the set if the sequence z → z² + c
// starting from z=0 never escapes to infinity. In practice: if |z|
// stays < 2 after MAX_ITER iterations, we call it "in the set."
//
// The boundary is where things get interesting. Infinitely complex.
// Zoom in anywhere on the edge and you find more structure, forever.
// It's a fractal with a Hausdorff dimension of 2 — the boundary is
// so complicated it's effectively 2-dimensional even though it's a curve.
//
// Benoit Mandelbrot didn't discover the set (Fatou and Julia did the
// underlying work in the 1910s-20s). He just had access to a computer
// and a plotter in 1980, and he looked. That's the whole story.
//
// Run: node mandelbrot.js [width] [height]
// Run: node mandelbrot.js 160 60      (for a wide terminal)
// Run: node mandelbrot.js 200 80 zoom (zoomed into the seahorse valley)

const W    = parseInt(process.argv[2]) || 140;
const H    = parseInt(process.argv[3]) || 50;
const ZOOM = process.argv[4] === 'zoom';

// Viewport: real and imaginary bounds
// Standard view shows the whole set
// Zoom: seahorse valley — one of the most iconic sub-regions
const [RE_MIN, RE_MAX, IM_MIN, IM_MAX] = ZOOM
    ? [-0.76, -0.70, 0.10, 0.14]    // seahorse valley
    : [-2.5,   1.0, -1.2,  1.2];    // full set

const MAX_ITER = 80;

// Escape-time shading characters, dark to light
// These are chosen for visual density gradation
const CHARS = ' ·:+*=%@#█';

function mandelbrot(cr, ci) {
    let zr = 0, zi = 0;
    for (let i = 0; i < MAX_ITER; i++) {
        const zr2 = zr * zr, zi2 = zi * zi;
        if (zr2 + zi2 > 4) return i;
        zi = 2 * zr * zi + ci;
        zr = zr2 - zi2 + cr;
    }
    return MAX_ITER; // in the set
}

const lines = [];
for (let row = 0; row < H; row++) {
    const ci = IM_MAX - (row / H) * (IM_MAX - IM_MIN);
    let line = '';
    for (let col = 0; col < W; col++) {
        const cr = RE_MIN + (col / W) * (RE_MAX - RE_MIN);
        const n  = mandelbrot(cr, ci);
        if (n === MAX_ITER) {
            line += '█'; // in the set
        } else {
            // Smooth shading by escape time
            const idx = Math.floor((n / MAX_ITER) * (CHARS.length - 1));
            line += CHARS[idx];
        }
    }
    lines.push(line);
}

console.log(lines.join('\n'));
console.log(`\n${'─'.repeat(Math.min(W, 80))}`);
if (ZOOM) {
    console.log(`Seahorse Valley | re: [${RE_MIN}, ${RE_MAX}] | im: [${IM_MIN}, ${IM_MAX}]`);
} else {
    console.log(`Mandelbrot Set | ${W}×${H} | ${MAX_ITER} iterations`);
}
console.log(`Zoom in anywhere on the boundary. There is always more.`);
