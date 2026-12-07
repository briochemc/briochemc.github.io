# Franklin → Astro: what was translated, and how to redo it

A record of how each part of the Franklin site was carried over to the Astro site in this
folder, so that the port can be repeated, checked or finished. Written against Astro 7.4,
on the `astro-spike` branch. The Franklin site is untouched and still builds from the repo
root.

## The idea

Nothing was moved. The Astro site reads the Franklin tree one level up:

| Astro reads | from | how |
|---|---|---|
| publications, software, talks, people | `../data/*.yaml` | content collections, `src/content.config.ts` |
| peer-reviewed papers | `../data/articles.yaml` | generated from `articles.bib` by Julia, see below |
| page prose | `../index.md`, `../teaching.md`, `../contact.md` | copied by `npm run import` |
| images | `../_assets/` | imported in the pages, resized by Astro |
| interactive CV | `../_libs/timeline/` | imported by `src/scripts/timeline.ts` |

So while both sites exist, an edit to the data shows up in both.

## To rebuild from scratch

```sh
# 1. only when data/articles.bib has changed (needs Julia and the repo's Project.toml)
julia --project=. articles_export.jl        # from the repo root; writes data/articles.yaml

# 2. only when the text of index.md, teaching.md or contact.md has changed
cd astro && npm run import                  # writes src/prose/*.md

# 3. always
npm install && npm run build                # writes dist/
```

Steps 1 and 2 write files that are committed, so a machine that only builds the site (CI)
needs Node and nothing else. Julia is a tool for preparing data, as it already is for
`timeline.jl` and `timeline_items.jl`.

## Page by page

| Franklin | Astro | Notes |
|---|---|---|
| `index.md` | `src/pages/index.astro` + `src/prose/about.md` | photo block rebuilt with `Hero.astro` |
| `resume.md` | `src/pages/resume.astro` + `src/scripts/timeline.ts` | text copied by hand (it was raw HTML) |
| `publications.md` | `src/pages/publications.astro` | three lists: articles, thesis, preprints |
| `talks.md` | `src/pages/talks.astro` | one list per year |
| `software.md` | `src/pages/software.astro` | two lists, in file order |
| `teaching.md` | `src/pages/teaching.astro` + `src/prose/teaching.md` | prose only |
| `contact.md` | `src/pages/contact.astro` + `src/prose/contact.md` | email line and picture rebuilt by hand |
| `404.md` | `src/pages/404.astro` | |
| `_layout/head.html`, `pgwrap.html`, `foot.html`, `style.html` | `src/layouts/Base.astro` | one file |
| `_css/franklin.css`, `jtd.css`, `liszt.css` | `src/styles/site.css` | rewritten, not converted |

## Function by function

| Franklin (Julia) | Astro | What changed |
|---|---|---|
| `bib.jl`: parsing `articles.bib`, the `NAMES` table, the PDF check | `../articles_export.jl` | not ported: the export script `include`s `bib.jl` and writes what it computed to YAML |
| `bib.jl`: `hfun_bibliography` | the filter and sort at the top of `publications.astro` and `software.astro` | articles newest first by year then month; software in file order |
| `bib.jl`: `format_bibtex_entry` | `src/components/Entry.astro` | |
| `talks.jl`: `hfun_talks`, `format_talk`, `fomat_seminar`, `format_duration` | `talks.astro`, `src/components/Talk.astro`, `longDate` in `src/lib/site.ts` | |
| `names.jl`: `hfun_person` | `src/components/Authors.astro` | full name from `names.yaml` if listed, my name in colour. The footnote icons and links were already switched off in the Julia |
| `latex2html.jl` | `src/lib/latex2html.ts` | the same list, in the same order, applied in one pass as Julia's `replace` does. **Keep the two in step.** |
| `yaml.jl` (icon and button helpers) | the `.pill` links in `Entry.astro` and `Talk.astro` | text labels, no icon font |
| the `myFunction(id)` abstract toggle in `foot.html` | `src/scripts/toggle.ts` + `src/components/Abstract.astro` | |
| `{{ispage x}}active{{end}}` in `pgwrap.html` | `aria-current` in `Base.astro`, kept up to date by `src/scripts/edge.ts` | the sidebar persists across pages, so the mark is moved in the browser |
| `isfile(...)` before showing a PDF/Keynote/PowerPoint button | `fileUrl()` in `src/lib/site.ts` | same check, made at build time against the repo root |

