// Izgara ve raf için 400 piksellik önizlemeler üretir: public/taslar/k/<marka>/<dosya>
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
const kok = path.resolve(import.meta.dirname, "../public/taslar");
const isler = fs.readdirSync(kok).filter((m) => m !== "k").flatMap((m) => fs.readdirSync(path.join(kok, m)).map((d) => [m, d]));
for (const m of new Set(isler.map((x) => x[0]))) fs.mkdirSync(path.join(kok, "k", m), { recursive: true });
await Promise.all(isler.map(async ([m, d]) => {
  const girdi = path.join(kok, m, d), hedef = path.join(kok, "k", m, d);
  const { width, height } = await sharp(girdi).metadata();
  if (Math.min(width, height) <= 400) return fs.promises.copyFile(girdi, hedef);
  await sharp(girdi).resize({ width: 400, height: 400, fit: "outside" }).webp({ quality: 72 }).toFile(hedef);
}));
console.log(isler.length, "önizleme");
