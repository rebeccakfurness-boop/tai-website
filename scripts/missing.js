// Lists every image and PDF the site expects that has not been supplied yet.
import fs from "node:fs";
import { findImage, fileExists } from "./assets.js";

const read = (f) => JSON.parse(fs.readFileSync(`src/_data/${f}.json`, "utf8"));
const images = Object.entries(read("photos")).filter(([name]) => !findImage(name));
const files = read("forms").flatMap((g) => g.items).filter((f) => !fileExists(f.file));

console.log(`\nImages still to supply (${images.length}) - save in src/images/ as .jpg, .png, .webp or .svg`);
for (const [name, { placeholder }] of images) console.log(`  ${name.padEnd(32)} ${placeholder}`);
console.log(`\nPDFs still to supply (${files.length}) - save in src/files/`);
for (const f of files) console.log(`  ${f.file.padEnd(48)} ${f.title}`);
console.log("");
