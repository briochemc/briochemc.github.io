# Astro spike

A trial port of two pages (About me, Software) to [Astro](https://astro.build), to judge the
look and the authoring experience before deciding on a migration (see `../MIGRATION.md`).
The Franklin site is untouched and still builds from the repo root; nothing here is deployed.

```sh
cd astro
npm install
npm run dev      # http://localhost:4321
```

Needs Node 22 or later.

## What is in it

- `src/layouts/Base.astro`: the page shell. The sidebar and the background canvas are
  persisted across page changes, so their animations never restart.
- `src/scripts/edge.ts`: the fluid edge between the sidebar and the page.
- `src/scripts/flow.ts`: the background, particles in a double-gyre flow.
- `src/scripts/motion.ts`: one switch for all motion (system preference, then the button).
- `src/content.config.ts`: reads `../data/bibliography.yaml` as it is, with a schema.
- `src/widgets.ts`: which entry gets which live widget. `src/components/WidgetSlot.astro`
  and `src/scripts/widget-slot.ts` show it: a thumbnail beside the entry that unfolds the
  widget underneath and only then loads its module.
- `src/about.md`: the prose of `../index.md`, copied without the Franklin syntax.

The other menu entries open the live Franklin site.
