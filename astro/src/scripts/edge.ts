// The boundary between the sidebar and the page, drawn as a bracket that opens from the
// current page's menu entry: a dot just right of the entry's text, a line from it to the
// sidebar's edge, and there the line splits at right angles and runs up and down the edge
// to its ends.
//
// It is traced in that order each time the page changes (the previous one fades out
// under it), and simply shown in place for a reader whose system asks for reduced motion.
//
// The sidebar is persisted across page changes (transition:persist), so this runs once.

const sidebar = document.querySelector<HTMLElement>(".sidebar")!;
const svg = document.querySelector<SVGSVGElement>("#edge")!;
const fill = svg.querySelector<SVGPathElement>(".edge-fill")!;
const bracket = svg.querySelector<SVGGElement>(".bracket")!;
const dot = bracket.querySelector<SVGCircleElement>(".bracket-dot")!;
const stem = bracket.querySelector<SVGPathElement>(".bracket-stem")!;
const up = bracket.querySelector<SVGPathElement>(".bracket-up")!;
const down = bracket.querySelector<SVGPathElement>(".bracket-down")!;

const BASE = 12; // distance of the edge from the sidebar's own right side, px
const GAP = 12; // between the end of the entry's text and the dot, px
const OVER = 10; // how far the lines run past the top and bottom, px

// The tracing: when each part starts (ms) and how fast the lines are drawn (px per ms).
const DOT = {duration: 160};
const STEM = {delay: 110, speed: 0.55};
const ARMS = {speed: 1.5, least: 220};
const FADE = 260; // the previous bracket's fade-out, ms

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let shown: Element | null = null; // the entry the bracket is drawn at

const links = () => [...sidebar.querySelectorAll<HTMLAnchorElement>("nav a")];
const current = () => sidebar.querySelector<HTMLAnchorElement>('nav a[aria-current="page"]');

/** Puts the bracket at the current page's entry, and returns the lengths of its lines
 *  (nothing when there is no current page, on a 404, and so no bracket). */
function shape() {
  const height = sidebar.offsetHeight;
  fill.setAttribute("d", `M-2,${-OVER}H${BASE}V${height + OVER}H-2Z`);

  const link = current();
  shown = link;
  bracket.toggleAttribute("hidden", !link);
  if (!link) return;

  // In the SVG's coordinates, which start one pixel inside the sidebar's right side.
  const frame = svg.getBoundingClientRect();
  const box = link.getBoundingClientRect();
  const text = document.createRange();
  text.selectNodeContents(link);
  const y = box.top + box.height / 2 - frame.top;
  const x = text.getBoundingClientRect().right + GAP - frame.left;

  dot.setAttribute("cx", String(x));
  dot.setAttribute("cy", String(y));
  stem.setAttribute("d", `M${x},${y}H${BASE}`);
  up.setAttribute("d", `M${BASE},${y}V${-OVER}`);
  down.setAttribute("d", `M${BASE},${y}V${height + OVER}`);
  return {stem: BASE - x, up: y + OVER, down: height + OVER - y};
}

/** Traces the bracket at the current page's entry, over the fading previous one. */
function trace() {
  for (const a of bracket.getAnimations({subtree: true})) a.cancel();
  if (shown) {
    const ghost = bracket.cloneNode(true) as SVGGElement;
    bracket.before(ghost);
    ghost.animate({opacity: [1, 0]}, {duration: FADE, easing: "ease-out"}).finished.then(() => ghost.remove());
  }
  const lengths = shape();
  if (!lengths) return;

  dot.animate({opacity: [0, 1], transform: ["scale(0)", "scale(1)"]}, {duration: DOT.duration, easing: "ease-out"});
  const draw = (path: SVGPathElement, delay: number, duration: number, easing: string) =>
    path.animate({strokeDashoffset: [1, 0]}, {delay, duration, easing, fill: "backwards"});
  const along = Math.max(lengths.stem, 0) / STEM.speed;
  draw(stem, STEM.delay, along, "ease-in");
  // The two arms leave together at the same speed; the longer one arrives later.
  for (const [path, length] of [[up, lengths.up], [down, lengths.down]] as const)
    draw(path, STEM.delay + along, Math.max(length / ARMS.speed, ARMS.least), "cubic-bezier(0.2, 0.6, 0.3, 1)");
}

// The sidebar element survives navigation, so its current-page mark has to be
// moved by hand after each page change.
const menu = sidebar.querySelector("nav")!;
document.addEventListener("astro:page-load", () => {
  for (const a of links()) {
    if (a.pathname === location.pathname && a.origin === location.origin) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  // On a narrow screen the menu is a scrolling strip: keep the current page in it.
  if (menu.scrollWidth > menu.clientWidth) current()?.scrollIntoView({inline: "center", block: "nearest"});
  if (reduced.matches) shape();
  else trace();
});

// A change of size, or the text settling into its font, moves the bracket without a show.
new ResizeObserver(shape).observe(sidebar);
document.fonts.ready.then(shape);
