// One-off image pipeline: client renders (downloaded from the client's portfolio) -> AVIF/WebP in public/img.
// Usage: node scripts/optimize-images.mjs <folder with downloaded originals>
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const src = process.argv[2];
if (!src) { console.error("pass the folder with originals"); process.exit(1); }
const out = new URL("../public/img/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

/** [source file, output name, widths, aspect (w/h) or null to keep, position] */
const jobs = [
  ["p_5_20.jpg", "hero-riverpark", [2400, 1600, 1000], 16 / 10, "centre"],
  ["p_5_20.jpg", "hero-riverpark-m", [900, 600], 4 / 5, "centre"],
  ["p_glavnaya.jpg", "p-anfilada", [800, 400], 1, "centre"],
  ["p_6_3.jpg", "p-bilyi-lyst", [800, 400], 1, "centre"],
  ["p_8_5.jpg", "p-metr", [800, 400], 1, "centre"],
  ["p_viberimage2020-04-2312-19-30.jpg", "p-nebo", [540, 400], 1, "centre"],
  ["p_91.jpg", "p-forma", [800, 400], 1, "centre"],
  ["p_5_20.jpg", "p-riverpark", [800, 400], 1, "centre"],
  ["p_130.jpg", "p-rozhevyi-loft", [800, 400], 1, "centre"],
  ["p_viberimage2020-04-1011-21-26.jpg", "p-sashyna-kukhnia", [720, 400], 1, "centre"],
  ["p_img.jpg", "p-dom-marzen", [800, 400], 1, "centre"],
  ["p__70.jpg", "p-dum-v-praze", [800, 400], 1, "centre"],
  ["p__14.jpg", "p-stomatolohiia", [800, 400], 1, "centre"],
  ["p_10_24.jpg", "p-hrani", [800, 400], 1, "centre"],
  ["c_1_15.jpg", "case-1", [1000, 600], 4 / 5, "centre"],
  ["c_2_15.jpg", "case-2", [1600, 900], 16 / 9, "centre"],
  ["c_6_15.jpg", "case-3", [1000, 600], 4 / 5, "centre"],
  ["portrait.png", "author", [554, 360], null, "centre"],
];

for (const [file, name, widths, aspect, position] of jobs) {
  for (const w of widths) {
    const h = aspect ? Math.round(w / aspect) : undefined;
    const base = sharp(join(src, file)).resize({ width: w, height: h, fit: "cover", position, withoutEnlargement: false });
    await base.clone().avif({ quality: 52 }).toFile(join(out, `${name}-${w}.avif`));
    await base.clone().webp({ quality: 78 }).toFile(join(out, `${name}-${w}.webp`));
  }
  console.log("ok", name);
}
