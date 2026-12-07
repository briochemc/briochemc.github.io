// The Franklin site's data files stay the single source of truth: this reads
// ../data/bibliography.yaml as it is and type-checks every entry at build time.
import {defineCollection} from "astro:content";
import {file} from "astro/loaders";
import {z} from "astro/zod";
import {parse} from "yaml";

const bibliography = defineCollection({
  loader: file("../data/bibliography.yaml", {
    // The YAML is an object keyed by citation key. Collections come back in no
    // particular order, and the software list relies on file order, so keep it.
    parser: text =>
      Object.entries(parse(text) as Record<string, Record<string, unknown>>).map(
        ([id, entry], order) => ({id, order, ...entry}),
      ),
  }),
  schema: z.looseObject({
    order: z.number(),
    biblatextype: z.string(),
    title: z.string().transform(s => s.trim()),
    author: z.array(z.string()).default([]),
    year: z.coerce.string().optional(),
    journaltitle: z.string().optional(),
    publisher: z.string().optional(),
    abstract: z.string().optional(),
    doi: z.string().optional(),
    github: z.url().optional(),
    link: z.url().optional(),
  }),
});

export const collections = {bibliography};
