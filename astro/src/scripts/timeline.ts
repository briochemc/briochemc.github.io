// Mounts the interactive CV on the resume page. The module and its two data files are the
// Franklin site's own (../_libs/timeline/), imported here so there is one copy of each;
// they are only downloaded when the page is opened.
async function mount() {
  const host = document.getElementById("cv");
  if (!host || host.childElementCount) return;
  const [{createTimeline}, jobs, items] = await Promise.all([
    // @ts-expect-error: a plain JS module with no type declarations
    import("../../../_libs/timeline/timeline.js"),
    import("../../../_libs/timeline/jobs.json"),
    import("../../../_libs/timeline/items.json"),
  ]);
  const {papers = [], talks = []} = items.default;
  host.replaceChildren(
    createTimeline({
      ...jobs.default,
      items: {
        papersFirst: papers.filter(p => p.first),
        papersOther: papers.filter(p => !p.first),
        talks,
      },
    }),
  );
}

document.addEventListener("astro:page-load", mount);
