// /sitemap.xml, at the address the Franklin site had it (public/robots.txt points here).
// It lists the pages of the menu, dated the day the site was built.
import type {APIRoute} from "astro";
import {nav} from "../nav";

export const GET: APIRoute = ({site}) => {
  const today = new Date().toISOString().slice(0, 10);
  const urls = nav.map(
    page => `<url>
    <loc>${new URL(page.href, site)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
</url>`,
  );
  const xml = `<?xml version="1.0" encoding="utf-8" standalone="yes" ?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
  return new Response(xml, {headers: {"Content-Type": "application/xml; charset=utf-8"}});
};
