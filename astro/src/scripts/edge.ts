// The boundary between the sidebar and the page, drawn as a liquid surface.
//
// It is one curve x(y) down the sidebar's right edge, the sum of
//   - a slow swell: two long sine waves drifting in opposite directions, a few
//     pixels high, so the edge is never quite still and never repeats visibly;
//   - one bulge that reaches toward the content beside the current page's menu
//     entry. Hovering or focusing another entry pulls the bulge to it on a
//     spring, and it settles back when the pointer leaves.
// A second, fainter line follows the first a beat behind, which is what makes
// it read as fluid and not as a moving graphic.
//
// The sidebar is persisted across page changes (transition:persist), so this
// runs once and the curve is continuous through navigation.

import {onMotion} from "./motion";

const sidebar = document.querySelector<HTMLElement>(".sidebar")!;
const svg = document.querySelector<SVGSVGElement>("#edge")!;
const fill = svg.querySelector<SVGPathElement>(".edge-fill")!;
const line = svg.querySelector<SVGPathElement>(".edge-line")!;
const echo = svg.querySelector<SVGPathElement>(".edge-echo")!;

export const BASE = 12; // resting distance of the curve from the sidebar's straight edge, px
const SWELL = [
  {amp: 3.2, length: 230, speed: 0.21, phase: 0},
  {amp: 2.0, length: 131, speed: -0.13, phase: 1.3},
];
const BULGE = 15; // height of the bulge, px
const SPREAD = 34; // its half-width along the edge, px
const STEP = 10; // sampling interval down the edge, px

// A damped spring: `x` chases `target`.
class Spring {
  x = 0;
  v = 0;
  target = 0;
  constructor(readonly stiffness: number, readonly damping: number) {}
  step(dt: number) {
    this.v += (this.stiffness * (this.target - this.x) - this.damping * this.v) * dt;
    this.x += this.v * dt;
  }
  snap() {
    this.x = this.target;
    this.v = 0;
  }
  get resting() {
    return Math.abs(this.target - this.x) < 0.05 && Math.abs(this.v) < 0.05;
  }
}

// The leading curve is slightly underdamped so it overshoots a little when it
// arrives; the echo is softer and slower, and trails it.
const lead = {y: new Spring(130, 15), size: new Spring(160, 14)};
const trail = {y: new Spring(60, 12), size: new Spring(70, 12)};

let height = 0;
let time = 0;
let animate = true;
let placed = false;

const links = () => [...sidebar.querySelectorAll<HTMLAnchorElement>("nav a")];
const current = () => sidebar.querySelector<HTMLAnchorElement>('nav a[aria-current="page"]');

function centre(el: Element) {
  const box = el.getBoundingClientRect();
  return box.top + box.height / 2 - sidebar.getBoundingClientRect().top;
}

/** Sends the bulge to a menu entry, or flattens it when there is none. */
function aim(el: Element | null) {
  for (const s of [lead, trail]) {
    if (el) s.y.target = centre(el);
    s.size.target = el ? 1 : 0;
  }
  if (el && !placed) {
    // First placement: start in position, and let only the size grow in.
    lead.y.snap();
    trail.y.snap();
    placed = true;
  }
  if (!animate) settle();
  wake();
}

function settle() {
  for (const s of [lead, trail]) {
    s.y.snap();
    s.size.snap();
  }
  draw();
}

function curve(bulge: typeof lead, lag: number, scale: number) {
  const points: [number, number][] = [];
  for (let y = -STEP; y <= height + STEP; y += STEP) {
    let x = BASE;
    for (const w of SWELL) x += scale * w.amp * Math.sin(y / w.length + (time - lag) * w.speed + w.phase);
    const d = (y - bulge.y.x) / SPREAD;
    x += scale * BULGE * bulge.size.x * Math.exp(-d * d);
    points.push([x, y]);
  }
  // Quadratic segments through the midpoints: a smooth curve from few samples.
  let path = `M${points[0][0].toFixed(2)},${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    path += `Q${x.toFixed(2)},${y} ${((x + nx) / 2).toFixed(2)},${(y + ny) / 2}`;
  }
  return path;
}

let front = "";

/** What the flow in the sidebar (flow.ts) needs to know about the edge: where the bulge
 *  is, how far out it is (0 to 1), and the curve itself, in the edge SVG's coordinates. */
export const edge = {
  get y() {
    return lead.y.x;
  },
  get size() {
    return Math.max(0, Math.min(1, lead.size.x));
  },
  get curve() {
    return front;
  },
};

function draw() {
  front = curve(lead, 0, 1);
  line.setAttribute("d", front);
  fill.setAttribute("d", `${front}L-2,${height + STEP}L-2,${-STEP}Z`);
  echo.setAttribute("d", curve(trail, 2.5, 1.9));
}

let frame = 0;
let last = 0;

function tick(now: number) {
  frame = 0;
  const dt = Math.min((now - last) / 1000, 1 / 30);
  last = now;
  if (animate) time += dt;
  for (const s of [lead, trail]) {
    s.y.step(dt);
    s.size.step(dt);
  }
  draw();
  // With motion off there is no swell, so stop once the springs have settled.
  const moving = [lead, trail].some(s => !s.y.resting || !s.size.resting);
  if ((animate || moving) && !document.hidden) wake();
}

function wake() {
  if (frame) return;
  last = performance.now();
  frame = requestAnimationFrame(tick);
}

function measure() {
  height = sidebar.offsetHeight;
  aim(current());
  draw();
}

// The bulge follows the pointer or keyboard focus through the menu, and goes
// back to the current page when they leave.
const menu = sidebar.querySelector("nav")!;
const follow = (event: Event) => {
  const link = (event.target as Element).closest("a");
  if (link) aim(link);
};
menu.addEventListener("pointerover", follow);
menu.addEventListener("focusin", follow);
menu.addEventListener("pointerleave", () => aim(current()));
menu.addEventListener("focusout", () => aim(current()));

// The sidebar element survives navigation, so its current-page mark has to be
// moved by hand after each page change.
document.addEventListener("astro:page-load", () => {
  for (const a of links()) {
    if (a.pathname === location.pathname && a.origin === location.origin) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  aim(current());
  // On a narrow screen the menu is a scrolling strip: keep the current page in it.
  if (menu.scrollWidth > menu.clientWidth) current()?.scrollIntoView({inline: "center", block: "nearest"});
});

new ResizeObserver(measure).observe(sidebar);
document.addEventListener("visibilitychange", () => !document.hidden && wake());

onMotion(on => {
  animate = on;
  if (on) wake();
  else settle();
});
