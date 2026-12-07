// The flow in the sidebar: a jet that crosses it from left to right exactly at the current
// page's menu entry, with a gyre turning on each side of it, one above and one below. It
// is the picture of a western boundary current leaving the coast between its two
// recirculation gyres, and the jet arrives at the edge where the edge bulges toward the
// page (edge.ts), so the two read as one thing.
//
// The velocity comes from a stream function, so the flow is exactly non-divergent and the
// tracer particles neither pile up nor thin out. With d = y − y₀ the distance below the
// jet and W the sidebar's width,
//
//     ψ(x, y) = A sin(πx/W) · d · exp(−|d|/D)
//     u =  ∂ψ/∂y = A sin(πx/W) · (1 − |d|/D) · exp(−|d|/D)
//     v = −∂ψ/∂x = −A (π/W) cos(πx/W) · d · exp(−|d|/D)
//
// At d = 0 this is a jet of speed A to the right. It turns away from the jet at the right
// wall, comes back leftward beyond |d| = D, and rejoins the jet at the left wall: one
// closed gyre on each side. D, the gyres' size, is set separately above and below from the
// room there is (and kept near the sidebar's width, so the gyres stay round), and the
// jet's speed is the same seen from either side.
//
// Each particle draws a short fading streak. The canvas is cleared and every streak
// redrawn on each frame (four strokes in all, one per shade), at 30 frames a second, and
// not at all while the tab is hidden, the sidebar is a top strip, or motion is off.

import {onMotion} from "./motion";
import {edge, BASE} from "./edge";

const sidebar = document.querySelector<HTMLElement>(".sidebar")!;
const canvas = document.querySelector<HTMLCanvasElement>("#flow")!;
const ctx = canvas.getContext("2d")!;

const SPEED = 36; // the jet's speed at mid-sidebar, px per second
const GYRE = {min: 36, max: 92, fill: 1 / 3.2}; // D: this share of the room, within limits
const REACH = 2.6; // particles start within this many D of the jet, most of them close to it
const TAIL = 56; // points kept per streak
const SHADES = 4;
const FRAME = 1 / 30;
const DENSITY = 1 / 1900; // particles per square pixel of sidebar

interface Particle {
  xs: number[];
  ys: number[];
  x: number;
  y: number;
  life: number; // seconds left before it stops and its streak retracts
}

let side = 0; // the sidebar's own width
let width = 0; // the flow's domain: the sidebar plus the resting edge
let height = 0;
let particles: Particle[] = [];

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const gyre = (room: number) => clamp(room * GYRE.fill, GYRE.min, GYRE.max);

function spawn(p: Particle) {
  const y0 = edge.y;
  const below = Math.random() < (height - y0) / height;
  const D = gyre(below ? height - y0 : y0);
  p.x = Math.random() * width;
  p.y = clamp(y0 + (below ? 1 : -1) * Math.random() ** 1.6 * REACH * D, 1, height - 1);
  p.life = 5 + Math.random() * 9;
  p.xs.length = p.ys.length = 0;
}

function resize() {
  side = sidebar.offsetWidth;
  height = sidebar.offsetHeight;
  width = side + BASE;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const count = Math.round(width * height * DENSITY);
  particles = Array.from({length: count}, () => {
    const p: Particle = {xs: [], ys: [], x: 0, y: 0, life: 0};
    spawn(p);
    return p;
  });
  if (!running) still();
  else start();
}

function advance(p: Particle, dt: number) {
  const y0 = edge.y;
  const d = p.y - y0;
  const D = gyre(d > 0 ? height - y0 : y0);
  const decay = Math.exp(-Math.abs(d) / D);
  const k = Math.PI / width;
  const A = SPEED * edge.size; // no current page (a 404), no flow
  p.x += A * Math.sin(k * p.x) * (1 - Math.abs(d) / D) * decay * dt;
  p.y -= A * k * Math.cos(k * p.x) * d * decay * dt;
}

function step(dt: number) {
  for (const p of particles) {
    if (p.life > 0) {
      p.life -= dt;
      advance(p, dt);
      p.xs.push(p.x);
      p.ys.push(p.y);
      if (p.xs.length > TAIL) {
        p.xs.shift();
        p.ys.shift();
      }
    } else {
      // Spent: the head stops and the tail catches up, then it starts afresh.
      p.xs.shift();
      p.ys.shift();
      if (p.xs.length < 2) spawn(p);
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.clientWidth, height);
  ctx.save();
  // Keep the streaks inside the fluid edge. Its curve is in the edge SVG's coordinates,
  // which start one pixel inside the sidebar's right side.
  if (edge.curve) {
    const shift = side - 1;
    ctx.translate(shift, 0);
    ctx.clip(new Path2D(`${edge.curve}L${-shift},${height + 20}L${-shift},-20Z`));
    ctx.translate(-shift, 0);
  }
  ctx.lineWidth = 1.1;
  ctx.lineCap = "round";
  ctx.strokeStyle = getComputedStyle(canvas).color; // set in CSS, so it follows the theme
  for (let shade = 0; shade < SHADES; shade++) {
    // shade 0 is the oldest quarter of each streak, the last is its head
    ctx.globalAlpha = (shade + 1) / SHADES;
    ctx.beginPath();
    for (const p of particles) {
      const n = p.xs.length;
      // A streak shorter than TAIL is missing its oldest part, not its head.
      const offset = TAIL - n;
      const from = Math.max(0, Math.ceil((shade * TAIL) / SHADES) - offset);
      const to = Math.min(n - 1, Math.ceil(((shade + 1) * TAIL) / SHADES) - offset);
      if (to <= from) continue;
      ctx.moveTo(p.xs[from], p.ys[from]);
      for (let i = from + 1; i <= to; i++) ctx.lineTo(p.xs[i], p.ys[i]);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** A single settled picture of the flow, for when motion is off. */
function still() {
  for (const p of particles) spawn(p);
  for (let i = 0; i < TAIL; i++) step(FRAME * 2);
  draw();
}

let running = false;
let frame = 0;
let last = 0;
let owed = 0;

function tick(now: number) {
  frame = 0;
  owed += Math.min((now - last) / 1000, 0.25);
  last = now;
  if (owed >= FRAME) {
    while (owed >= FRAME) {
      step(FRAME);
      owed -= FRAME;
    }
    draw();
  }
  schedule();
}

function schedule() {
  // clientWidth is 0 when the canvas is hidden (the narrow layout).
  if (frame || !running || document.hidden || !canvas.clientWidth) return;
  frame = requestAnimationFrame(tick);
}

function start() {
  last = performance.now();
  schedule();
}

new ResizeObserver(resize).observe(sidebar);
document.addEventListener("visibilitychange", start);
// With motion off, the still picture has to be redrawn when the page changes.
document.addEventListener("astro:page-load", () => running || requestAnimationFrame(() => requestAnimationFrame(still)));

onMotion(on => {
  running = on;
  if (on) start();
  else if (height) still();
});
