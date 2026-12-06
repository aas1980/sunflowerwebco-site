// Shared building blocks for the trade sample pages (site/samples/).
// The pages are plain static HTML; this only saves typing the same header,
// footer, strip, form plumbing and <picture> markup 21 times.
import { JOBS } from "../make-sample-images.mjs";

export const esc = (s) => String(s).replace(/&(?![a-z#0-9]+;)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const attr = (s) => esc(s).replace(/"/g, "&quot;");

// Icons used across samples: 24px grid, stroke icons inherit currentColor.
const S = (d, extra = "") => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
export const ICONS = {
  phone: `<path d="M5 3.5h3.2l1.6 4.2-2.1 1.4a11.5 11.5 0 0 0 7.2 7.2l1.4-2.1 4.2 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5Z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>`,
  check: `<path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  star: `<path fill="currentColor" d="m12 2.8 2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 17l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.7Z"/>`,
  pin: S("M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21Z") + `<circle cx="12" cy="9.8" r="2.3" fill="none" stroke="currentColor" stroke-width="1.75"/>`,
  clock: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.75"/>` + S("M12 7.5V12l3 2"),
  mail: `<rect x="3.5" y="5.5" width="17" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.75"/>` + S("m4 6.5 8 6 8-6"),
  menu: S("M4 7h16M4 12h16M4 17h16"),
  shield: S("M12 3 5 6v5.5c0 4.3 3 7.7 7 9.5 4-1.8 7-5.2 7-9.5V6Z") + S("m9 12 2.2 2.2L15.5 10"),
  arrow: S("M5 12h14m-5-5 5 5-5 5"),
  info: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.75"/>` + S("M12 11v5.5M12 7.8v.2"),
  calendar: `<rect x="3.5" y="5" width="17" height="15" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.75"/>` + S("M3.5 9.5h17M8 3v4M16 3v4"),
  spark: S("M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"),
  home: S("M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5Z"),
  wrench: S("M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 0-5-5l2.5 2.5-.5 2-2 .5Z"),
  drop: S("M12 3.5s-6 6.6-6 10.8a6 6 0 0 0 12 0C18 10.1 12 3.5 12 3.5Z"),
  leaf: S("M5 19c0-8 5-13 14-14-1 9-6 14-14 14Zm0 0 7-7"),
  bolt: S("M13 3 5 13.5h6L10 21l8-10.5h-6Z"),
  scale: S("M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0Zm14 0-2.5 6a3 3 0 0 0 5 0ZM12 4l-7 4m7-4 7 4"),
  doc: S("M7 3.5h7l4 4v13H7Z") + S("M14 3.5v4h4M9.5 12h6M9.5 15.5h6"),
  heart: S("M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z"),
  cake: S("M4.5 20.5h15v-8h-15ZM4.5 15.5c2 1.5 3.5 1.5 5 0s3.5-1.5 5 0 3.5 1.5 5 0M12 12.5v-3M12 6.5v.2"),
  bottle: S("M10 3h4v4.5l1.5 2.5v10.5h-7V10L10 7.5Z") + S("M8.5 13.5h7"),
  glass: S("M7 3.5h10l-1 6a4 4 0 0 1-8 0ZM12 13.5v7M8.5 20.5h7"),
  gift: S("M4 10h16v4H4ZM5.5 14v6.5h13V14M12 10v10.5M12 10s-4.5-.5-4.5-3a1.8 1.8 0 0 1 3.5-.5L12 10l1-3.5a1.8 1.8 0 0 1 3.5.5c0 2.5-4.5 3-4.5 3"),
  scissors: `<circle cx="6.5" cy="17.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="17.5" cy="17.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.75"/>` + S("M8.3 15.7 18 4M15.7 15.7 6 4"),
  external: S("M14 4h6v6M20 4l-9 9M18 14v5.5a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-13a.5.5 0 0 1 .5-.5H10"),
};
export const icon = (name, cls = "") => `<svg${cls ? ` class="${cls}"` : ""} aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
const sprite = (logo) => `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
${Object.entries(ICONS).map(([k, v]) => `  <symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("\n")}
  <symbol id="i-logo" viewBox="0 0 40 40">${logo}</symbol>
</svg>`;

const jobOf = (folder, name) => {
  const j = JOBS.find((x) => x[0] === folder && x[1] === name);
  if (!j) throw new Error(`no image job ${folder}/${name}`);
  return { ratio: j[3], widths: j[7] };
};
// <picture> with WebP first and a JPG fallback, explicit width/height (no layout shift)
export function pic(folder, name, alt, { sizes = "(min-width: 1000px) 360px, (min-width: 640px) 50vw, 100vw", eager = false, cls = "" } = {}) {
  const { ratio, widths } = jobOf(folder, name);
  const set = (ext) => widths.map((w) => `images/${name}-${w}.${ext} ${w}w`).join(", ");
  const w = widths[widths.length > 2 ? 1 : 0], h = Math.round(w / ratio);
  return `<picture${cls ? ` class="${cls}"` : ""}>
            <source type="image/webp" srcset="${set("webp")}" sizes="${sizes}">
            <img src="images/${name}-${w}.jpg" srcset="${set("jpg")}" sizes="${sizes}" width="${w}" height="${h}" alt="${attr(alt)}"${eager ? ` fetchpriority="high" decoding="async"` : ` loading="lazy" decoding="async"`}>
          </picture>`;
}
export function preload(folder, name, sizes) {
  const { widths } = jobOf(folder, name);
  return `<link rel="preload" as="image" type="image/webp" fetchpriority="high" imagesrcset="${widths.map((w) => `images/${name}-${w}.webp ${w}w`).join(", ")}" imagesizes="${sizes}">`;
}

export const stars = (n = 5) => `<p class="stars" role="img" aria-label="${n} out of 5 stars (sample)">${icon("star").repeat(n)}</p>`;
export function reviews(list, note = "Sample reviews written for this demo. They are not from real customers.") {
  return `<div class="reviews">
${list.map(([quote, who]) => `          <figure class="review reveal">
            ${stars()}
            <blockquote><p>${quote}</p></blockquote>
            <figcaption>${who} <span class="sample-tag">Sample</span></figcaption>
          </figure>`).join("\n")}
        </div>
        <p class="note reviews-note">${note}</p>`;
}

// Form fields
export const req = `<span class="req" aria-hidden="true">*</span>`;
export function field(id, label, control, { required = false, hint = "" } = {}) {
  const hintId = hint ? `${id}-hint` : "";
  const ctl = control.replace("@CTRL", `id="${id}"${required ? " required" : ""}${hintId ? ` aria-describedby="${hintId}"` : ""}`);
  return `<div class="field">
              <label for="${id}">${label}${required ? " " + req : ""}</label>
              ${ctl}${hint ? `\n              <p class="hint" id="${hintId}">${hint}</p>` : ""}
            </div>`;
}
export const input = (name, type = "text", extra = "") => `<input @CTRL name="${name}" type="${type}"${extra ? " " + extra : ""}>`;
export const select = (name, options, first = "Choose one") => `<select @CTRL name="${name}">
                <option value="">${first}</option>
${options.map((o) => `                <option>${o}</option>`).join("\n")}
              </select>`;
export const textarea = (name, extra = "") => `<textarea @CTRL name="${name}"${extra ? " " + extra : ""}></textarea>`;
export function choices(name, legend, options, { type = "radio", required = false, cols = 2, idp = name } = {}) {
  return `<fieldset class="field">
              <legend>${legend}${required ? " " + req : ""}</legend>
              <div class="choices${cols === 2 ? " choices--2" : ""}">
${options.map((o, i) => `                <label class="choice"><input type="${type}" name="${name}" value="${attr(o)}"${required && type === "radio" && i === 0 ? " required" : ""}> ${o}</label>`).join("\n")}
              </div>
            </fieldset>`;
}
export const nameField = (p) => field(`${p}-name`, "Your name", input("name", "text", `autocomplete="name"`), { required: true });
export const phoneField = (p, hint = "") => field(`${p}-phone`, "Phone", input("phone", "tel", `autocomplete="tel" inputmode="tel"`), { required: true, hint });
export const emailField = (p, required = false) => field(`${p}-email`, "Email", input("email", "email", `autocomplete="email"`), { required });

export function demoForm({ id, title, intro = "", fields, submit, status = "On a real site this would go straight to the owner by email and text. On this sample, nothing was sent or stored.", heading = "h3" }) {
  return `<div class="form-card on-light">
          <${heading} id="${id}-title">${title}</${heading}>
          ${intro ? `<p class="muted">${intro}</p>` : ""}
          <!-- DEMO: data-demo stops this form sending anything (method="dialog" also means it cannot submit anywhere without JavaScript). -->
          <form id="${id}" class="form-grid" method="dialog" data-demo="true" data-status="${id}-status" aria-labelledby="${id}-title">
            <p class="hint">Fields marked ${req}<span class="visually-hidden">with an asterisk</span> are required.</p>
            ${fields.join("\n            ")}
            <button class="btn btn--accent btn--lg btn--block" type="submit">${submit}</button>
            <p class="demo-note">${icon("info")}<span>Demo form: nothing you type here is sent or stored.</span></p>
          </form>
          <div class="form-status" id="${id}-status" tabindex="-1" hidden>
            <h3>Thanks! This is a demo form.</h3>
            <p>${status}</p>
          </div>
        </div>`;
}

export function hoursTable(rows, caption = "Hours") {
  return `<table class="hours">
            <caption class="visually-hidden">${caption}</caption>
            <tbody>
${rows.map(([d, t]) => `              <tr><th scope="row">${d}</th><td>${t}</td></tr>`).join("\n")}
            </tbody>
          </table>`;
}

const STRIP = `<aside class="sample-strip" aria-label="Sample notice">
    <div class="container">
      <p>Sample website &mdash; fictional business. Built by <a href="https://sunflowerwebco.com">Sunflower Web Co.</a> <span aria-hidden="true">&middot;</span> <a href="/samples/">See all samples</a></p>
    </div>
  </aside>`;

// A whole page. `b` is the business, `o` the page.
export function page(b, o) {
  const nav = o.nav || b.nav;
  const current = o.current || "";
  const fontsHref = b.fonts;
  const favicon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${b.logo}</svg>`)}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script>document.documentElement.classList.add("js");</script>
  <title>${o.title}</title>
  <meta name="description" content="${attr(o.description)}">
  <!-- Sample site for a fictional business: kept out of search results. -->
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="${b.themeColor}">
  <link rel="icon" href="${favicon}" type="image/svg+xml">
  ${o.preload || ""}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${fontsHref}">
  <link rel="stylesheet" href="/samples/assets/samples.css">
  <link rel="stylesheet" href="/samples/assets/${b.theme}.css">
</head>
<body id="top"${o.bodyClass ? ` class="${o.bodyClass}"` : ""}>
  ${sprite(b.logo)}

  <a class="skip-link" href="#main">Skip to main content</a>

  ${STRIP}
${o.beforeHeader || ""}
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${b.home || "#top"}"${current === "home" ? ` aria-current="page"` : ""}>
        ${icon("logo")}
        <span>${b.name}<small>${b.sub}</small></span>
      </a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">${icon("menu")} Menu</button>
      <nav id="site-nav" class="site-nav" aria-label="Main">
        <ul>
${nav.map(([href, label, key]) => `          <li><a href="${href}"${key && key === current ? ` aria-current="page"` : ""}>${label}</a></li>`).join("\n")}
        </ul>
      </nav>
      ${b.headerCta || `<a class="btn btn--accent header-call" href="tel:${b.tel}">${icon("phone")} ${b.phone}</a>`}
    </div>
  </header>

  <main id="main">
${o.main}
  </main>

  <footer class="site-footer on-dark">
    <div class="container">
      <div class="footer-grid">
        <div>
          <p class="footer-name">${b.name}</p>
          <p>${b.footerAbout}</p>
          <a class="footer-phone" href="tel:${b.tel}">${icon("phone")} ${b.phone}</a>
        </div>
        <div>
          <h2>Hours</h2>
          ${hoursTable(b.hours)}
        </div>
        <div>
          <h2>${b.footerLinksTitle || "On this site"}</h2>
          <ul>
${(b.footerLinks || nav).map(([href, label]) => `            <li><a href="${href}">${label}</a></li>`).join("\n")}
          </ul>
        </div>
      </div>
      <div class="footer-legal">
${(b.legal || []).map((l) => `        <p>${l}</p>`).join("\n")}
        <p>&copy; <span id="year">2026</span> ${b.name}${b.name.endsWith(".") ? "" : "."} A fictional business: this is a sample website built by <a href="https://sunflowerwebco.com">Sunflower Web Co.</a> Photos are Unsplash stock images. Email for this demo: <a href="mailto:hello@example.com">hello@example.com</a>.</p>
      </div>
    </div>
  </footer>

  <div class="call-bar" role="region" aria-label="Quick contact">
    <a class="btn btn--accent" href="tel:${b.tel}">${icon("phone")} Call now</a>
    <a class="btn btn--outline" href="${o.barHref || b.barHref}">${o.barLabel || b.barLabel}</a>
  </div>

  <script src="/samples/assets/samples.js" defer></script>
</body>
</html>
`;
}
