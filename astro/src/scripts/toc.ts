// "On this page" (the .toc column in Base.astro): marks the section being read, which is
// the last one whose heading has passed the top third of the window.
function mark() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>(".toc a")];
  if (!links.length) return;
  const line = innerHeight / 3;
  let current = links[0];
  for (const link of links) {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (heading && heading.getBoundingClientRect().top <= line) current = link;
  }
  for (const link of links) link.setAttribute("aria-current", String(link === current));
}

let queued = false;
addEventListener(
  "scroll",
  () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      mark();
    });
  },
  {passive: true},
);
document.addEventListener("astro:page-load", mark);
