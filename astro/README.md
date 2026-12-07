# The website, in Astro

The site published at <https://briochemc.github.io>, built with
[Astro](https://astro.build). It was ported from a Franklin.jl site and still reads its
data, images and page text from the repo root, one level up (see `../README.md`). A push to `main` builds and publishes it
(`../.github/workflows/Deploy.yml`).

Links to PDFs, slides and `/assets/` files do not work in `npm run dev`: those files are
added beside the built pages by the deploy workflow (see `FILES` in `src/lib/site.ts`).

```sh
cd astro
npm install
npm run dev      # http://localhost:4321
```

Needs Node 22 or later.

**[PORTING.md](PORTING.md)** records how each Franklin page, function and piece of syntax
was translated, how to regenerate the two generated inputs (`../data/articles.yaml` with
Julia, `src/prose/` with `npm run import`), and what is left of the Franklin site.

## Layout

- `src/pages/`: one file per page.
- `src/layouts/Base.astro`: the page shell. The sidebar persists across page changes, so
  its animations never restart.
- `src/components/`: `Entry` (paper, thesis, preprint, software), `Talk`, `Authors`,
  `Abstract`, `Hero`, `WidgetSlot`.
- `src/content.config.ts`: reads `../data/*.yaml` as they are, with a schema for each.
- `src/lib/`: `latex2html.ts` (a port of `../latex2html.jl`) and `site.ts`.
- `src/scripts/`: `edge.ts` (the sidebar's edge, a bracket traced from the current page's entry),
  `widget-slot.ts`, `toggle.ts`, `timeline.ts`, `toc.ts` (the "On this page" column).
- `src/widgets.ts`: which entry gets which live widget.
- `src/prose/`: generated from the Franklin pages; do not edit.
