// The symbols the Franklin site took from Font Awesome's web font, here as the same
// drawings read from Font Awesome's packages when the site is built: no font to download.
import {faBook, faFile, faFilePdf, faFilePowerpoint, faLink} from "@fortawesome/free-solid-svg-icons";
import {faApple, faGithub, faGoogleScholar, faOrcid, faYoutube} from "@fortawesome/free-brands-svg-icons";

export const icons = {
  file: faFile,
  pdf: faFilePdf,
  powerpoint: faFilePowerpoint,
  link: faLink,
  book: faBook,
  apple: faApple,
  github: faGithub,
  youtube: faYoutube,
  scholar: faGoogleScholar,
  orcid: faOrcid,
};

export type IconName = keyof typeof icons;
