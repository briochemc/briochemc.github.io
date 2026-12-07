// Copies the prose of the Franklin pages (../*.md) into src/prose/, as plain Markdown that
// Astro can render. Run it again whenever a Franklin page's text changes:
//
//     npm run import
//
// What it does to each page, in order:
//   1. drops the `~~~ ... ~~~` raw-HTML blocks (hero images, icon lines, scripts). Those
//      are rebuilt by hand in the matching src/pages/*.astro, and are listed in the output
//      of this script so that nothing is dropped silently;
//   2. drops HTML comments, which is where the Franklin pages keep old drafts and their
//      `@def title` lines, and any bare `@def` line;
//   3. drops the first `# Heading`: the .astro page writes its own <h1>;
//   4. turns Franklin's relative page links, `](publications)`, into `](/publications/)`.
//   5. drops a `\` line break left dangling at the end of a paragraph (in Franklin a raw
//      block followed it), which Markdown would print as a backslash.
// Everything else is already standard Markdown, including the other `\` line breaks.
//
// Pages made only of {{hfun}} calls or raw HTML (publications, software, talks, resume,
// 404) have no prose to copy and are not listed here.

import {readFileSync, writeFileSync, mkdirSync} from "node:fs";

const PAGES = {index: "about", teaching: "teaching", contact: "contact"};
const ROUTES = ["resume", "publications", "talks", "software", "teaching", "contact"];

const root = new URL("../../", import.meta.url);
const out = new URL("../src/prose/", import.meta.url);
mkdirSync(out, {recursive: true});

for (const [page, name] of Object.entries(PAGES)) {
  let text = readFileSync(new URL(`${page}.md`, root), "utf8");
  const dropped = [];
  text = text
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/~~~([\s\S]*?)~~~/g, (_, html) => (dropped.push(html.trim()), ""))
    .replace(/^@def .*$/gm, "")
    .replace(/^# .*$/m, "")
    .replace(new RegExp(`\\]\\((${ROUTES.join("|")})(/?)(#[^)]*)?\\)`, "g"), (_, route, __, hash = "") => `](/${route}/${hash})`)
    .replace(/\\\n(?=\s*\n|\s*$)/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  writeFileSync(
    new URL(`${name}.md`, out),
    `<!-- Generated from ../../${page}.md by scripts/import-franklin.mjs. Edit that file, not this one. -->\n\n${text}\n`,
  );
  console.log(`${page}.md -> src/prose/${name}.md`);
  for (const html of dropped) console.log(`  left out a raw-HTML block starting: ${html.split("\n")[0].slice(0, 70)}`);
}
