// The page background: tracer particles carried round a double gyre, the
// textbook two-cell ocean circulation whose dividing line swings slowly from
// side to side. Each particle draws a short fading streak, so what shows is the
// flow itself, slow and very pale, behind everything.
//
// The canvas is cleared and every streak redrawn on each frame (four strokes
// in all, one per shade), at 30 frames a second, and not at all while the tab
// is hidden or motion is switched off.

import {onMotion} from "./motion";

const canvas = document.querySelector<HTMLCanvasElement>("#flow")!;
const ctx = canvas.getContext("2d")!;

const STRENGTH = 0.012; // peak speed, in gyre-domain units per second
const SWING = 0.22; // how far the dividing line moves, as a fraction of a gyre
const PERIOD = 46; // seconds for one swing there and back
const TAIL = 44; // points kept per streak
const SHADES = 4;
const FRAME = 1 / 30;
const DENSITY = 1 / 11000; // particles per square pixel

interface Particle {
  xs: number[];
  ys: number[];
  x: number;
  y: number;
  life: number; // seconds left before it stops and its streak retracts
}

let width = 0;
let height = 0;
let particles: Particle[] = [];
let time = 0;

function spawn(p: Particle) {
  p.x = Math.random() * 2;
  p.y = Math.random();
  p.life = 5 + Math.random() * 9;
  p.xs.length = p.ys.length = 0;
}

function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  width = innerWidth;
  height = innerHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const count = Math.round(width * height * DENSITY);
  particles = Array.from({length: count}, () => {
    const p: Particle = {xs: [], ys: [], x: 0, y: 0, life: 0};
    spawn(p);
    return p;
  });
  if (!running) still();
}

// Velocity of the double gyre on [0,2]×[0,1], from the stream function
// ψ = A sin(π f(x,t)) sin(π y), with f bending the x axis to move the divide.
function advance(p: Particle, dt: number) {
  const e = SWING * Math.sin((2 * Math.PI * time) / PERIOD);
  const f = e * p.x * p.x + (1 - 2 * e) * p.x;
  const dfdx = 2 * e * p.x + 1 - 2 * e;
  const u = -Math.PI * STRENGTH * Math.sin(Math.PI * f) * Math.cos(Math.PI * p.y);
  const v = Math.PI * STRENGTH * Math.cos(Math.PI * f) * Math.sin(Math.PI * p.y) * dfdx;
  p.x += u * dt;
  p.y += v * dt;
}

function step(dt: number) {
  time += dt;
  for (const p of particles) {
    if (p.life > 0) {
      p.life -= dt;
      advance(p, dt);
      p.xs.push((p.x / 2) * width);
      p.ys.push(p.y * height);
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
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1.1;
  ctx.lineCap = "round";
  const colour = getComputedStyle(canvas).color; // set in CSS, so it follows the theme
  ctx.strokeStyle = colour;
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
  ctx.globalAlpha = 1;
}

/** A single settled picture of the flow, for when motion is off. */
function still() {
  for (const p of particles) spawn(p);
  for (let i = 0; i < TAIL; i++) step(FRAME * 3);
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
  if (frame || !running || document.hidden) return;
  frame = requestAnimationFrame(tick);
}

function start() {
  last = performance.now();
  schedule();
}

addEventListener("resize", resize);
document.addEventListener("visibilitychange", start);
resize();

onMotion(on => {
  running = on;
  if (on) start();
  else still();
});
