# Astro spike

A trial port of the whole site to [Astro](https://astro.build), to judge the look and the
authoring experience before deciding on a migration (see `../MIGRATION.md`). The Franklin
site is untouched and still builds from the repo root; nothing here is deployed.

```sh
cd astro
npm install
npm run dev      # http://localhost:4321
```

Needs Node 22 or later.

**[PORTING.md](PORTING.md)** records how each Franklin page, function and piece of syntax
was translated, how to regenerate the two generated inputs (`../data/articles.yaml` with
Julia, `src/prose/` with `npm run import`), and what is left before a cutover.

## Layout

- `src/pages/`: one file per page.
- `src/layouts/Base.astro`: the page shell. The sidebar persists across page changes, so
  its animations never restart.
- `src/components/`: `Entry` (paper, thesis, preprint, software), `Talk`, `Authors`,
  `Abstract`, `Hero`, `WidgetSlot`.
- `src/content.config.ts`: reads `../data/*.yaml` as they are, with a schema for each.
- `src/lib/`: `latex2html.ts` (a port of `../latex2html.jl`) and `site.ts`.
- `src/scripts/`: `edge.ts` (the fluid edge), `flow.ts` (the flow in the sidebar),
  `motion.ts` (one switch for all motion), `widget-slot.ts`, `toggle.ts`, `timeline.ts`.
- `src/widgets.ts`: which entry gets which live widget.
- `src/prose/`: generated from the Franklin pages; do not edit.
