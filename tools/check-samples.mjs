// Automated check for the sample sites under site/samples/ (no dependencies: Node 22+ and Chrome or Edge).
//
//   node tools/check-samples.mjs                serves site/ on 127.0.0.1 and checks every sample page
//   ONLY=bakery,plus node tools/check-samples.mjs   just those folders
//
// Every page (the gallery, 8 one-page samples, the 5-page Standard and 8-page Plus examples) at
// 320, 375x812, 768x1024 and 1280x800: horizontal scroll and header overflow, console errors and
// exceptions, failed requests, anything sent (any non-GET request), broken images, rendered text
// contrast (the same walker as check-site.mjs), tap targets of 44px or more, the smallest text.
// Once per page: one h1 and no skipped heading levels, landmarks, alt text, labelled form controls,
// noindex and the "Sample website" strip (sample pages), every link (anchors exist, internal
// files load), keyboard focus (real Tab presses at 375 and 1280: a visible ring and never hidden
// under the sticky header or the call bar), reduced motion, the mobile menu, the call bar, every
// demo form (blocked when empty, demo message when filled, nothing sent), the booking flow, and
// page weight after scrolling the whole page (fails over 1.5 MB).
// Full-page screenshots at 375 and 1280 go to screenshots/samples/. Exits 1 when anything fails.

import { mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { openChrome, serve, sleep } from "./chrome.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = process.env.OUT_DIR || join(ROOT, "screenshots", "samples");
mkdirSync(OUT, { recursive: true });
const SITE = process.env.SITE_DIR || join(ROOT, "site"); // SITE_DIR: check a copy (used to plant faults)
const SAMPLES = join(SITE, "samples");
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const MAX_BYTES = 1.5 * 1024 * 1024;

// The contrast walker is shared with check-site.mjs (one source of truth).
const siteCheck = readFileSync(join(ROOT, "tools", "check-site.mjs"), "utf8");
const cStart = siteCheck.indexOf("const CONTRAST_FN = `"), cEnd = siteCheck.indexOf("})()`;", cStart) + 6;
const CONTRAST_FN = new Function("return " + siteCheck.slice(cStart + "const CONTRAST_FN = ".length, cEnd))();

// Pages: the gallery, then every index.html / *.html under each sample folder
const pages = [{ folder: "gallery", path: "samples/", sample: false }];
for (const d of readdirSync(SAMPLES, { withFileTypes: true })) {
  if (!d.isDirectory() || ["assets", "thumbs"].includes(d.name)) continue;
  for (const f of readdirSync(join(SAMPLES, d.name)).filter((f) => f.endsWith(".html")).sort((a, b) => (a === "index.html" ? -1 : b === "index.html" ? 1 : a.localeCompare(b))))
    pages.push({ folder: d.name, path: `samples/${d.name}/${f === "index.html" ? "" : f}`, sample: true });
}
const todo = pages.filter((p) => !ONLY.length || ONLY.includes(p.folder));

const server = await serve(SITE);
const chrome = await openChrome(Number(process.env.CDP_PORT) || 9336);
const S = chrome.send, evaluate = chrome.evaluate;
const problems = { console: [], failedRequests: [], posts: [] };
const net = new Map();
const loadWaiters = [];
chrome.on((m) => {
  if (m.method === "Page.loadEventFired") loadWaiters.splice(0).forEach((r) => r());
  if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) problems.console.push(`${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description).join(" ")}`);
  if (m.method === "Runtime.exceptionThrown") problems.console.push("exception: " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === "Log.entryAdded" && ["error", "warning"].includes(m.params.entry.level)) problems.console.push(`log ${m.params.entry.level}: ${m.params.entry.text} ${m.params.entry.url || ""}`);
  if (m.method === "Network.loadingFailed" && !m.params.canceled) problems.failedRequests.push(m.params.errorText);
  if (m.method === "Network.responseReceived" && m.params.response.status >= 400) problems.failedRequests.push(`${m.params.response.status} ${m.params.response.url}`);
  if (m.method === "Network.requestWillBeSent" && m.params.request.method !== "GET") problems.posts.push(`${m.params.request.method} ${m.params.request.url}`);
  if (m.method === "Network.responseReceived") net.set(m.params.requestId, { url: m.params.response.url, type: m.params.type, bytes: 0 });
  if (m.method === "Network.loadingFinished" && net.has(m.params.requestId)) net.get(m.params.requestId).bytes = m.params.encodedDataLength;
});
await S("Runtime.enable"); await S("Log.enable"); await S("Network.enable"); await S("Page.enable");
await S("Network.setCacheDisabled", { cacheDisabled: true });

