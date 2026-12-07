// The Franklin site's data files stay the single source of truth: every collection here
// reads a file in ../data as it is and type-checks each entry at build time, so a typo in
// the YAML fails the build with the entry's key and the field at fault.
import {defineCollection} from "astro:content";
import {file} from "astro/loaders";
import {z} from "astro/zod";
import {parse} from "yaml";

type Raw = Record<string, unknown>;

// For YAML written as an object keyed by citation key. Collections come back in no
// particular order and the software list relies on file order, so record it.
const keyed = (pick: (doc: any) => Record<string, Raw> = doc => doc) => (text: string) =>
  Object.entries(pick(parse(text))).map(([id, entry], order) => ({...entry, id, order}));

const text = z.coerce.string();

const bibEntry = z.looseObject({
  order: z.number(),
  biblatextype: z.string(),
  title: z.string().transform(s => s.trim()),
  author: z.array(z.string()).default([]),
  year: text.optional(),
  month: text.optional(),
  journaltitle: z.string().optional(),
  school: z.string().optional(),
  publisher: z.string().optional(),
  abstract: z.string().optional(),
  doi: z.string().optional(),
  eprint: text.optional(),
  eprinttype: z.string().optional(),
  pdf: z.string().optional(),
  supp: z.string().optional(),
  github: z.url().optional(),
  link: z.url().optional(),
});

// Thesis, preprints and software, written by hand.
const bibliography = defineCollection({
  loader: file("../data/bibliography.yaml", {parser: keyed()}),
  schema: bibEntry,
});

// Peer-reviewed papers. Generated from data/articles.bib by ../articles_export.jl.
const articles = defineCollection({
  loader: file("../data/articles.yaml", {parser: keyed()}),
  schema: bibEntry,
});

const talks = defineCollection({
  // A YAML list; each talk's `key` becomes its id.
  loader: file("../data/talks.yaml", {
    parser: text => (parse(text) as Raw[]).map(talk => ({...talk, id: talk.key as string})),
  }),
  schema: z.looseObject({
    key: z.string(),
    title: z.string().transform(s => s.trim()),
    date: z.coerce.date(),
    author: z.array(z.string()).default([]),
    seminar: z
      .object({
        name: z.string(),
        url: z.url().optional(),
        institute: z.string().optional(),
        university: z.string().optional(),
        place: z.string().optional(),
      })
      .optional(),
    abstract: z.string().optional(),
    note: z.string().optional(),
    with: z.array(z.string()).optional(),
    doi: z.string().optional(),
    pdf: z.string().optional(),
    keynote: z.string().optional(),
    pptx: z.string().optional(),
    slides: z.url().optional(),
    repo: z.url().optional(),
    video: z.url().optional(),
    notebook: z.url().optional(),
    link: z.url().optional(),
  }),
});

// The registry of people in data/names.yaml, keyed by the name used in author lists.
const people = defineCollection({
  loader: file("../data/names.yaml", {parser: keyed(doc => doc.people)}),
  schema: z.looseObject({
    name: z.object({full: z.string(), short: z.string().optional(), bib: z.string().optional()}),
    orcid: text.optional(),
    url: z.string().optional(),
  }),
});

export const collections = {bibliography, articles, talks, people};