## Syntax

What `scripts/import-franklin.mjs` does to a Franklin page, and what to do by hand for the
rest:

| Franklin | Astro |
|---|---|
| `~~~ raw html ~~~` | dropped by the import (it lists what it dropped); rebuild in the `.astro` page |
| `<!-- @def title = "x" -->`, `@def title = "x"` | `<Base title="x">` in the page |
| `# Heading` at the top | `<h1>` in the page |
| `[text](publications)` | `[text](/publications/)` |
| `{{bibliography article}}` and the other hfuns | a loop over a collection in the page |
| `<img src="/assets/x.png">` | `import x from "../../../_assets/x.png"` and `<Hero src={x} />` |
| `<i class="fa-...">` icons | removed; the three profile icons in the sidebar come from the `simple-icons` package at build time |

## Left out, and why

- **`hfun_students`, `hfun_lectures`, `hfun_exercises`** (`teaching.jl`) and
  `data/students.yaml`, `data/teaching.yaml`: no page calls them. The Teaching page is prose.
- **`hfun_cite`, `hfun_nocite`, `hfun_references`, `hfun_bibentry`**, `data/literature.yaml`:
  no page calls them.
- **`conference:` talks** (`fomat_conference`): every talk in `talks.yaml` uses `seminar:`.
- **Math (KaTeX) and code highlighting**: no page uses either. When one does, add
  `remark-math` + `rehype-katex` to `astro.config.mjs` and put the `\newcommand`s from
  `config.md` in the KaTeX `macros` option; Astro highlights code blocks without setup.
- **RSS**: Franklin generates a feed, but no page defines an item for it.
- **Volume, issue and pages of a paper**: `bib.jl` never carried them, so neither does the
  export.

## Before this could replace the Franklin site

1. **Files.** `pdfs/` and `talks/` (PDFs, Keynote, PowerPoint: several hundred MB) are not
   copied. Links to them, to the CV and to `timeline.svg` go to the live site, through
   `FILES` in `src/lib/site.ts`. Move the folders into `astro/public/` and set `FILES` to `""`.
2. **Data and assets.** Move `data/`, `_assets/` and `_libs/timeline/` inside `astro/` and
   fix the `../` paths (they are all in `src/content.config.ts`, `src/lib/site.ts`,
   `src/scripts/timeline.ts`, `scripts/import-franklin.mjs` and the image imports of the pages).
3. **Prose.** Make `src/prose/*.md` the files that are edited, and delete the import script.
4. **Deploy.** Replace the Julia steps in `.github/workflows/Deploy.yml` with
   `npm ci && npm run build` in `astro/`, and publish `astro/dist`.
5. **URLs.** Page addresses are the same as today (`/publications/`, `/talks/`, ...), and so
   are the `#key` anchors on entries. `/assets/...` addresses would change.

## New in the Astro site (not a translation)

- The fluid edge of the sidebar (`src/scripts/edge.ts`) and the flow inside it
  (`src/scripts/flow.ts`), with one switch for all motion (`src/scripts/motion.ts`).
- Live widgets beside an entry (`src/widgets.ts`, `src/components/WidgetSlot.astro`,
  `src/scripts/widget-slot.ts`). Add a line to `src/widgets.ts`, keyed by the entry's key
  in the bibliography or by a talk's `key`, to give any paper, talk or package a widget.
- The schemas in `src/content.config.ts`: a mistyped field in the YAML stops the build and
  names the entry.
