// Automated check for sunflowerwebco.com, no dependencies (Node 22+ and Google Chrome or Edge).
// Adapted from the Maple & Main sample's check script.
//
//   node tools/check-site.mjs                 serves site/ itself on 127.0.0.1 and checks it
//   node tools/check-site.mjs <url> [outDir]  checks a site that is already being served
//
// At 320, 375x812, 768x1024 and 1280x800 it checks: horizontal scroll, console errors,
// failed requests, broken images, page weight, the contrast of every rendered text
// element against its real background (gradients and see-through layers included),
// keyboard focus hidden under the sticky header or call bar (real Tab presses), anchor
// landing, the mobile menu, the call bar, the smallest text, reduced motion and fonts.
// Once: links (every href on every page), alt text and SVG labelling, heading order,
// landmarks, the Netlify form, share tags and canonical, JSON-LD, robots.txt and
// sitemap.xml, the colour-token pairs, the thanks and 404 pages, honesty words, and
// that nothing outside site/ is published. Screenshots go to ./screenshots
// (prefix from PREFIX, default "v1"). Exits with code 1 when any check fails.

import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { openChrome, serve, sleep } from "./chrome.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = process.argv[3] || join(ROOT, "screenshots");
const PREFIX = process.env.PREFIX || "v1";
const CANONICAL = "https://sunflowerwebco.com/";
mkdirSync(OUT, { recursive: true });
const server = process.argv[2] ? null : await serve(join(ROOT, "site"));
const URL_ = process.argv[2] || server.url;

const chrome = await openChrome(9334);
const S = chrome.send, evaluate = chrome.evaluate;

const problems = { console: [], exceptions: [], failedRequests: [], posts: [] };
const net = new Map();
const loadWaiters = [];
chrome.on((m) => {
  if (m.method === "Page.loadEventFired") loadWaiters.splice(0).forEach((r) => r());
  if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type))
    problems.console.push(`${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description).join(" ")}`);
  if (m.method === "Runtime.exceptionThrown") problems.exceptions.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === "Log.entryAdded" && ["error", "warning"].includes(m.params.entry.level) && !/404.*nope/.test(m.params.entry.url || "")) problems.console.push(`log ${m.params.entry.level}: ${m.params.entry.text} ${m.params.entry.url || ""}`);
  if (m.method === "Network.loadingFailed" && !m.params.canceled) problems.failedRequests.push(m.params.errorText);
  if (m.method === "Network.responseReceived" && m.params.response.status >= 400 && !m.params.response.url.includes("does-not-exist")) problems.failedRequests.push(`${m.params.response.status} ${m.params.response.url}`);
  if (m.method === "Network.requestWillBeSent" && m.params.request.method !== "GET") problems.posts.push(`${m.params.request.method} ${m.params.request.url}`);
  if (m.method === "Network.responseReceived") net.set(m.params.requestId, { url: m.params.response.url, type: m.params.type, bytes: 0 });
  if (m.method === "Network.loadingFinished" && net.has(m.params.requestId)) net.get(m.params.requestId).bytes = m.params.encodedDataLength;
});
await S("Runtime.enable"); await S("Log.enable"); await S("Network.enable"); await S("Page.enable");
await S("Network.setCacheDisabled", { cacheDisabled: true });

