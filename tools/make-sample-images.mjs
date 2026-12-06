// Makes the optimized, responsive photos for the trade samples under site/samples/.
// Source photos live in samples-originals/ (outside site/, never published); they are
// free Unsplash photos, credited in samples-originals/CREDITS.md.
//
//   node tools/make-sample-images.mjs            (all jobs)
//   node tools/make-sample-images.mjs bakery     (one sample)
//
// Each job crops a box of the given ratio out of the photo, centred on a focal point
// (fx, fy as fractions of the photo) and zoomed in by `zoom` (1 = largest box that fits),
// then writes <name>-<width>.webp and .jpg into site/samples/<sample>/images/.
// No dependencies: headless Chrome decodes, crops, resizes and encodes (same pipeline
// as the Maple & Main sample's make-images.mjs).

import { writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { openChrome, serve, sleep } from "./chrome.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const HERO = [640, 1024, 1600];
const CARD = [480, 800];
const W = 16 / 9, L = 4 / 3, S = 1, P = 4 / 5;

// [sample folder, output name, source file (trade--unsplashId), ratio, fx, fy, zoom, widths]
export const JOBS = [
  ["cleaning", "hero", "cleaning--2NcTLdFHpH8", 4 / 5, 0.4, 0.5, 1, [480, 800, 1100]],
  ["cleaning", "kitchen", "cleaning--nTqR3B3dp-Q", L, 0.5, 0.5, 1, CARD],
  ["cleaning", "supplies", "cleaning--uooMllXe6gE", L, 0.45, 0.6, 1, CARD],
  ["cleaning", "living", "cleaning--OtXADkUh3-I", L, 0.5, 0.6, 1, CARD],

  ["handyman", "hero", "handyman--7PiboaUAB_0", L, 0.5, 0.4, 1, HERO],
  ["handyman", "paint", "handyman--eQ-8iUrb07g", L, 0.45, 0.5, 1, CARD],
  ["handyman", "drywall", "handyman--Re1O5byZ8bY", L, 0.5, 0.5, 1, CARD],
  ["handyman", "measure", "handyman--cfNchb3VAI8", L, 0.5, 0.5, 1, CARD],
  ["handyman", "tools", "handyman--iwz5tmhjl7o", L, 0.5, 0.5, 1, CARD],

  ["pressure-washing", "hero", "pressure--qnL71s0uNj0", W, 0.5, 0.55, 1, HERO],
  ["pressure-washing", "spray", "pressure--e2k842P9a2I", L, 0.5, 0.7, 1.4, CARD],
  ["pressure-washing", "deck", "pressure--OUSyfuYfN84", L, 0.5, 0.6, 1, CARD],
  ["pressure-washing", "siding", "pressure--kThzShQQ8Eo", L, 0.45, 0.6, 1, CARD],

  ["tree-care", "hero", "tree--gD3RgatPHsE", L, 0.5, 0.45, 1, HERO],
  ["tree-care", "removal", "tree--Eb0UiRgSk0k", L, 0.6, 0.45, 1, CARD],
  ["tree-care", "stump", "tree--fhLeC-CUOUg", L, 0.6, 0.55, 1, CARD],
  ["tree-care", "bucket", "tree--VwBPA6tR81c", L, 0.55, 0.45, 1.2, CARD],
  ["tree-care", "climb", "tree--oqYrgDrs9Xk", L, 0.62, 0.4, 1.4, CARD],

  ["liquor-store", "hero", "liquor--dxN0PSEeO04", P, 0.62, 0.42, 1, [480, 800, 1100]],
  ["liquor-store", "shop", "liquor--D_aeHDwO1B8", L, 0.55, 0.5, 1, CARD],
  ["liquor-store", "racks", "liquor--7dpHzyA7rb8", L, 0.5, 0.5, 1, CARD],
  ["liquor-store", "glasses", "liquor--sjRFypj_XrY", L, 0.5, 0.42, 1, CARD],

  ["law-office", "hero", "law--jKU2NneZAbI", W, 0.5, 0.5, 1, HERO],

  ["bakery", "hero", "bakery--1WmlAiYgnoI", P, 0.5, 0.55, 1, [480, 800, 1100]],
  ["bakery", "cake", "bakery--Nl8Oa6ZuNcA", S, 0.5, 0.55, 1, CARD],
  ["bakery", "kids-cake", "bakery--2WgyMho6u4Y", S, 0.5, 0.55, 1, CARD],
  ["bakery", "bread", "bakery--rsWZ-P9FbQ4", S, 0.5, 0.5, 1, CARD],
  ["bakery", "pastry", "bakery--go3DT3PpIw4", S, 0.4, 0.5, 1, CARD],
  ["bakery", "case", "bakery--iZgQKxuMRHc", S, 0.5, 0.5, 1, CARD],

  ["salon", "hero", "salon--LGXN4OSQSa4", W, 0.5, 0.5, 1, HERO],
  ["salon", "blowout", "salon--FkAZqQJTbXM", P, 0.4, 0.5, 1, CARD],
  ["salon", "color", "salon--qMjrFNDdjpw", P, 0.55, 0.5, 1, CARD],
  ["salon", "curls", "salon--wSpkThmoZQc", P, 0.55, 0.5, 1, CARD],

  // Standard example (5 pages): the handyman business, built out
  ["standard", "hero", "handyman--7PiboaUAB_0", W, 0.5, 0.35, 1, HERO],
  ["standard", "paint", "handyman--eQ-8iUrb07g", L, 0.45, 0.5, 1, CARD],
  ["standard", "drywall", "handyman--Re1O5byZ8bY", L, 0.5, 0.5, 1, CARD],
  ["standard", "measure", "handyman--cfNchb3VAI8", L, 0.5, 0.5, 1, CARD],
  ["standard", "tools", "handyman--iwz5tmhjl7o", L, 0.5, 0.5, 1, CARD],
  ["standard", "deck-build", "handyman--Dbn68nqrA14", L, 0.5, 0.6, 1, CARD],
  ["standard", "deck-board", "handyman--npwzyjYyc-w", L, 0.55, 0.55, 1, CARD],
  ["standard", "tile", "handyman--6dnuVViEiR8", L, 0.5, 0.55, 1, CARD],
  ["standard", "saw", "handyman--WEWTGkPUVT0", L, 0.4, 0.55, 1, CARD],
  ["standard", "remodel", "handyman--Te48TPzdcU8", L, 0.5, 0.5, 1, CARD],

  // Plus example (8 pages): the salon, built out
  ["plus", "hero", "salon--LGXN4OSQSa4", W, 0.5, 0.5, 1, HERO],
  ["plus", "interior", "salon--_Fy7Kq0w6OI", P, 0.5, 0.6, 1, CARD],
  ["plus", "blowout", "salon--FkAZqQJTbXM", P, 0.4, 0.5, 1, CARD],
  ["plus", "color", "salon--qMjrFNDdjpw", P, 0.55, 0.5, 1, CARD],
  ["plus", "curls", "salon--wSpkThmoZQc", P, 0.55, 0.5, 1, CARD],
  ["plus", "wash", "salon--Md_DhaFsnCQ", P, 0.45, 0.5, 1, CARD],
  ["plus", "iron", "salon--MMz03PyCOZg", P, 0.5, 0.45, 1, CARD],
  ["plus", "balayage", "salon--wkWTdIwJemY", P, 0.4, 0.55, 1, CARD],
  ["plus", "updo", "salon--g0cSOCHaHiY", P, 0.5, 0.45, 1, CARD],
];

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const only = process.argv[2];
  const server = await serve(ROOT); // project root on 127.0.0.1 while this runs, so the canvas is not tainted
  const chrome = await openChrome(9338);
  await chrome.send("Page.navigate", { url: server.url + "README.md" });
  await sleep(600);
  for (const [sample, name, src, ratio, fx, fy, zoom, widths] of JOBS.filter((j) => !only || j[0] === only)) {
    const out = join(ROOT, "site", "samples", sample, "images");
    mkdirSync(out, { recursive: true });
    const files = await chrome.evaluate(`(async () => {
      const bmp = await createImageBitmap(await (await fetch("/samples-originals/${src}.jpg")).blob());
      const ratio = ${ratio}, zoom = ${zoom};
      let cw = bmp.width, ch = cw / ratio; if (ch > bmp.height) { ch = bmp.height; cw = ch * ratio; }
      cw /= zoom; ch /= zoom;
      const cx = Math.min(Math.max(bmp.width * ${fx} - cw / 2, 0), bmp.width - cw);
      const cy = Math.min(Math.max(bmp.height * ${fy} - ch / 2, 0), bmp.height - ch);
      const toB64 = (blob) => new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(",")[1]); fr.readAsDataURL(blob); });
      const files = {};
      for (const w of ${JSON.stringify(widths)}) {
        const h = Math.round(w / ratio);
        const c = new OffscreenCanvas(w, h), ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
        ctx.drawImage(bmp, cx, cy, cw, ch, 0, 0, w, h);
        files["${name}-" + w + ".webp"] = await toB64(await c.convertToBlob({ type: "image/webp", quality: 0.62 }));
        files["${name}-" + w + ".jpg"] = await toB64(await c.convertToBlob({ type: "image/jpeg", quality: 0.7 }));
      }
      return files;
    })()`);
    for (const [file, b64] of Object.entries(files)) {
      const buf = Buffer.from(b64, "base64");
      writeFileSync(join(out, file), buf);
      console.log(`${sample}/${file}  ${(buf.length / 1024).toFixed(1)} KB`);
    }
  }
  chrome.close(); server.close(); process.exit(0);
}
