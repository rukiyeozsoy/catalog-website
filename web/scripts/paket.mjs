// out/ + php/ -> Plesk'e yüklenecek tek zip.
import fs from "node:fs";
import path from "node:path";
import { randomInt } from "node:crypto";
import { execFileSync } from "node:child_process";

const kok = path.resolve(import.meta.dirname, "..");
const site = path.join(kok, "dist/site");
const zip = path.join(kok, "dist/ozsoy-site.zip");
const kodDosyasi = path.join(kok, "dist/KURULUM-KODU.txt");
// Kod bir kez üretilir, sonraki paketlerde aynı kalır.
const eskiKod = fs.existsSync(kodDosyasi) ? fs.readFileSync(kodDosyasi, "utf8").trim() : "";
fs.rmSync(path.join(kok, "dist"), { recursive: true, force: true });
fs.cpSync(path.join(kok, "out"), site, { recursive: true });
// Next, Windows'ta "__next.a.b.__PAGE__.txt" dosyasını "__next.a/b/__PAGE__.txt" olarak yazıyor;
// tarayıcı noktalı adı istediği için düzleştirilir.
for (const e of fs.readdirSync(site, { recursive: true, withFileTypes: true })) {
  if (!e.isFile()) continue;
  const parca = path.relative(site, path.join(e.parentPath, e.name)).split(path.sep);
  const i = parca.findIndex((p) => p.startsWith("__next."));
  if (i >= 0 && i < parca.length - 1)
    fs.renameSync(path.join(site, ...parca), path.join(site, ...parca.slice(0, i), parca.slice(i).join(".")));
}
for (const e of fs.readdirSync(site, { recursive: true, withFileTypes: true }))
  if (e.isDirectory() && e.name.startsWith("__next.")) fs.rmSync(path.join(e.parentPath, e.name), { recursive: true });
fs.cpSync(path.join(kok, "php"), site, { recursive: true });

const koru = (veri) => "<?php http_response_code(404); exit; ?>\n" + JSON.stringify(veri);
const harf = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const kod = eskiKod || Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => harf[randomInt(harf.length)]).join("")).join("-");
const katalog = JSON.parse(fs.readFileSync(path.join(kok, "data/katalog.json"), "utf8"));
fs.mkdirSync(path.join(site, "private"), { recursive: true });
// Yazma izni verilecek klasörler pakette hazır gelsin.
for (const k of ["data", "yuklenen"]) {
  fs.mkdirSync(path.join(site, k), { recursive: true });
  fs.writeFileSync(path.join(site, k, "oku.txt"), "Yonetim paneli bu klasore yazar. Yazma izni gerekir.\n");
}
fs.writeFileSync(path.join(site, "private/baslangic.php"), koru(katalog));
fs.writeFileSync(path.join(site, "private/kurulum.php"), koru({ kod }));
fs.writeFileSync(kodDosyasi, kod + "\n");

const tar = process.platform === "win32" ? path.join(process.env.SystemRoot, "System32/tar.exe") : "zip";
if (process.platform === "win32") execFileSync(tar, ["-a", "-cf", zip, "-C", site, ...fs.readdirSync(site)]);
else execFileSync(tar, ["-qr", zip, "."], { cwd: site });
console.log(`\n${zip}  (${(fs.statSync(zip).size / 1048576).toFixed(1)} MB)\nPanel kurulum kodu: ${kod}\n`);
