// Thumbnails of the trade samples for the gallery page (site/samples/index.html).
//   node tools/make-sample-thumbs.mjs      then   node tools/build-samples.mjs
// Serves site/ on 127.0.0.1, screenshots the top of each sample at 1280x800 and
// writes site/samples/thumbs/<slug>-{640,960}.{webp,jpg}. No dependencies.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { openChrome, serve, sleep } from "./chrome.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "site", "samples", "thumbs");
// The Standard and Plus thumbnails show an inner page, so the gallery shows what the bigger tiers add
// (their home pages look like the Starter handyman and salon samples).
const SLUGS = ["cleaning", "handyman", "pressure-washing", "tree-care", "liquor-store", "law-office", "bakery", "salon", "standard", "plus"];
const PAGE = { standard: "samples/standard/gallery.html", plus: "samples/plus/book.html" };
mkdirSync(OUT, { recursive: true });
const server = await serve(join(ROOT, "site"));
const chrome = await openChrome(9339);
await chrome.send("Page.enable");
await chrome.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await chrome.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
for (const slug of SLUGS) {
  await chrome.send("Page.navigate", { url: server.url + (PAGE[slug] || `samples/${slug}/`) });
  await sleep(1800);
  await chrome.evaluate(`Promise.all([document.fonts.ready, ...[...document.images].filter(i => i.loading !== "lazy").map(i => i.decode().catch(() => 0))]).then(() => true)`);
  // the thumbnail shows the business site itself, so the sample strip is left out of the shot
  await chrome.evaluate(`(() => { document.querySelector(".sample-strip")?.remove(); scrollTo(0, 0); return true; })()`);
  await sleep(400);
  const { data } = await chrome.send("Page.captureScreenshot", { format: "png" });
  const files = await chrome.evaluate(`(async () => {
    const img = new Image(); img.src = "data:image/png;base64,${data}"; await img.decode();
    const out = {};
    for (const w of [640, 960]) {
      const h = Math.round(w * 800 / 1280);
      const c = new OffscreenCanvas(w, h); const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, 0, 0, w, h);
      for (const [ext, type, q] of [["webp", "image/webp", 0.78], ["jpg", "image/jpeg", 0.8]]) {
        const b = await c.convertToBlob({ type, quality: q });
        out[w + "." + ext] = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(",")[1]); fr.readAsDataURL(b); });
      }
    }
    return out;
  })()`);
  for (const [k, v] of Object.entries(files)) {
    const buf = Buffer.from(v, "base64");
    writeFileSync(join(OUT, `${slug}-${k}`), buf);
    console.log(`thumbs/${slug}-${k}  ${Math.round(buf.length / 1024)} KB`);
  }
}
chrome.close(); server.close(); process.exit(0);
