// One switch for every animation on the site: the reader's system preference
// to start with, then the "Motion" button in the sidebar, remembered.

const KEY = "motion";
const listeners = new Set<(on: boolean) => void>();
const systemReduced = matchMedia("(prefers-reduced-motion: reduce)");

function read(): boolean {
  const saved = localStorage.getItem(KEY);
  return saved === null ? !systemReduced.matches : saved === "on";
}

let on = read();

export const motionOn = () => on;

/** Calls `fn` now and again whenever motion is switched. */
export function onMotion(fn: (on: boolean) => void) {
  listeners.add(fn);
  fn(on);
}

function render() {
  const button = document.getElementById("motion-toggle");
  if (!button) return;
  button.setAttribute("aria-pressed", String(on));
  button.textContent = on ? "Motion on" : "Motion off";
  document.documentElement.dataset.motion = on ? "on" : "off";
}

document.addEventListener("click", event => {
  if (!(event.target as Element).closest("#motion-toggle")) return;
  on = !on;
  localStorage.setItem(KEY, on ? "on" : "off");
  render();
  listeners.forEach(fn => fn(on));
});

render();
