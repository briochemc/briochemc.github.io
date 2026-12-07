import {defineConfig} from "astro/config";

export default defineConfig({
  site: "https://briochemc.github.io",
  // The spike reads data and images from the Franklin tree one level up
  // (../data, ../_assets), so the dev server has to be allowed to serve them.
  vite: {server: {fs: {allow: [".."]}}},
});