async function load(url) {
  const loaded = new Promise((r) => loadWaiters.push(r));
  await S("Page.navigate", { url });
  await Promise.race([loaded, sleep(15000)]);
  await evaluate("document.fonts.ready.then(() => true)");
  await sleep(300);
}
async function scrollThrough() {
  await evaluate(`(async () => { const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += Math.round(innerHeight * 0.6)) { scrollTo({ top: y, behavior: "instant" }); await new Promise(r => setTimeout(r, 110)); }
    scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }); await new Promise(r => setTimeout(r, 300));
    scrollTo({ top: 0, behavior: "instant" }); await new Promise(r => setTimeout(r, 800)); return true; })()`);
}
function weightKB() {
  const byUrl = new Map();
  for (const r of net.values()) if (!byUrl.has(r.url) || byUrl.get(r.url).bytes < r.bytes) byUrl.set(r.url, r);
  const all = [...byUrl.values()];
  const sum = (f) => all.filter(f).reduce((a, r) => a + r.bytes, 0);
  return { bytes: sum(() => true), totalKB: Math.round(sum(() => true) / 1024), imagesKB: Math.round(sum((r) => r.type === "Image") / 1024), fontsKB: Math.round(sum((r) => r.type === "Font") / 1024), requests: all.length };
}
async function key(k, code, keyCode, modifiers = 0) {
  await S("Input.dispatchKeyEvent", { type: "keyDown", key: k, code, windowsVirtualKeyCode: keyCode, modifiers });
  await S("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: keyCode, modifiers });
}
async function fullShot(file, metrics) {
  const h = await evaluate("document.documentElement.scrollHeight");
  await S("Emulation.setDeviceMetricsOverride", { ...metrics, height: Math.min(h, 16000), deviceScaleFactor: 1 });
  await sleep(700);
  const { data } = await S("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, file), Buffer.from(data, "base64"));
  await S("Emulation.setDeviceMetricsOverride", metrics);
  await sleep(300);
}

// Per-width layout facts, evaluated in the page
const LAYOUT_FN = `(() => {
  const de = document.documentElement, vw = de.clientWidth;
  const visible = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && !el.closest("[hidden], .visually-hidden, .hp-field"); };
  const header = document.querySelector(".header-inner");
  const overflowing = [...document.querySelectorAll("body *")].filter(el => { const r = el.getBoundingClientRect(); return r.width && (r.right > vw + 1 || r.left < -1) && getComputedStyle(el).position !== "fixed" && !el.closest(".visually-hidden, .skip-link, svg"); }).slice(0, 5).map(el => el.tagName.toLowerCase() + "." + (el.className && typeof el.className === "string" ? el.className.split(" ")[0] : ""));
  // tap targets: interactive things at least 44x44, except links inside a run of text (WCAG inline exception)
  const small = [];
  for (const el of document.querySelectorAll("a[href], button, input, select, textarea, summary")) {
    if (!visible(el) && !(el.matches("input[type=radio], input[type=checkbox]"))) continue;
    if (el.closest(".skip-link, [hidden]")) continue;
    let target = el;
    if (el.matches("input[type=radio], input[type=checkbox]")) { target = el.closest("label"); if (!target) { small.push("unlabelled " + el.name); continue; } }
    if (el.tagName === "A" && getComputedStyle(el).display === "inline") {
      const block = el.closest("p, li, dd, td, figcaption, span.demo-note");
      if (block && block.textContent.trim().length > el.textContent.trim().length + 3) continue;
    }
    const r = target.getBoundingClientRect();
    if (r.height < 43.5 || r.width < 43.5) small.push((el.textContent || el.name || el.tagName).trim().replace(/\\s+/g, " ").slice(0, 30) + " " + Math.round(r.width) + "x" + Math.round(r.height));
  }
  let minFont = 99, minFontText = "";
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const el = w.currentNode.parentElement; if (!w.currentNode.textContent.trim() || !el || !visible(el) || el.closest("svg")) continue; const f = parseFloat(getComputedStyle(el).fontSize); if (f < minFont) { minFont = f; minFontText = w.currentNode.textContent.trim().slice(0, 30); } }
  // icons that render far too big (an unsized <svg> inside a link becomes 300x150)
  const bigIcons = [...document.querySelectorAll("svg")].filter(s => visible(s) && !s.closest(".monogram") && (s.getBoundingClientRect().width > 64 || s.getBoundingClientRect().height > 64)).map(s => (s.closest("a, button, li, p, div")?.textContent || "").trim().replace(/\s+/g, " ").slice(0, 30) + " " + Math.round(s.getBoundingClientRect().width) + "x" + Math.round(s.getBoundingClientRect().height));
  // headings whose box runs into a button
  const overlaps = [];
  // (the fixed call bar floats over everything by design, so it is left out)
  const btns = [...document.querySelectorAll(".btn")].filter(b => visible(b) && !b.closest(".call-bar"));
  for (const h of document.querySelectorAll("h1, h2, h3")) { if (!visible(h)) continue; const a = h.getBoundingClientRect();
    for (const b of btns) { const r = b.getBoundingClientRect(); if (h.contains(b) || b.contains(h)) continue;
      const side = a.left < r.right - 1 && a.right > r.left + 1;
      // overlapping boxes, or a button starting less than 6px under the heading (descenders then sit on it)
      if (side && ((a.top < r.bottom - 1 && a.bottom > r.top + 1) || (r.top >= a.bottom - 1 && r.top - a.bottom < 6))) overlaps.push(h.textContent.trim().slice(0, 30) + " / " + b.textContent.trim().slice(0, 20)); } }
  return { horizontalScroll: de.scrollWidth > vw, headerOverflow: header ? header.scrollWidth > header.clientWidth + 1 : false, overflowing, smallTargets: small, minFont, minFontText, bigIcons, overlaps };
})()`;

// Once-per-page structure facts
const STRUCT_FN = `(() => {
  const hs = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].map(h => +h.tagName[1]);
  const skips = []; for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) skips.push("h" + hs[i - 1] + "->h" + hs[i]);
  const controls = [...document.querySelectorAll("input, select, textarea")].filter(c => c.type !== "hidden");
  const unlabelled = controls.filter(c => {
    if (c.type === "radio" || c.type === "checkbox") return !c.closest("label") || !c.closest("fieldset")?.querySelector("legend");
    return !(c.labels && c.labels.length) && !c.getAttribute("aria-label") && !c.getAttribute("aria-labelledby");
  }).map(c => c.name || c.id);
  const imgs = [...document.querySelectorAll("img")];
  const strip = document.querySelector(".sample-strip");
  return {
    h1: hs.filter(h => h === 1).length, headingSkips: skips,
    landmarks: { header: !!document.querySelector("header"), nav: !!document.querySelector("nav"), main: document.querySelectorAll("main").length === 1, footer: !!document.querySelector("footer") },
    formsThatCouldSend: [...document.querySelectorAll("form")].filter(f => f.getAttribute("method") !== "dialog" || !f.hasAttribute("data-demo") || f.hasAttribute("action") || f.hasAttribute("data-netlify")).map(f => f.id || "(no id)"),
    imagesMissingAlt: imgs.filter(i => !i.hasAttribute("alt")).map(i => i.src.split("/").pop()),
    contentImagesEmptyAlt: imgs.filter(i => i.getAttribute("alt") === "" && !i.closest(".scard, .brand")).map(i => i.src.split("/").pop()),
    unlabelled,
    robots: document.querySelector('meta[name=robots]')?.content || "",
    strip: strip ? { text: strip.textContent.replace(/\\s+/g, " ").trim(), link: !!strip.querySelector('a[href="https://sunflowerwebco.com"]') } : null,
    lang: document.documentElement.lang, title: document.title,
    ids: (() => { const seen = {}, dup = []; document.querySelectorAll("[id]").forEach(e => { if (seen[e.id]) dup.push(e.id); seen[e.id] = 1; }); return dup; })(),
    links: [...document.querySelectorAll("a[href]")].map(a => a.getAttribute("href")),
  };
})()`;

async function focusTest() {
  await evaluate(`(() => { const st = document.createElement("style"); st.id = "__noSmooth"; st.textContent = "html { scroll-behavior: auto !important }"; document.head.append(st);
    scrollTo({ top: 0, behavior: "instant" }); document.activeElement && document.activeElement.blur(); return true; })()`);
  await sleep(300);
  const stops = []; let first = null;
  for (let i = 0; i < 160; i++) {
    await key("Tab", "Tab", 9);
    await sleep(70);
    const r = await evaluate(`(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return { done: true };
      if (!el.dataset.__fid) el.dataset.__fid = String(Math.random());
      const target = el.matches("input[type=radio], input[type=checkbox]") ? el.closest("label") || el : el;
      const cs = getComputedStyle(el), ts = getComputedStyle(target);
      const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2) || (ts.outlineStyle !== "none" && parseFloat(ts.outlineWidth) >= 2) || (el.closest(".scard") && getComputedStyle(el.closest(".scard")).outlineStyle !== "none");
      const boxes = [...target.getClientRects()].filter(b => b.width > 1 && b.height > 1);
      let seen = 0, total = 0; const by = new Set();
      for (const b of boxes) for (const fx of [0.15, 0.5, 0.85]) for (const fy of [0.2, 0.5, 0.8]) {
        total++; const x = b.left + b.width * fx, y = b.top + b.height * fy;
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) { by.add("off screen"); continue; }
        const hit = document.elementFromPoint(x, y);
        if (hit && (hit === target || target.contains(hit) || hit.contains(target))) seen++;
        else if (hit) { const c = hit.closest(".site-header, .call-bar"); by.add(c ? c.className.split(" ")[0] : hit.tagName.toLowerCase()); }
      }
      return { id: el.dataset.__fid, name: el.tagName.toLowerCase() + ": " + (el.getAttribute("aria-label") || el.textContent || el.name || "").trim().replace(/\\s+/g, " ").slice(0, 30), seen, total, by: [...by], ring };
    })()`);
    if (r.done || first === r.id) break;
    if (!first) first = r.id;
    stops.push(r);
  }
  await evaluate(`document.getElementById("__noSmooth")?.remove(); true`);
  const hidden = stops.filter((s) => s.seen < s.total && !(s.by.length === 1 && s.by[0] === "off screen" && s.seen > 0));
  return { stops: stops.length, hidden: hidden.map((s) => `${s.name} (${s.seen}/${s.total}, ${s.by.join(", ")})`), noRing: stops.filter((s) => !s.ring).map((s) => s.name) };
}

const VIEWPORTS = [
  { name: "320", width: 320, height: 640, mobile: true, deviceScaleFactor: 2 },
  { name: "375", width: 375, height: 812, mobile: true, deviceScaleFactor: 2 },
  { name: "768", width: 768, height: 1024, mobile: true, deviceScaleFactor: 2 },
  { name: "1280", width: 1280, height: 800, mobile: false, deviceScaleFactor: 1 },
];
const report = { pages: {} };
const fails = [];
const linkCache = new Map();

for (const pg of todo) {
  const url = server.url + pg.path;
  const label = pg.path.replace(/^samples\//, "") || "gallery";
  const shotName = (pg.folder === "gallery" ? "gallery" : pg.path.replace(/^samples\//, "").replace(/\/$/, "").replace(/\//g, "-").replace(/\.html$/, "").replace(/-$/, "")) || "gallery";
  const R = (report.pages[label] = { widths: {} });
  const F = (msg) => fails.push(`${label}: ${msg}`);

  for (const vp of VIEWPORTS) {
    const { name, ...metrics } = vp;
    await S("Emulation.setDeviceMetricsOverride", metrics);
    await S("Emulation.setTouchEmulationEnabled", { enabled: vp.mobile });
    await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
    problems.console.length = 0; problems.failedRequests.length = 0; problems.posts.length = 0; net.clear();
    await load(url);
    const w = {};
    if (name === "375" && pg.sample) {
      w.callBar = await evaluate(`(() => { const bar = document.querySelector(".call-bar"); if (!bar) return { present: false };
        const ctas = document.querySelector(".hero-ctas"); const shown = () => getComputedStyle(bar).visibility === "visible" && getComputedStyle(bar).display !== "none";
        const first = shown(); const bb = bar.getBoundingClientRect();
        const covers = first && ctas ? [...ctas.querySelectorAll(".btn")].some(b => { const r = b.getBoundingClientRect(); return r.bottom > bb.top && r.top < bb.bottom; }) : false;
        return { present: true, shownFirst: first, coversHeroButton: covers }; })()`);
      await evaluate(`scrollTo({ top: Math.min(1400, document.documentElement.scrollHeight - innerHeight), behavior: "instant" }); true`);
      await sleep(600);
      w.callBar.shownAfterScroll = await evaluate(`(() => { const b = document.querySelector(".call-bar"); return !!b && getComputedStyle(b).visibility === "visible"; })()`);
      if (!w.callBar.present || w.callBar.coversHeroButton || !w.callBar.shownAfterScroll) F(`375: call bar ${JSON.stringify(w.callBar)}`);
      await evaluate(`scrollTo({ top: 0, behavior: "instant" }); true`);
    }
    await scrollThrough();
    await sleep(500);
    w.weight = weightKB();
    w.layout = await evaluate(LAYOUT_FN);
    w.contrast = await evaluate(CONTRAST_FN);
    w.brokenImages = await evaluate(`[...document.querySelectorAll("img")].filter(i => !i.complete || !i.naturalWidth).map(i => i.currentSrc || i.src)`);
    if (w.layout.horizontalScroll) F(`${name}: horizontal scroll (${w.layout.overflowing.join(", ")})`);
    if (w.layout.headerOverflow) F(`${name}: header content overflows`);
    if (w.layout.smallTargets.length) F(`${name}: tap targets under 44px: ${w.layout.smallTargets.slice(0, 6).join("; ")}`);
    if (w.layout.minFont < 12) F(`${name}: text under 12px ("${w.layout.minFontText}")`);
    if (w.layout.bigIcons.length) F(`${name}: oversized icons: ${w.layout.bigIcons.slice(0, 4).join("; ")}`);
    if (w.layout.overlaps.length) F(`${name}: heading overlaps a button: ${w.layout.overlaps.slice(0, 3).join("; ")}`);
    w.contrast.fails.forEach((c) => F(`${name}: contrast "${c.text}" (${c.cls}) ${c.ratio} < ${c.need} on ${c.bg}`));
    if (w.brokenImages.length) F(`${name}: broken images ${w.brokenImages.join(", ")}`);
    if (problems.console.length) F(`${name}: console ${problems.console.join(" | ")}`);
    if (problems.failedRequests.length) F(`${name}: failed requests ${problems.failedRequests.join(", ")}`);
    if (w.weight.bytes > MAX_BYTES) F(`${name}: page weight ${w.weight.totalKB} KB over 1.5 MB`);

    if (name === "375" || name === "1280") {
      w.focus = await focusTest();
      if (w.focus.hidden.length) F(`${name}: focus hidden: ${w.focus.hidden.slice(0, 4).join("; ")}`);
      if (w.focus.noRing.length) F(`${name}: focus without a visible ring: ${w.focus.noRing.slice(0, 4).join("; ")}`);
      await evaluate(`document.activeElement && document.activeElement.blur(); scrollTo({ top: 0, behavior: "instant" }); true`);
      await sleep(300);
      await fullShot(`${shotName}-${name}.png`, metrics);
      w.screenshot = `screenshots/samples/${shotName}-${name}.png`;
    }
    delete w.contrast.lowest;
    R.widths[name] = w;
  }

  // ----- once per page (at 375) -----
  await S("Emulation.setDeviceMetricsOverride", VIEWPORTS[1]);
  await S("Emulation.setTouchEmulationEnabled", { enabled: true });
  await load(url);
  const st = await evaluate(STRUCT_FN);
  R.structure = { ...st, links: st.links.length };
  if (st.h1 !== 1) F(`${st.h1} h1 elements`);
  if (st.headingSkips.length) F(`heading levels skipped: ${st.headingSkips.join(", ")}`);
  if (Object.values(st.landmarks).some((v) => !v)) F(`landmarks ${JSON.stringify(st.landmarks)}`);
  if (st.formsThatCouldSend.length) F(`forms that could send (need method="dialog" + data-demo, no action): ${st.formsThatCouldSend.join(", ")}`);
  if (st.imagesMissingAlt.length) F(`images without alt: ${st.imagesMissingAlt.join(", ")}`);
  if (pg.sample && st.contentImagesEmptyAlt.length) F(`content images with empty alt: ${st.contentImagesEmptyAlt.join(", ")}`);
  if (st.unlabelled.length) F(`unlabelled form controls: ${st.unlabelled.join(", ")}`);
  if (st.ids.length) F(`duplicate ids: ${st.ids.join(", ")}`);
  if (pg.sample) {
    if (st.robots !== "noindex") F(`robots meta is "${st.robots}", expected "noindex"`);
    if (!st.strip || !st.strip.link || !/Sample website — fictional business\. Built by Sunflower Web Co\./.test(st.strip.text)) F(`sample strip missing or wrong: ${JSON.stringify(st.strip)}`);
  } else if (st.robots.includes("noindex")) F("gallery must be indexable");

  // links
  const broken = [];
  for (const h of st.links) {
    if (h.startsWith("#")) { if (h.length > 1 && !(await evaluate(`!!document.getElementById(${JSON.stringify(h.slice(1))})`))) broken.push(h); continue; }
    if (/^(tel|mailto):/.test(h)) { if (h.startsWith("tel:") && !/^tel:\+1(91355501\d\d|4174991819)$/.test(h)) broken.push(h); continue; }
    const u = new URL(h, url);
    const key = u.href.split("#")[0];
    if (!linkCache.has(key)) { try { linkCache.set(key, (await fetch(key, { redirect: "follow" })).status); } catch (e) { linkCache.set(key, "error " + e.message); } }
    if (linkCache.get(key) !== 200) broken.push(`${h} -> ${linkCache.get(key)}`);
    if (u.hash && u.origin === new URL(url).origin && u.pathname !== new URL(url).pathname) {
      const html = await (await fetch(key)).text();
      if (!html.includes(`id="${u.hash.slice(1)}"`)) broken.push(`${h} (no such id)`);
    }
  }
  if (broken.length) F(`broken links: ${broken.join("; ")}`);

  if (pg.sample) {
    // reduced motion: nothing hidden waiting for an animation, no smooth scroll
    await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await load(url);
    R.reducedMotion = await evaluate(`(() => ({ hiddenReveals: [...document.querySelectorAll(".reveal")].filter(e => getComputedStyle(e).opacity !== "1").length,
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      transitions: [...document.querySelectorAll(".btn, .call-bar, .reveal")].filter(e => parseFloat(getComputedStyle(e).transitionDuration) > 0).length }))()`);
    if (R.reducedMotion.hiddenReveals || R.reducedMotion.scrollBehavior !== "auto" || R.reducedMotion.transitions) F(`reduced motion ${JSON.stringify(R.reducedMotion)}`);
    await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });

    // mobile menu
    await load(url);
    R.menu = await evaluate(`(async () => { const t = document.querySelector(".nav-toggle"), n = document.getElementById("site-nav");
      const before = getComputedStyle(n).display; t.click(); await new Promise(r => setTimeout(r, 100));
      const open = getComputedStyle(n).display !== "none" && t.getAttribute("aria-expanded") === "true";
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); await new Promise(r => setTimeout(r, 100));
      return { hiddenAtStart: before === "none", opens: open, escCloses: getComputedStyle(n).display === "none" && document.activeElement === t }; })()`);
    if (Object.values(R.menu).some((v) => !v)) F(`mobile menu ${JSON.stringify(R.menu)}`);

    // demo forms
    problems.posts.length = 0;
    R.forms = await evaluate(`(async () => {
      const wait = (ms) => new Promise(r => setTimeout(r, ms));
      const fill = (scope) => {
        for (const el of scope.querySelectorAll("input, select, textarea")) {
          if (el.closest("[hidden]")) continue;
          if (el.type === "radio") { const g = [...scope.querySelectorAll('input[name="' + el.name + '"]')].filter(x => !x.disabled && !x.closest("[hidden]")); if (g.length && !g.some(x => x.checked)) g[0].checked = true; continue; }
          if (el.type === "checkbox") { el.checked = true; continue; }
          if (el.tagName === "SELECT") { el.value = el.options[1].value; continue; }
          if (el.type === "email") el.value = "test@example.com";
          else if (el.type === "tel") el.value = "9135550100";
          else if (el.type === "date") { const d = new Date(); d.setDate(d.getDate() + 8); while (d.getDay() !== 3) d.setDate(d.getDate() + 1); el.value = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }
          else if (!el.value) el.value = "Test Person";
        }
      };
      const out = [];
      for (const form of document.querySelectorAll("form")) {
        const r = { id: form.id };
        // a form that could really submit is never fired (it would leave the page); the structure check fails it
        if (form.getAttribute("method") !== "dialog" || !form.hasAttribute("data-demo")) { r.safeToSubmit = false; out.push(r); continue; }
        if (form.hasAttribute("data-steps")) {
          const steps = [...form.querySelectorAll(".step")];
          const vis = () => steps.findIndex(s => !s.hidden);
          r.startsAtStep1 = vis() === 0 && steps.filter(s => !s.hidden).length === 1;
          form.querySelector(".step:not([hidden]) [data-next]").click(); await wait(80);
          r.blockedWhenEmpty = vis() === 0;
          for (let i = 0; i < 2; i++) { fill(steps[vis()]); steps[vis()].querySelector("[data-next]").click(); await wait(80); }
          r.reachedDetails = vis() === 2;
          fill(steps[2]); form.requestSubmit(); await wait(150);
          const done = form.querySelector(".step--done");
          r.confirmed = !done.hidden && /Test/.test(done.textContent) && document.activeElement === done.querySelector("h2");
          r.summaryFilled = [...done.querySelectorAll("[data-s]")].every(d => d.textContent.trim() && d.textContent.trim() !== "-");
        } else {
          const status = document.getElementById(form.dataset.status);
          if (!status) { r.hasDemoMessage = false; out.push(r); continue; }
          form.requestSubmit(); await wait(80);
          r.blockedWhenEmpty = status.hidden;
          fill(form); form.requestSubmit(); await wait(150);
          r.demoMessage = !status.hidden && document.activeElement === status && /demo form/i.test(status.textContent);
          r.resetAfter = [...form.querySelectorAll("input[type=text], input[type=tel]")].every(i => !i.value);
        }
        out.push(r);
      }
      return out;
    })()`);
    await sleep(400);
    // date rules: the earliest day uses the visitor's local date; the booking demo refuses closed days and hours
    await load(url);
    R.dates = await evaluate(`(async () => {
      const wait = (ms) => new Promise(r => setTimeout(r, ms));
      const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      const plus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
      const out = {};
      for (const el of document.querySelectorAll("input[type=date]")) {
        const lead = el.dataset.leadDays; out[el.id] = { leadDays: lead || null, minIsLocal: lead ? el.min === iso(plus(+lead)) : false };
      }
      const form = document.querySelector("form[data-steps]");
      if (form) {
        const date = form.querySelector("[name=date]");
        const setDay = (dow) => { const d = plus(8); while (d.getDay() !== dow) d.setDate(d.getDate() + 1); date.value = iso(d); date.dispatchEvent(new Event("input", { bubbles: true })); };
        const openTimes = () => [...form.querySelectorAll("[name=time]")].filter(r => !r.disabled && !r.closest("label").hidden).map(r => r.value);
        setDay(1); out.mondayRefused = !date.checkValidity() && openTimes().length === 0;
        setDay(0); out.sundayRefused = !date.checkValidity();
        setDay(6); const sat = openTimes(); out.saturdayNoEvening = !sat.includes("7:00 pm") && !sat.includes("6:00 pm") && !sat.includes("4:30 pm") && sat.length > 0;
        setDay(3); const wed = openTimes(); out.wednesdayNoNine = !wed.includes("9:00 am") && wed.includes("7:00 pm");
      }
      return out;
    })()`);
    for (const [k, v] of Object.entries(R.dates)) {
      if (typeof v === "object" && v.leadDays && !v.minIsLocal) F(`date field ${k}: min is not local today + ${v.leadDays}`);
      if (typeof v === "boolean" && !v) F(`booking demo: ${k} failed`);
    }
    R.forms.forEach((f) => { if (Object.entries(f).some(([k, v]) => k !== "id" && v !== true)) F(`form ${JSON.stringify(f)}`); });
    if (problems.posts.length) F(`something was sent: ${problems.posts.join(", ")}`);
  }
  const ok = !fails.some((f) => f.startsWith(label + ":"));
  fails.filter((f) => f.startsWith(label + ":")).forEach((f) => console.log("   - " + f));
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}  ${["320", "375", "768", "1280"].map((n) => `${n}:${R.widths[n].weight.totalKB}KB`).join(" ")}`);
}

// What gets published is everything in site/: only web files, no originals, notes or tools
const ALLOWED = /\.(html|css|js|jpg|webp|png|svg|xml|txt)$|(^|\/)_headers$/;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name).slice(SITE.length + 1).replace(/\\/g, "/")]);
report.publishedOddFiles = walk(SITE).filter((f) => !ALLOWED.test(f) || /originals|\.md$|tools\//i.test(f));
if (report.publishedOddFiles.length) fails.push("site/ holds files that should not be published: " + report.publishedOddFiles.join(", "));

report.weights = Object.fromEntries(Object.entries(report.pages).map(([k, v]) => [k, { "375": v.widths["375"].weight.totalKB, "1280": v.widths["1280"].weight.totalKB, maxKB: Math.max(...Object.values(v.widths).map((w) => w.weight.totalKB)) }]));
report.verdict = fails.length ? "FAIL" : "PASS";
report.fails = fails;
writeFileSync(join(OUT, "check-samples-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ weights: report.weights, verdict: report.verdict, fails }, null, 2));
chrome.close(); server.close();
process.exit(fails.length ? 1 : 0);