async function load(url) {
  const loaded = new Promise((r) => loadWaiters.push(r));
  await S("Page.navigate", { url });
  await loaded;
  await evaluate("document.fonts.ready.then(() => true)");
  await sleep(300);
}
async function scrollThrough() {
  await evaluate(`(async () => { const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += Math.round(innerHeight * 0.6)) { scrollTo({ top: y, behavior: "instant" }); await new Promise(r => setTimeout(r, 120)); }
    scrollTo({ top: 0, behavior: "instant" }); await new Promise(r => setTimeout(r, 900)); return true; })()`);
}
let currentMetrics = null;
// Full-page shots: captureBeyondViewport tiles (repeats) content under mobile emulation,
// so the viewport is grown to the page height for the shot and then put back.
async function shot(file, full) {
  if (full && currentMetrics) {
    const h = await evaluate("document.documentElement.scrollHeight");
    await S("Emulation.setDeviceMetricsOverride", { ...currentMetrics, height: h, deviceScaleFactor: 1 });
    await sleep(600);
    const { data } = await S("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(OUT, file), Buffer.from(data, "base64"));
    await S("Emulation.setDeviceMetricsOverride", currentMetrics);
    await sleep(400);
    return file;
  }
  const { data } = await S("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, file), Buffer.from(data, "base64"));
  return file;
}
async function key(k, code, keyCode, times = 1, modifiers = 0) {
  for (let i = 0; i < times; i++) {
    await S("Input.dispatchKeyEvent", { type: "keyDown", key: k, code, windowsVirtualKeyCode: keyCode, modifiers });
    await S("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: keyCode, modifiers });
  }
}
function weight() {
  const byUrl = new Map();
  for (const r of net.values()) if (!byUrl.has(r.url) || byUrl.get(r.url).bytes < r.bytes) byUrl.set(r.url, r);
  const all = [...byUrl.values()];
  const sum = (f) => all.filter(f).reduce((a, r) => a + r.bytes, 0);
  const kb = (n) => Math.round(n / 102.4) / 10;
  return { totalKB: kb(sum(() => true)), imagesKB: kb(sum((r) => r.type === "Image")), fontsKB: kb(sum((r) => r.type === "Font")), requests: all.length };
}

// Contrast of every visible text element against what is really behind it. Walks up the
// ancestors: see-through colours are blended over what lies below; an opaque linear
// gradient counts every one of its colours; each colour of a radial glow is blended over
// the base as an extra (worst-case) candidate. The worst candidate must pass:
// 4.5:1, or 3:1 for large text (24px+, or 18.66px+ bold).
const CONTRAST_FN = `(() => {
  const parse = (s) => { const m = s.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const colorsIn = (s) => (s.match(/rgba?\\([^)]+\\)/g) || []).map(parse);
  const blend = (top, base) => { const a = top[3]; return [0, 1, 2].map(i => top[i] * a + base[i] * (1 - a)).concat(1); };
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  function backgrounds(el) {
    const layers = []; let bases = null; const glows = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n); const img = cs.backgroundImage;
      if (img && img !== "none") {
        if (/linear-gradient/.test(img) && !/radial/.test(img)) { const cols = colorsIn(img); if (cols.length && cols.every(c => c[3] === 1)) { bases = cols; break; } }
        if (/radial-gradient/.test(img)) colorsIn(img).filter(c => c[3] > 0).forEach(c => glows.push(c));
      }
      const bg = parse(cs.backgroundColor);
      if (bg && bg[3] > 0) { if (bg[3] >= 1) { bases = [bg]; break; } layers.push(bg); }
    }
    if (!bases) bases = [[255, 255, 255, 1]];
    let out = [];
    for (const b of bases) { let c = b; for (let i = layers.length - 1; i >= 0; i--) c = blend(layers[i], c); out.push(c); for (const g of glows) out.push(blend(g, c)); }
    return out;
  }
  const results = []; const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode, el = t.parentElement;
    if (!t.textContent.trim() || !el || seen.has(el)) continue;
    if (el.closest("svg, script, style, .visually-hidden, .hp-field, [hidden]")) continue;
    if (!el.getClientRects().length) continue;
    const cs = getComputedStyle(el); if (cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
    seen.add(el);
    const fg = parse(cs.color); const size = parseFloat(cs.fontSize), w = parseInt(cs.fontWeight, 10);
    const large = size >= 24 || (size >= 18.66 && w >= 700); const need = large ? 3 : 4.5;
    let worst = 99, worstBg = null;
    // gradient text (background-clip: text): the gradient IS the text colour, so every colour
    // of it is checked against what is behind the element (its parent's backgrounds)
    if (/text/.test(cs.webkitBackgroundClip || cs.backgroundClip || "") && cs.backgroundImage !== "none") {
      for (const c of colorsIn(cs.backgroundImage)) for (const b of backgrounds(el.parentElement)) { const r = ratio(c, b); if (r < worst) { worst = r; worstBg = b; } }
    } else {
      for (const b of backgrounds(el)) { const r = ratio(fg[3] < 1 ? blend(fg, b) : fg, b); if (r < worst) { worst = r; worstBg = b; } }
    }
    results.push({ text: t.textContent.trim().replace(/\\s+/g, " ").slice(0, 40), cls: el.className && typeof el.className === "string" ? el.className.split(" ")[0] : el.tagName.toLowerCase(),
      ratio: +worst.toFixed(2), need, pass: worst >= need, bg: worstBg && "rgb(" + worstBg.slice(0, 3).map(Math.round).join(",") + ")" });
  }
  const fails = results.filter(r => !r.pass);
  return { checked: results.length, lowest: results.sort((a, b) => a.ratio - b.ratio).slice(0, 5), fails };
})()`;

// Keyboard focus not obscured (WCAG 2.2, 2.4.11): real Tab presses through the whole page.
async function focusTest(reverse) {
  await evaluate(`(() => { const st = document.createElement("style"); st.id = "__noSmooth";
    st.textContent = "html { scroll-behavior: auto !important }"; document.head.append(st);
    scrollTo({ top: ${reverse} ? document.documentElement.scrollHeight : 0, behavior: "instant" });
    document.activeElement && document.activeElement.blur(); return true; })()`);
  await sleep(400);
  const stops = [];
  let first = null;
  for (let i = 0; i < 200; i++) {
    await key("Tab", "Tab", 9, 1, reverse ? 8 : 0);
    await sleep(300);
    const r = await evaluate(`(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return { done: true };
      if (!el.dataset.__fid) el.dataset.__fid = String(Math.random());
      const ring = getComputedStyle(el).outlineStyle !== "none" && parseFloat(getComputedStyle(el).outlineWidth) >= 2;
      const boxes = [...el.getClientRects()].filter(b => b.width > 1 && b.height > 1);
      let seen = 0, total = 0, by = new Set();
      for (const b of boxes) for (const fx of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const fy of [0.2, 0.5, 0.8]) {
        total++;
        const x = b.left + b.width * fx, y = b.top + b.height * fy;
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) { by.add("off screen"); continue; }
        const hit = document.elementFromPoint(x, y);
        if (hit && (hit === el || el.contains(hit))) seen++;
        else if (hit) { const c = hit.closest(".site-header, .call-bar"); by.add(c ? c.className.split(" ")[0] : hit.tagName.toLowerCase()); }
      }
      const name = (el.getAttribute("aria-label") || el.textContent || el.id || el.tagName).trim().replace(/\\s+/g, " ").slice(0, 40);
      return { id: el.dataset.__fid, name: el.tagName.toLowerCase() + ": " + name, seen, total, by: [...by], ring };
    })()`);
    if (r.done) break;
    if (first === r.id) break;
    if (!first) first = r.id;
    stops.push(r);
  }
  await evaluate(`document.getElementById("__noSmooth").remove(); true`);
  const hidden = stops.filter((s) => s.seen === 0), partly = stops.filter((s) => s.seen > 0 && s.seen < s.total), noRing = stops.filter((s) => !s.ring);
  return { direction: reverse ? "shift+tab" : "tab", stops: stops.length, fullyHidden: hidden.length, partlyHidden: partly.length, withoutFocusRing: noRing.map((s) => s.name),
    details: [...hidden, ...partly].map((s) => `${s.name} (${s.seen}/${s.total} visible, covered by ${s.by.join(", ")})`), pass: hidden.length + partly.length + noRing.length === 0 };
}

const ALL_VIEWPORTS = [
  { name: "320", width: 320, height: 640, mobile: true, deviceScaleFactor: 2 },
  { name: "375", width: 375, height: 812, mobile: true, deviceScaleFactor: 2, main: true },
  { name: "768", width: 768, height: 1024, mobile: true, deviceScaleFactor: 2, main: true },
  { name: "1280", width: 1280, height: 800, mobile: false, deviceScaleFactor: 1, main: true },
];
const only = (process.env.ONLY || "").split(",").filter(Boolean);
const viewports = ALL_VIEWPORTS.filter((v) => !only.length || only.includes(v.name));
const report = { url: URL_, results: {} };
const fails = [];
const SECTIONS = ["who", "how", "pricing", "care", "sample", "faq", "contact"];

for (const vp of viewports) {
  const r = {};
  const { main, name, ...metrics } = vp;
  await S("Emulation.setDeviceMetricsOverride", metrics);
  currentMetrics = metrics;
  await S("Emulation.setTouchEmulationEnabled", { enabled: vp.mobile });
  await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  net.clear();
  await load(URL_);
  await sleep(500);
  r.firstLoadWeight = weight();

  r.callBarFirstScreen = await evaluate(`(() => { const bar = document.querySelector(".call-bar"), cs = getComputedStyle(bar);
    const shown = cs.display !== "none" && cs.visibility !== "hidden"; const bb = bar.getBoundingClientRect();
    const covered = [...document.querySelectorAll(".hero-ctas .btn")].map(b => { const r = b.getBoundingClientRect();
      return shown ? Math.max(0, Math.min(r.bottom, bb.bottom) - Math.max(r.top, bb.top)) : 0; });
    return { barShown: shown, heroButtonPxCovered: covered }; })()`);
  await evaluate(`scrollTo({ top: document.querySelector("#who").offsetTop + 200, behavior: "instant" }); true`);
  await sleep(600);
  r.callBarAfterHero = await evaluate(`(() => { const cs = getComputedStyle(document.querySelector(".call-bar")); return { display: cs.display, visibility: cs.visibility }; })()`);
  if (vp.width < 1000 && r.callBarAfterHero.visibility !== "visible") fails.push(`${name}: call bar not shown after the hero`);
  if (r.callBarFirstScreen.heroButtonPxCovered.some((v) => v > 0)) fails.push(`${name}: call bar covers a hero button`);

  await scrollThrough();
  await sleep(700);
  r.afterScrollWeight = weight();

  r.contrast = await evaluate(CONTRAST_FN);
  r.contrast.fails.forEach((c) => fails.push(`${name}: text contrast "${c.text}" (${c.cls}) ${c.ratio} < ${c.need} on ${c.bg}`));

  r.images = await evaluate(`(() => { const imgs = [...document.querySelectorAll("img")];
    return { count: imgs.length, broken: imgs.filter(i => !i.complete || !i.naturalWidth).map(i => i.currentSrc || i.src),
      chosen: imgs.map(i => (i.currentSrc || i.src).split("/").pop() + " at " + Math.round(i.getBoundingClientRect().width) + "px") }; })()`);
  if (r.images.broken.length) fails.push(`${name}: broken images ${r.images.broken.join(", ")}`);

  r.layout = await evaluate(`(() => {
    const vw = document.documentElement.clientWidth;
    const wide = [...document.querySelectorAll("body *")].filter(el => {
      const b = el.getBoundingClientRect(); return b.width && (b.right > vw + 1 || b.left < -1) && !el.closest(".visually-hidden, .skip-link, .hero-rings, .curve") && !el.matches(".hero-rings, .hero-rings *");
    }).slice(0, 5).map(el => el.tagName + "." + el.className);
    let smallest = { px: 99, text: "" };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) { const n = walker.currentNode, el = n.parentElement; if (!n.textContent.trim() || !el || el.closest("svg, .visually-hidden, .hp-field, script, style")) continue;
      if (!el.getClientRects().length) continue; const px = parseFloat(getComputedStyle(el).fontSize);
      if (px < smallest.px) smallest = { px, text: n.textContent.trim().slice(0, 30) }; }
    return { clientWidth: vw, scrollWidth: document.documentElement.scrollWidth, horizontalScroll: document.documentElement.scrollWidth > vw, offendersPastEdge: wide,
      displayFontLoaded: document.fonts.check('700 40px "Bricolage Grotesque"'), bodyFontLoaded: document.fonts.check('400 16px "Instrument Sans"'),
      heroHeightPx: Math.round(document.querySelector(".hero").getBoundingClientRect().height), smallestText: smallest };
  })()`);
  if (r.layout.horizontalScroll) fails.push(`${name}: horizontal scroll (${r.layout.scrollWidth} > ${r.layout.clientWidth})`);
  if (r.layout.smallestText.px < 12) fails.push(`${name}: text under 12px (${r.layout.smallestText.text})`);
  if (!r.layout.displayFontLoaded || !r.layout.bodyFontLoaded) fails.push(`${name}: web fonts not loaded`);

  // Overlaps and alignment (added after Vera's gate r1):
  //  - no word of the sample caption (the "made-up business" disclosure) sits under the phone screenshot
  //  - no hero chip covers the "Sample site · demo" tag
  //  - the two inputs in a form row line up (same top, same height)
  //  - at 1100+ the "How it works" connector runs from the centre of circle 1 to the centre of circle 4
  r.overlaps = await evaluate(`(() => {
    const hit = (a, b) => a.right > b.left + 0.5 && a.left < b.right - 0.5 && a.bottom > b.top + 0.5 && a.top < b.bottom - 0.5;
    const cap = document.querySelector(".sample-shots figcaption"), phone = document.querySelector(".phone-shot").getBoundingClientRect();
    const words = []; const w = document.createTreeWalker(cap, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const n = w.currentNode; const re = /\\S+/g; let m;
      while ((m = re.exec(n.textContent))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
        words.push({ word: m[0], hidden: [...rg.getClientRects()].some(rc => hit(rc, phone)) }); } }
    const tag = document.querySelector(".device-tag").getBoundingClientRect();
    const chips = [...document.querySelectorAll(".chip")].filter(c => getComputedStyle(c).display !== "none").filter(c => hit(c.getBoundingClientRect(), tag)).map(c => c.className);
    const ph = document.getElementById("c-phone").getBoundingClientRect(), em = document.getElementById("c-email").getBoundingClientRect();
    const sameRow = Math.abs(ph.top - em.top) < 40 && Math.abs(ph.left - em.left) > 10;
    const form = { sameRow, topDiff: Math.round(em.top - ph.top), phoneH: Math.round(ph.height), emailH: Math.round(em.height) };
    let steps = null;
    const ol = document.querySelector(".steps"), cs = getComputedStyle(ol, "::before");
    if (cs.content !== "none" && cs.display !== "none" && innerWidth >= 1100) {
      const o = ol.getBoundingClientRect(), lis = ol.querySelectorAll(".step");
      const centre = (li) => { const b = li.getBoundingClientRect(), s = getComputedStyle(li), p = getComputedStyle(li, "::before");
        return b.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft) + parseFloat(p.width) / 2; };
      steps = { lineStart: Math.round(o.left + parseFloat(cs.left)), lineEnd: Math.round(o.right - parseFloat(cs.right)),
        circle1: Math.round(centre(lis[0])), circle4: Math.round(centre(lis[lis.length - 1])) };
    }
    return { captionWords: words.length, captionHidden: words.filter(x => x.hidden).map(x => x.word), chipsOverTag: chips, form, steps };
  })()`);
  const O = r.overlaps;
  if (!O.captionWords || O.captionHidden.length) fails.push(`${name}: sample caption words under the phone shot: ${O.captionHidden.join(" ")}`);
  if (O.chipsOverTag.length) fails.push(`${name}: hero chip covers the sample tag (${O.chipsOverTag.join(", ")})`);
  if (O.form.sameRow && (Math.abs(O.form.topDiff) > 1 || O.form.phoneH !== O.form.emailH)) fails.push(`${name}: form row out of line ${JSON.stringify(O.form)}`);
  if (O.steps && (Math.abs(O.steps.lineStart - O.steps.circle1) > 3 || Math.abs(O.steps.lineEnd - O.steps.circle4) > 3)) fails.push(`${name}: steps connector ${JSON.stringify(O.steps)}`);

  r.screenshots = [await shot(`${PREFIX}-${name}-top.png`, false)];
  if (main) r.screenshots.push(await shot(`${PREFIX}-${name}-full.png`, true));
  if (name === "375" || name === "1280") {
    for (const sel of ["#who", ".compare", "#what", "#how", "#pricing", "#care", "#sample", "#about", "#faq", "#contact", ".site-footer"]) {
      await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: "instant" }); return true; })()`);
      await sleep(700);
      r.screenshots.push(await shot(`${PREFIX}-${name}-${sel.replace(/[#.]/g, "")}.png`, false));
    }
  }

  r.focus = [await focusTest(false)];
  if (main) r.focus.push(await focusTest(true));
  r.focus.filter((f) => !f.pass).forEach((f) => fails.push(`${name}: focus (${f.direction}) ${f.details.join("; ")} ${f.withoutFocusRing.length ? "no ring: " + f.withoutFocusRing.join(", ") : ""}`));

  r.anchors = [];
  for (const id of SECTIONS) {
    r.anchors.push(await evaluate(`(async () => {
      const st = document.createElement("style"); st.id = "__noSmooth2"; st.textContent = "html { scroll-behavior: auto !important }"; document.head.append(st);
      scrollTo({ top: 0, behavior: "instant" }); await new Promise(r => setTimeout(r, 150));
      const toggle = document.querySelector(".nav-toggle");
      if (toggle && getComputedStyle(toggle).display !== "none") { toggle.click(); await new Promise(r => setTimeout(r, 80)); }
      document.querySelector('#site-nav a[href="#${id}"]').click();
      await new Promise(r => setTimeout(r, 400));
      const headerBottom = document.querySelector(".site-header").getBoundingClientRect().bottom;
      const sec = document.getElementById("${id}"), h2 = sec.querySelector("h2");
      const gap = Math.round(sec.getBoundingClientRect().top - headerBottom);
      const headingTop = Math.round(h2.getBoundingClientRect().top - headerBottom);
      st.remove(); history.replaceState(null, "", location.pathname);
      return { id: "${id}", gapPx: gap, headingBelowHeaderPx: headingTop, pass: gap >= -1 && gap <= 24 && headingTop >= 0 };
    })()`));
  }
  r.anchors.filter((a) => !a.pass).forEach((a) => fails.push(`${name}: anchor #${a.id} lands ${a.gapPx}px from the header`));

  if (vp.width < 1000) {
    await evaluate(`scrollTo({ top: 0, behavior: "instant" }); true`);
    r.menu = await evaluate(`(async () => { const t = document.querySelector(".nav-toggle"); t.click(); await new Promise(r => setTimeout(r, 50));
      const open = { expanded: t.getAttribute("aria-expanded"), navShown: getComputedStyle(document.getElementById("site-nav")).display !== "none" };
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); await new Promise(r => setTimeout(r, 50));
      return { open, afterEscape: { expanded: t.getAttribute("aria-expanded"), navShown: getComputedStyle(document.getElementById("site-nav")).display !== "none", focusBack: document.activeElement === t } }; })()`);
    if (!(r.menu.open.navShown && !r.menu.afterEscape.navShown && r.menu.afterEscape.focusBack)) fails.push(`${name}: menu`);
  }
  r.infiniteAnimations = await evaluate(`document.getAnimations().filter(a => a.effect && a.effect.getTiming().iterations === Infinity).length`);

  // Contact form: an empty submit is blocked by the browser; a valid one would POST to /thanks.html (stopped here, nothing is sent)
  const postsBefore = problems.posts.length;
  r.form = await evaluate(`(async () => { const f = document.getElementById("contact-form");
    let submitted = null; f.addEventListener("submit", e => { e.preventDefault(); submitted = { method: f.method, action: new URL(f.action).pathname, data: [...new FormData(f).keys()] }; });
    f.querySelector('button[type=submit]').click(); await new Promise(r => setTimeout(r, 100));
    const emptyBlocked = submitted === null && f.querySelector(":invalid")?.id === "c-name";
    f.querySelector("#c-name").value = "Pat Example"; f.querySelector("#c-email").value = "pat@example.com";
    f.querySelector('button[type=submit]').click(); await new Promise(r => setTimeout(r, 200));
    f.reset(); return { emptyBlocked, validWouldSubmit: submitted }; })()`);
  r.form.nonGetRequests = problems.posts.slice(postsBefore).length;
  if (!r.form.emptyBlocked || !r.form.validWouldSubmit || r.form.validWouldSubmit.action !== "/thanks.html" || r.form.nonGetRequests) fails.push(`${name}: form`);

  // Reduced motion: no animation at all, nothing left hidden
  await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await load(URL_);
  r.reducedMotion = await evaluate(`(() => ({ animations: document.getAnimations().length,
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    hiddenRevealCount: [...document.querySelectorAll(".reveal")].filter(el => getComputedStyle(el).opacity !== "1").length }))()`);
  if (r.reducedMotion.animations || r.reducedMotion.hiddenRevealCount || r.reducedMotion.scrollBehavior === "smooth") fails.push(`${name}: reduced motion`);
  report.results[name] = r;
}

// Without JavaScript: call bar visible, nav visible, nothing hidden
await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
await S("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, mobile: true, deviceScaleFactor: 2 });
await S("Emulation.setScriptExecutionDisabled", { value: true });
await load(URL_);
report.noJs = await evaluate(`(() => { const cs = getComputedStyle(document.querySelector(".call-bar")); return { callBar: cs.display + "/" + cs.visibility,
  navVisible: getComputedStyle(document.getElementById("site-nav")).display !== "none",
  hiddenReveal: [...document.querySelectorAll(".reveal")].filter(el => getComputedStyle(el).opacity !== "1").length,
  horizontalScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth }; })()`).catch((e) => ({ error: e.message }));
await shot(`${PREFIX}-375-nojs-top.png`, false);
await S("Emulation.setScriptExecutionDisabled", { value: false });
if (report.noJs.callBar !== "grid/visible" || !report.noJs.navVisible || report.noJs.hiddenReveal || report.noJs.horizontalScroll) fails.push("no-JS: " + JSON.stringify(report.noJs));

// Page structure, share tags, structured data, form, alt text, headings, honesty words
await S("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, mobile: false, deviceScaleFactor: 1 });
await load(URL_);
report.page = await evaluate(`(() => { const m = (p) => document.querySelector('meta[property="' + p + '"]')?.content;
  let ld; try { const d = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent); ld = { type: d["@type"], name: d.name, url: d.url, phone: d.telephone, email: d.email, address: d.address }; } catch (e) { ld = { error: e.message }; }
  const outside = [...document.body.children].filter(el => !el.matches("script, svg[aria-hidden], .skip-link") && !el.matches("header, main, footer, nav, aside, [role]")).map(el => el.tagName + "." + el.className);
  const heads = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].filter(h => h.getClientRects().length || h.closest(".visually-hidden")).map(h => +h.tagName[1]);
  const jumps = heads.map((l, i) => i && l - heads[i - 1] > 1 ? "h" + heads[i - 1] + "->h" + l : null).filter(Boolean);
  const imgs = [...document.querySelectorAll("img")].map(i => ({ src: i.getAttribute("src"), alt: i.getAttribute("alt") }));
  const svgs = [...document.querySelectorAll("svg")].filter(s => !s.closest("svg") || s.parentElement.closest("svg") === null).map(s => ({
    cls: s.getAttribute("class") || s.parentElement.className, hidden: s.getAttribute("aria-hidden") === "true" || !!s.closest("[aria-hidden=true]"),
    role: s.getAttribute("role"), named: !!(s.getAttribute("aria-label") || (s.getAttribute("aria-labelledby") && document.getElementById(s.getAttribute("aria-labelledby"))?.textContent.trim())) }));
  const form = document.getElementById("contact-form");
  const fields = ["name", "business-name", "phone", "email", "message"].map(n => { const el = form.querySelector('[name="' + n + '"]'); return { n, present: !!el, label: !!(el && el.id && document.querySelector('label[for="' + el.id + '"]')) }; });
  const text = document.body.innerText;
  const honesty = [/testimonial/i, /\\breviews?\\b/i, /award/i, /years (of experience|in business)/i, /clients (love|say)/i, /our clients/i, /satisfied/i, /\\brated\\b/i, /#1\\b/, /guarantee/i, /most popular/i, /rank you/i, /first page of google/i, /\\d+\\+? (happy )?(clients|customers|sites)/i].filter(w => w.test(text)).map(String);
  return { title: document.title, titleLength: document.title.length, description: document.querySelector('meta[name=description]')?.content.length,
    canonical: document.querySelector('link[rel=canonical]')?.href, ogUrl: m("og:url"), ogImage: m("og:image"), ogTitle: m("og:title"), ogImageAlt: !!m("og:image:alt"),
    robotsMeta: document.querySelector('meta[name=robots]')?.content || null, lang: document.documentElement.lang,
    jsonLd: ld, contentOutsideLandmarks: outside, h1Count: document.querySelectorAll("h1").length, headingJumps: jumps,
    imgsMissingAlt: imgs.filter(i => i.alt === null), imgsEmptyAlt: imgs.filter(i => i.alt === ""), svgsUnlabelled: svgs.filter(s => !s.hidden && !(s.role === "img" && s.named)),
    form: { netlify: form.hasAttribute("data-netlify"), honeypot: form.getAttribute("netlify-honeypot"), honeypotField: !!form.querySelector('[name="' + form.getAttribute("netlify-honeypot") + '"]'),
      honeypotHidden: getComputedStyle(form.querySelector(".hp-field")).display === "none", formName: form.querySelector('[name="form-name"]')?.value === form.getAttribute("name"),
      method: form.method, action: form.getAttribute("action"), fields, mailtoFallback: !!form.parentElement.querySelector('a[href^="mailto:adam@sunflowerwebco.com"]') },
    footer: { po: /PO Box 13503/.test(document.querySelector("footer").innerText), email: /adam@sunflowerwebco\\.com/.test(document.querySelector("footer").innerText),
      phone: /\\(417\\) 499-1819/.test(document.querySelector("footer").innerText), copyright: /\\u00a9 2026 Sunflower Web Co\\./.test(document.querySelector("footer").innerText) },
    honestyWordsFound: honesty };
})()`);
const P = report.page;
if (P.canonical !== CANONICAL || P.ogUrl !== CANONICAL || P.ogImage !== CANONICAL + "og-image.jpg") fails.push("canonical / og tags");
if (P.robotsMeta) fails.push("home page has a robots meta: " + P.robotsMeta);
if (P.jsonLd.type !== "LocalBusiness" || P.jsonLd.url !== CANONICAL || /PO Box/i.test(JSON.stringify(P.jsonLd.address || {})) || P.jsonLd.address?.addressLocality !== "Overland Park") fails.push("JSON-LD");
if (P.contentOutsideLandmarks.length) fails.push("content outside landmarks: " + P.contentOutsideLandmarks.join(", "));
if (P.h1Count !== 1 || P.headingJumps.length) fails.push(`headings: ${P.h1Count} h1, jumps ${P.headingJumps.join(", ")}`);
if (P.imgsMissingAlt.length || P.imgsEmptyAlt.length || P.svgsUnlabelled.length) fails.push("alt text / svg labels: " + JSON.stringify([P.imgsMissingAlt, P.imgsEmptyAlt, P.svgsUnlabelled]));
const F = P.form;
if (!F.netlify || !F.honeypotField || !F.honeypotHidden || !F.formName || F.method !== "post" || F.action !== "/thanks.html" || !F.mailtoFallback || F.fields.some((f) => !f.present || !f.label)) fails.push("contact form: " + JSON.stringify(F));
if (Object.values(P.footer).some((v) => !v)) fails.push("footer facts: " + JSON.stringify(P.footer));
if (P.honestyWordsFound.length) fails.push("honesty words on the page: " + P.honestyWordsFound.join(", "));

// Links: every href on every page
const pages = ["", "thanks.html", "404.html"];
report.links = { checked: 0, external: {}, broken: [] };
for (const pg of pages) {
  await load(new URL(pg, URL_).href);
  const links = await evaluate(`[...document.querySelectorAll("a[href], link[href]")].map(a => ({ href: a.getAttribute("href"), rel: a.getAttribute("rel") || "", text: (a.textContent || "").trim().slice(0, 30) }))`);
  for (const l of links) {
    if (l.rel.includes("preconnect")) continue;
    report.links.checked++;
    const h = l.href;
    if (h.startsWith("#")) { const ok = await evaluate(`!!document.getElementById(${JSON.stringify(h.slice(1))})`); if (!ok) report.links.broken.push(`${pg || "index"}: ${h}`); }
    else if (h.startsWith("tel:")) { if (h !== "tel:+14174991819") report.links.broken.push(`${pg || "index"}: ${h}`); }
    else if (h.startsWith("mailto:")) { if (!h.startsWith("mailto:adam@sunflowerwebco.com")) report.links.broken.push(`${pg || "index"}: ${h}`); }
    else if (/^https?:/.test(h)) {
      if (!(h in report.links.external)) { try { const res = await fetch(h, { redirect: "follow" }); report.links.external[h] = res.status; } catch (e) { report.links.external[h] = "error " + e.message; } }
      if (report.links.external[h] !== 200 && !h.startsWith(CANONICAL)) report.links.broken.push(`${pg || "index"}: ${h} -> ${report.links.external[h]}`);
    } else {
      const u = new URL(h, new URL(pg, URL_)); const res = await fetch(u); if (res.status !== 200) report.links.broken.push(`${pg || "index"}: ${h} -> ${res.status}`);
    }
  }
}
if (report.links.broken.length) fails.push("broken links: " + report.links.broken.join("; "));

// Thanks and 404 pages at 375
await S("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, mobile: true, deviceScaleFactor: 2 });
for (const pg of ["thanks.html", "404.html"]) {
  await load(new URL(pg, URL_).href);
  const r = await evaluate(`({ noindex: document.querySelector('meta[name=robots]')?.content === "noindex", header: !!document.querySelector(".site-header .brand"), h1: document.querySelectorAll("h1").length,
    horizontalScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth, contrast: ${CONTRAST_FN}.fails.length })`);
  report[pg] = r;
  await shot(`${PREFIX}-${pg.replace(".html", "")}-375.png`, false);
  if (!r.noindex || !r.header || r.h1 !== 1 || r.horizontalScroll || r.contrast) fails.push(`${pg}: ${JSON.stringify(r)}`);
}

// Published files: what the site needs exists; nothing outside site/ is reachable
const status = async (p) => (await fetch(new URL(p, URL_))).status;
report.published = {};
for (const p of ["og-image.jpg", "favicon.svg", "favicon-32.png", "apple-touch-icon.png", "robots.txt", "sitemap.xml", "thanks.html", "404.html", "_headers"]) report.published[p] = await status(p);
for (const p of ["README.md", "tools/check-site.mjs", "screenshots/", "../README.md"]) report.published[p] = await status(p);
for (const [p, code] of Object.entries(report.published)) {
  const shouldExist = !/README|tools|screenshots/.test(p);
  if (shouldExist ? code !== 200 : code === 200) fails.push(`published ${p}: ${code}`);
}
const robots = await (await fetch(new URL("robots.txt", URL_))).text();
const sitemap = await (await fetch(new URL("sitemap.xml", URL_))).text();
report.robotsSitemap = { robotsPointsAtSitemap: robots.includes(CANONICAL + "sitemap.xml"), sitemapHasCanonical: sitemap.includes(`<loc>${CANONICAL}</loc>`), sitemapIsXml: sitemap.startsWith("<?xml") };
if (Object.values(report.robotsSitemap).some((v) => !v)) fails.push("robots/sitemap " + JSON.stringify(report.robotsSitemap));

// Colour-token pairs (css/styles.css :root)
const css = await (await fetch(new URL("css/styles.css", URL_))).text();
const tok = Object.fromEntries([...css.matchAll(/--(color-[\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
const L = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const CR = (a, b) => { const x = L(a), y = L(b); return +((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toFixed(2); };
const pairs = [["#ffffff", "color-ink", 4.5], ["#ffffff", "color-ink-2", 4.5], ["#ffffff", "color-ink-3", 4.5],
  ["color-ink", "color-accent", 4.5], ["color-ink", "color-accent-2", 4.5], ["color-ink", "color-accent-hover", 4.5], ["color-ink", "color-accent-soft", 4.5], ["color-ink", "color-sage-soft", 4.5],
  ["color-accent", "color-ink", 4.5], ["color-accent", "color-ink-2", 4.5], ["color-accent", "color-darkest", 4.5], ["color-accent-2", "color-ink", 4.5],
  ["color-sage", "color-ink", 4.5], ["color-sage", "color-ink-2", 4.5],
  ["color-on-dark", "color-ink", 4.5], ["color-on-dark-muted", "color-ink", 4.5], ["color-on-dark-muted", "color-ink-2", 4.5], ["color-on-dark-muted", "color-ink-3", 4.5], ["color-on-dark-muted", "color-darkest", 4.5],
  ["color-text", "color-bg", 4.5], ["color-text-muted", "color-bg", 4.5], ["color-text-muted", "color-tint", 4.5], ["color-text-muted", "color-surface", 4.5],
  ["color-brand", "color-bg", 4.5], ["color-brand", "color-tint", 4.5], ["color-brand", "color-surface", 4.5], ["color-brand", "color-sage-soft", 4.5],
  ["color-amber-text", "color-bg", 4.5], ["color-amber-text", "color-tint", 4.5], ["color-amber-text", "color-surface", 4.5], ["color-amber-text", "color-accent-soft", 4.5],
  ["color-input-border", "color-surface", 3], ["color-focus", "color-surface", 3], ["color-focus", "color-bg", 3], ["color-focus-on-dark", "color-ink", 3], ["color-error", "color-surface", 4.5],
  // documented as NOT allowed: gold as text on light (expected to fail; reported, not a check failure)
];
report.tokenContrast = pairs.map(([fg, bg, need]) => { const f = fg.startsWith("#") ? fg : tok[fg]; const ratio = CR(f, tok[bg]); return { pair: `${fg} on ${bg}`, ratio, need, pass: ratio >= need }; });
report.tokenContrast.filter((t) => !t.pass).forEach((t) => fails.push(`token contrast ${t.pair} ${t.ratio}`));
report.goldOnLightForReference = { "gold on white": CR(tok["color-accent"], "#ffffff"), "gold on bg": CR(tok["color-accent"], tok["color-bg"]), note: "never used as text or icons on light; the rendered-text pass would catch it" };

report.problems = problems;
if (problems.console.length || problems.exceptions.length || problems.failedRequests.length || problems.posts.length) fails.push("console errors, exceptions, failed requests or POSTs: " + JSON.stringify(problems));
report.fails = fails;
report.verdict = fails.length ? "FAIL" : "PASS";
writeFileSync(join(OUT, `${PREFIX}-report.json`), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ verdict: report.verdict, fails, links: { checked: report.links.checked, external: report.links.external },
  contrastChecked: Object.fromEntries(Object.entries(report.results).map(([k, v]) => [k, { checked: v.contrast.checked, lowest: v.contrast.lowest.slice(0, 3) }])),
  weight: Object.fromEntries(Object.entries(report.results).map(([k, v]) => [k, { first: v.firstLoadWeight.totalKB, all: v.afterScrollWeight.totalKB }])),
  focus: Object.fromEntries(Object.entries(report.results).map(([k, v]) => [k, v.focus.map((f) => f.stops)])) }, null, 2));
chrome.close(); server?.close();
process.exit(fails.length ? 1 : 0);
