// Renders the Facebook profile and cover options from tools/fb-art.html into social/options/.
//   node tools/make-facebook-options.mjs [profileA coverA ...]   (no args = all)

import { writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { openChrome, serve, sleep } from "./chrome.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "social", "options");
mkdirSync(OUT, { recursive: true });
const arts = process.argv.slice(2).length ? process.argv.slice(2) : ["profileA", "profileB", "profileC", "coverA", "coverB"];
const server = await serve(ROOT);
const chrome = await openChrome(9340);
await chrome.send("Page.enable");
for (const art of arts) {
  const cover = art.startsWith("cover");
  const width = cover ? 1640 : 1024, height = cover ? 624 : 1024;
  await chrome.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  await chrome.send("Page.navigate", { url: `${server.url}tools/fb-art.html?art=${art}` });
  await sleep(900);
  await chrome.evaluate(`Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]).then(() => true)`);
  const { data } = await chrome.send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width, height, scale: 1 } });
  writeFileSync(join(OUT, `${art}.png`), Buffer.from(data, "base64"));
  console.log(`${art}.png`);
}
chrome.close(); server.close(); process.exit(0);
