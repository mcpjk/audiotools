import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { fileURLToPath } from "url";

const here = fileURLToPath(new URL(".", import.meta.url));

// Each tool is its own real HTML entry point — no client-side router, so direct
// links, bookmarks and refreshes work with zero server rewrite rules.
// To add a tool: add one line here, one entry HTML, one mount script, one card
// on index.html. See README.md.
// The site style, /_site/paper.css (and its fonts), is served by the hub, not
// built here: every tool page links it by that absolute path, which is
// same-origin in production. Locally, dev and preview forward /_site to the
// live hub, or to SITE_ORIGIN (e.g. a local hub at http://localhost:8788).
const site = { "/_site": { target: process.env.SITE_ORIGIN || "https://macapeh.com", changeOrigin: true } };

export default defineConfig({
  base: "./",
  server: { proxy: site },
  preview: { proxy: site },
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(here, "index.html"),
        horn: resolve(here, "horn-calculator.html"),
        flh: resolve(here, "annular-flh.html"),
        directivity: resolve(here, "directivity-match.html"),
        aperture: resolve(here, "aperture-wavefield.html"),
        boxModes: resolve(here, "box-modes.html"),
        cavityModes: resolve(here, "cavity-modes.html"),
        crossoverScope: resolve(here, "crossover-scope.html"),
        lineSpl: resolve(here, "line-spl.html"),
      },
    },
  },
});
