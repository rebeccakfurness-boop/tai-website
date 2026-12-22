import fs from "node:fs";
import Image from "@11ty/eleventy-img";
import { findImage, fileExists } from "./scripts/assets.js";

const esc = (s = "") =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const photos = () => JSON.parse(fs.readFileSync("src/_data/photos.json", "utf8"));

/* {% photo "liability", { sizes: "...", eager: true, decorative: true } %}
   Uses src/images/<name>.(jpg|png|webp|svg) if it exists, otherwise a labelled placeholder. */
async function photo(name, { sizes = "100vw", eager = false, decorative = false } = {}) {
  const info = photos()[name];
  if (!info) throw new Error(`Unknown photo "${name}": add it to src/_data/photos.json`);
  const alt = decorative ? "" : info.alt;
  const src = findImage(name);

  if (!src) {
    const a11y = alt ? `role="img" aria-label="${esc(alt)}"` : `aria-hidden="true"`;
    return `<div class="placeholder" ${a11y}><span aria-hidden="true">${esc(info.placeholder)}</span></div>`;
  }

  const isLogo = info.type === "logo";
  const metadata = await Image(src, {
    widths: isLogo ? [600] : [400, 800, 1200, 1920],
    formats: isLogo ? ["svg", "webp", "png"] : ["avif", "webp", "jpeg"],
    svgShortCircuit: true,
    outputDir: "_site/images/",
    urlPath: "/images/",
  });
  const attrs = { alt, sizes, decoding: "async", loading: eager ? "eager" : "lazy" };
  if (eager) attrs.fetchpriority = "high";
  return Image.generateHTML(metadata, attrs);
}

export default function (config) {
  config.addAsyncShortcode("photo", photo);
  config.addFilter("fileExists", fileExists);
  config.addGlobalData("buildYear", () => new Date().getFullYear());
  config.addGlobalData("layout", "page.njk");
  config.amendLibrary("md", (md) => md.set({ typographer: true }));

  config.addPassthroughCopy("src/assets");
  config.addPassthroughCopy("src/files/*.pdf");
  config.addPassthroughCopy({
    "node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2":
      "assets/source-sans-3.woff2",
  });
  config.addWatchTarget("src/images/");

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
