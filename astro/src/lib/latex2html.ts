// A port of ../../../latex2html.jl: the LaTeX and plain-text chemistry that turns up in
// titles and abstracts, rewritten as HTML. Keep the two lists the same.
//
// Like Julia's `replace` with several pairs, this makes a single pass over the text, and
// where two patterns could match at the same place the one listed first wins. Text that a
// replacement produced is not looked at again.

const PAIRS: [string, string][] = [
  ["\\%", "%"],
  ["\\textasciitilde", "~"],
  ["--", "–"],
  ["\\,", "&thinsp;"],
  ["$m = 6$", "<i>m</i> = 6"],
  ["O($m$)", "O(<i>m</i>)"],
  ["O($m^2$)", "O(<i>m</i><sup>2</sup>)"],
  ["\\ ", "&thinsp;"],
  ["σtot-1", "<i>σ</i><sub>tot</sub><sup>−1</sup>"],
  ["σtot", "<i>σ</i><sub>tot</sub>"],
  ["τpre", "<i>τ</i><sub>pre</sub>"],
  ["τseq", "<i>τ</i><sub>seq</sub>"],
  ["\\&thinsp;", "&thinsp;"],
  ["\\&gt;", ">"],
  ["< \\br>", "<br>"],
  ["−1", "<sup>−1</sup>"],
  ["F<sup>−1</sup>", "F-1"],
  ["Ebio", "<i>E</i><sub>bio</sub>"],
  ["pCO2", "<i>p</i>CO<sub>2</sub>"],
  [" CO2", " CO<sub>2</sub>"], // not a bare "CO2", because of the PCO2 model
  ["PO4", "PO<sub>4</sub>"],
  ["Nsoft", "<i>N</i><sub>soft</sub>"],
  ["Ncarb", "<i>N</i><sub>carb</sub>"],
  ["εNd", "<i>ε</i><sub>Nd</sub>"],
  ["ɛNd", "<i>ε</i><sub>Nd</sub>"],
  ["δ56Fe", "<i>δ</i><sup>56</sup>Fe"],
  ["δ66Zn", "<i>δ</i><sup>66</sup>Zn"],
  ["δ60Ni", "<i>δ</i><sup>60</sup>Ni"],
  ["δ65Cu", "<i>δ</i><sup>65</sup>Cu"],
  ["δ114Cd", "<i>δ</i><sup>114</sup>Cd"],
  ["β", "<i>β</i>"],
];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PATTERN = new RegExp(PAIRS.map(([from]) => escape(from)).join("|"), "g");
const TABLE = new Map(PAIRS);

export const latex2html = (text: string) => text.replace(PATTERN, match => TABLE.get(match)!);

/** A title: BibTeX's protective {braces} removed, then the above. */
export const titleHtml = (title: string) => latex2html(title.replace(/[{}]/g, ""));
