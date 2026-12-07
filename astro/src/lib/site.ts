// Things the pages share that are about this site and not about any one page.
import {existsSync} from "node:fs";
import {join, resolve} from "node:path";

/** The Franklin tree, one level above astro/. */
const ROOT = resolve(process.cwd(), "..");

// PDFs, Keynote and PowerPoint files (../pdfs/, ../talks/) and the images of ../_assets/
// are not part of the Astro build: the deploy workflow copies them next to the built pages,
// to /pdfs/, /talks/ and /assets/, where the Franklin site had them. So their links work
// on the published site but not in `npm run dev`. Set this to "https://briochemc.github.io"
// to follow them to the live site while developing.
const FILES = "";

/** The URL for a site file written as "/pdfs/x.pdf" in the data, or undefined if the file
 *  is not in the repo (Franklin made the same check before showing a button). */
export function fileUrl(path: string | undefined) {
  if (!path || !existsSync(join(ROOT, path))) return undefined;
  return FILES + path;
}

export const assetUrl = (path: string) => FILES + path;

export const ME = "Benoît Pasquier";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** 1 to 12 from "October", "oct" or "10"; 0 if there is none. */
export function monthNumber(month: string | undefined) {
  if (!month) return 0;
  if (/^\d+$/.test(month)) return Number(month);
  return MONTHS.indexOf(month.slice(0, 3).toLowerCase()) + 1;
}

/** "September 1, 2014", as Franklin's talks.jl wrote dates. */
export const longDate = (date: Date) =>
  date.toLocaleDateString("en-US", {year: "numeric", month: "long", day: "numeric", timeZone: "UTC"});
