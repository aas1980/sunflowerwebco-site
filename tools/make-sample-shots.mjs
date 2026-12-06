// Screenshots of the Maple & Main sample site for the "Sample site" section and the hero phone.
//   node tools/make-sample-shots.mjs [url]
// Default url: the live demo, https://maple-main-sample.netlify.app/
// Writes site/images/sample-desktop-{720,1280}.{webp,jpg} and sample-phone-{300,600}.{webp,jpg}.
// No dependencies (Node 22+ and Chrome).
import { writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { openChrome, sleep } from "./chrome.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "site", "images");
const URL_ = process.argv[2] || "https://maple-main-sample.netlify.app/";
const chrome = await openChrome(9337);
await chrome.send("Page.enable");

async function grab(name, metrics, widths) {
  await chrome.send("Emulation.setDeviceMetricsOverride", metrics);
  await chrome.send("Emulation.setTouchEmulationEnabled", { enabled: metrics.mobile });
  await chrome.send("Page.navigate", { url: URL_ });
  await sleep(2500);
  await chrome.evaluate(`Promise.all([document.fonts.ready, ...[...document.images].filter(i => i.loading !== "lazy").map(i => i.decode().catch(() => 0))]).then(() => true)`);
  // hide Netlify's injected "Powered by Netlify" badge (not part of the sample site itself) and the sample's
  // trust strip ("4.9 rating (sample)", "Licensed & insured"): no rating may appear on Adam's own site, even as a sample
  await chrome.evaluate(`(() => { for (const el of document.querySelectorAll("body *")) {
    if (/Powered by\s*Netlify/i.test(el.textContent || "") && getComputedStyle(el).position === "fixed") el.style.setProperty("display", "none", "important"); }
    document.querySelectorAll("netlify-drawer, [id^=netlify], iframe, .trust-strip").forEach(e => e.style.setProperty("display", "none", "important")); return true; })()`);
  await sleep(800);
  const { data } = await chrome.send("Page.captureScreenshot", { format: "png" });
  const files = await chrome.evaluate(`(async () => {
    const img = new Image(); img.src = "data:image/png;base64,${data}"; await img.decode();
    const out = {};
    for (const w of ${JSON.stringify(widths)}) {
      const h = Math.round(img.height * w / img.width);
      const c = new OffscreenCanvas(w, h); const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, 0, 0, w, h);
      for (const [ext, type, q] of [["webp", "image/webp", 0.8], ["jpg", "image/jpeg", 0.82]]) {
        const b = await c.convertToBlob({ type, quality: q });
        out[w + "." + ext] = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(",")[1]); fr.readAsDataURL(b); });
      }
      out[w + ".h"] = h;
    }
    return out;
  })()`);
  for (const [k, v] of Object.entries(files)) {
    if (k.endsWith(".h")) { console.log(`${name}-${k.split(".")[0]}: height ${v}`); continue; }
    const file = `${name}-${k}`;
    writeFileSync(join(OUT, file), Buffer.from(v, "base64"));
    console.log(file, Math.round(Buffer.from(v, "base64").length / 1024) + " KB");
  }
}

await grab("sample-desktop", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }, [720, 1280]);
await grab("sample-phone", { width: 375, height: 812, deviceScaleFactor: 2, mobile: true }, [300, 600]);
chrome.close(); process.exit(0);
