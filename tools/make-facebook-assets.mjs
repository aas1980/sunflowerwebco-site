// Renders the Facebook page images (kept out of site/, they are not part of the website):
//   site/favicon.svg     ->  social/facebook-profile.png (1024x1024; logo sized so Facebook's round crop keeps every petal)
//   tools/fb-cover.html  ->  social/facebook-cover.png   (1640x624)
//
//   node tools/make-facebook-assets.mjs

import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { openChrome, serve, sleep } from "./chrome.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "social");
mkdirSync(OUT, { recursive: true });
const server = await serve(ROOT);
const chrome = await openChrome(9339);
await chrome.send("Page.enable");

// 1. Cover
await chrome.send("Emulation.setDeviceMetricsOverride", { width: 1640, height: 624, deviceScaleFactor: 1, mobile: false });
await chrome.send("Page.navigate", { url: server.url + "tools/fb-cover.html" });
await sleep(800);
await chrome.evaluate(`document.fonts.ready.then(() => true)`);
const fontsOk = await chrome.evaluate(`document.fonts.check('700 40px "Bricolage Grotesque"')`);
const { data } = await chrome.send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 1640, height: 624, scale: 1 } });
writeFileSync(join(OUT, "facebook-cover.png"), Buffer.from(data, "base64"));
console.log(`facebook-cover.png written (display font loaded: ${fontsOk})`);

// 2. Profile picture: full dark square, logo drawn at 74% so the circle crop keeps the petals.
const svg = readFileSync(join(ROOT, "site", "favicon.svg"), "utf8").replace(/rx="[\d.]+"/, 'rx="0"');
const png = await chrome.evaluate(`(async () => {
  const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(${JSON.stringify(svg)}); await img.decode();
  const S = 1024, L = Math.round(S * 0.74), o = (S - L) / 2;
  const c = new OffscreenCanvas(S, S); const ctx = c.getContext("2d");
  ctx.fillStyle = "#0f1f1c"; ctx.fillRect(0, 0, S, S);
  ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, o, o, L, L);
  const b = await c.convertToBlob({ type: "image/png" });
  return await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(",")[1]); fr.readAsDataURL(b); });
})()`);
writeFileSync(join(OUT, "facebook-profile.png"), Buffer.from(png, "base64"));
console.log("facebook-profile.png written");

chrome.close(); server.close(); process.exit(0);
