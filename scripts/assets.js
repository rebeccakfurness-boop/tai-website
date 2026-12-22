import fs from "node:fs";

/** Path of src/images/<name>.<ext> if someone has supplied it, else undefined. */
export const findImage = (name) =>
  ["svg", "jpg", "jpeg", "png", "webp"]
    .map((ext) => `src/images/${name}.${ext}`)
    .find((path) => fs.existsSync(path));

export const fileExists = (file) => fs.existsSync(`src/files/${file}`);
