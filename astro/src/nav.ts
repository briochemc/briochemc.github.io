const LIVE = "https://briochemc.github.io";

// Only the first two pages are ported in this spike; the rest point at the live
// Franklin site so the menu can still be judged at its real length.
export const nav = [
  {label: "About me", href: "/"},
  {label: "Interactive CV", href: LIVE + "/resume/"},
  {label: "Publications", href: LIVE + "/publications/"},
  {label: "Talks/Posters", href: LIVE + "/talks/"},
  {label: "Software", href: "/software/"},
  {label: "Teaching", href: LIVE + "/teaching/"},
  {label: "Contact", href: LIVE + "/contact/"},
];

export const profiles = [
  {label: "Google Scholar", icon: "siGooglescholar", href: "https://scholar.google.com/citations?user=yQb2Pm4AAAAJ"},
  {label: "ORCID", icon: "siOrcid", href: "https://orcid.org/0000-0002-3838-5976"},
  {label: "GitHub", icon: "siGithub", href: "https://github.com/briochemc"},
] as const;

export const cv = LIVE + "/pdfs/CV_benoit_pasquier.pdf";
