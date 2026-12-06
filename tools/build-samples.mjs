// Builds the trade sample pages and the samples gallery into site/samples/.
//   node tools/build-samples.mjs
// The output is plain static HTML (no build step is needed to publish it); this
// script only exists so 22 pages share one header, footer, strip and form pattern.
// Sources: tools/samples-src/*.mjs. Styles and script: site/samples/assets/ (hand-written).
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { cleaning, handyman, pressure, tree } from "./samples-src/one-pagers-a.mjs";
import { liquor, law, bakery, salon } from "./samples-src/one-pagers-b.mjs";
import { standardPages, plusPages } from "./samples-src/multi.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "site", "samples");
const write = (rel, html) => { const f = join(OUT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); console.log("wrote samples/" + rel, Math.round(html.length / 1024) + " KB"); };

// The 9 trade samples (Starter tier), in gallery order. Lawn lives on its own Netlify site.
export const TRADES = [
  { slug: "cleaning", trade: "House cleaning", name: "Brightwell Home Cleaning", city: "Overland Park", look: "Airy mint and deep teal, soft rounded shapes", build: cleaning },
  { slug: "handyman", trade: "Handyman", name: "Fernside Handyman Co.", city: "Olathe", look: "Workshop charcoal and safety orange, bold caps", build: handyman },
  { slug: "pressure-washing", trade: "Pressure washing &amp; deck restoration", name: "Blue Line Exterior Wash", city: "Lenexa", look: "Crisp navy and aqua with a diagonal edge", build: pressure },
  { slug: "tree-care", trade: "Tree care", name: "Hedgerow Tree Care", city: "Shawnee", look: "Forest green and ochre, a 24/7 storm line", build: tree },
  { slug: "lawn", trade: "Lawn care", name: "Maple &amp; Main Lawn Care", city: "Lenexa", look: "Deep green and gold, before/after sliders", href: "https://maple-main-sample.netlify.app", external: true },
  { slug: "liquor-store", trade: "Wine &amp; spirits store", name: "Cask &amp; Cork", city: "Leawood", look: "Dark and warm with brass accents, weekly specials", build: liquor },
  { slug: "law-office", trade: "Law office", name: "Linden Row Law", city: "Overland Park", look: "Formal navy and parchment, a thin gold rule", build: law },
  { slug: "bakery", trade: "Bakery &amp; cakes", name: "Butter &amp; Bloom", city: "Olathe", look: "Cream, cocoa and rose, a custom cake order form", build: bakery },
  { slug: "salon", trade: "Hair salon", name: "Studio Marlow", city: "Lenexa", look: "Editorial black and terracotta, a price menu", build: salon },
];

for (const t of TRADES) if (t.build) write(`${t.slug}/index.html`, t.build());
for (const [f, html] of Object.entries(standardPages())) write(`standard/${f}`, html);
for (const [f, html] of Object.entries(plusPages())) write(`plus/${f}`, html);

// ---------------------------------------------------------------- gallery page
const thumb = (slug, alt) => {
  if (slug === "lawn") return `<picture><source type="image/webp" srcset="/images/sample-desktop-720.webp 720w, /images/sample-desktop-1280.webp 1280w" sizes="(min-width: 1000px) 360px, (min-width: 640px) 50vw, 100vw"><img src="/images/sample-desktop-720.jpg" width="720" height="450" loading="lazy" decoding="async" alt="${alt}"></picture>`;
  const has = existsSync(join(OUT, "thumbs", `${slug}-640.webp`));
  if (!has) console.warn("  (no thumbnail yet for " + slug + ": run node tools/make-sample-thumbs.mjs, then this script again)");
  return `<picture><source type="image/webp" srcset="thumbs/${slug}-640.webp 640w, thumbs/${slug}-960.webp 960w" sizes="(min-width: 1000px) 360px, (min-width: 640px) 50vw, 100vw"><img src="thumbs/${slug}-640.jpg" width="640" height="400" loading="lazy" decoding="async" alt="${alt}"></picture>`;
};
const check = `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const arrow = `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M5 12h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ext = `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Tier facts copied from the pricing cards on site/index.html (keep them in step).
const TIERS = [
  { id: "starter", name: "Starter", sum: "One long page", price: "$1,200", items: ["Your services", "Your service area and hours", "A big call button", "A quote form", "A link to your booking app (Square, Booksy, Vagaro&hellip;) if you use one"], live: "1 week", rounds: "1",
    example: "/samples/handyman/", exampleLabel: "See a Starter example", exampleNote: "The handyman business on one long page. Every trade sample below is a Starter site." },
  { id: "standard", name: "Standard", sum: "Up to 5 pages", price: "$2,000", items: ["Everything in Starter, plus:", "Up to 5 pages", "A page for each service", "A photo gallery of your work"], live: "2 weeks", rounds: "2",
    example: "/samples/standard/", exampleLabel: "See a Standard example", exampleNote: "The handyman sample, grown into 5 pages: home, services, a service page, a gallery, and about &amp; contact.", featured: true },
  { id: "plus", name: "Plus", sum: "Up to 8 pages", price: "$3,000", items: ["Everything in Standard, plus:", "Up to 8 pages", "Online booking built into your site"], live: "2&ndash;3 weeks", rounds: "2",
    example: "/samples/plus/", exampleLabel: "See a Plus example", exampleNote: "The salon sample, grown into 8 pages with online booking built in (a step-by-step demo you can try)." },
];

const gallery = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sample Websites | Sunflower Web Co.</title>
  <meta name="description" content="Sample websites for local businesses in Johnson County, KS: one-page Starter sites for nine trades, plus 5-page Standard and 8-page Plus examples. All fictional businesses.">
  <link rel="canonical" href="https://sunflowerwebco.com/samples/">
  <meta name="theme-color" content="#0f1f1c">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Sunflower Web Co.">
  <meta property="og:title" content="Sample websites | Sunflower Web Co.">
  <meta property="og:description" content="See what a Starter, Standard and Plus website looks like, with samples for nine local trades.">
  <meta property="og:url" content="https://sunflowerwebco.com/samples/">
  <meta property="og:image" content="https://sunflowerwebco.com/og-image.jpg">
  <meta property="og:image:alt" content="Sunflower Web Co.: phone-first websites for local businesses">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&amp;family=Instrument+Sans:wght@400..700&amp;display=swap">
  <style>
    /* Sunflower Web Co. tokens (same values as css/styles.css) */
    :root { --ink: #0f1f1c; --ink-2: #17302b; --accent: #f5b82e; --accent-hover: #ffc94d; --accent-edge: #c98a0b; --accent-soft: #fff1cf;
      --brand: #0e6a5b; --bg: #f7f5ef; --tint: #eef3ef; --surface: #fff; --text: #0f1f1c; --muted: #4d5c58; --on-dark: #eef5f1; --on-dark-muted: #c3d3cd;
      --border: #e2e6df; --focus: #1d4ed8; --focus-on-dark: #f5b82e; --sage: #7fd1b9;
      --display: "Bricolage Grotesque", "Segoe UI", system-ui, sans-serif; --body: "Instrument Sans", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
      --radius: 18px; --radius-s: 10px; --gutter: 16px; --shadow: 0 1px 2px rgb(15 31 28 / .05), 0 6px 20px rgb(15 31 28 / .06); }
    @media (min-width: 768px) { :root { --gutter: 28px; } }
    *, *::before, *::after { box-sizing: border-box; }
    html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; scroll-padding-top: 90px; }
    @media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
    body { margin: 0; background: var(--bg); color: var(--text); font-family: var(--body); font-size: 1.0625rem; line-height: 1.6; overflow-wrap: break-word; }
    img, svg { display: block; max-width: 100%; } img { height: auto; }
    a { color: var(--brand); text-underline-offset: 3px; }
    :focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; border-radius: 4px; }
    .on-dark :focus-visible { outline-color: var(--focus-on-dark); }
    h1, h2, h3 { font-family: var(--display); line-height: 1.1; letter-spacing: -0.03em; margin: 0 0 .5em; text-wrap: balance; }
    h1 { font-size: clamp(2.4rem, 4vw + 1.1rem, 4.2rem); font-weight: 750; } h2 { font-size: clamp(1.9rem, 2.4vw + 1.1rem, 3rem); font-weight: 750; } h3 { font-size: 1.3rem; font-weight: 700; letter-spacing: -0.02em; }
    p { margin: 0 0 1em; }
    .container { max-width: 1200px; margin-inline: auto; padding-inline: var(--gutter); }
    .skip-link { position: absolute; left: 12px; top: -80px; background: var(--surface); padding: 12px 16px; border-radius: var(--radius-s); font-weight: 700; z-index: 99; }
    .skip-link:focus { top: 12px; }
    .eyebrow { font-weight: 700; font-size: .82rem; letter-spacing: .12em; text-transform: uppercase; color: var(--brand); }
    .on-dark .eyebrow { color: var(--sage); }
    .lead { font-size: clamp(1.08rem, .4vw + 1rem, 1.25rem); color: var(--muted); max-width: 40em; }
    .on-dark .lead { color: var(--on-dark-muted); }
    .site-header { position: sticky; top: 0; z-index: 10; background: var(--surface); border-bottom: 1px solid var(--border); }
    .header-inner { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 68px; }
    .brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; font-family: var(--display); font-weight: 750; font-size: 1.12rem; letter-spacing: -.02em; min-height: 44px; }
    .brand img { width: 38px; height: 38px; }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 12px 20px; border-radius: 999px; border: 2px solid transparent; font: inherit; font-weight: 700; text-decoration: none; text-align: center; }
    .btn svg { width: 20px; height: 20px; flex: none; }
    .btn--primary { background: var(--accent); color: var(--ink); border-color: var(--accent-edge); } .btn--primary:hover { background: var(--accent-hover); }
    .btn--dark { background: var(--ink); color: #fff; } .btn--dark:hover { background: var(--ink-2); }
    .btn--outline { border-color: var(--ink); color: var(--ink); background: transparent; } .btn--outline:hover { background: var(--tint); }
    .hero { background: var(--ink); color: var(--on-dark); padding-block: clamp(48px, 6vw, 96px) clamp(40px, 5vw, 72px); background-image: radial-gradient(700px 320px at 85% 0%, rgb(245 184 46 / .16), transparent 70%); }
    .hero h1 { color: #fff; }
    .section { padding-block: clamp(56px, 6vw, 104px); }
    .section--tint { background: var(--tint); }
    .tiers { display: grid; gap: 20px; margin-top: 32px; }
    @media (min-width: 900px) { .tiers { grid-template-columns: repeat(3, 1fr); align-items: stretch; } }
    .tier { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 28px 24px 24px; display: flex; flex-direction: column; box-shadow: var(--shadow); }
    .tier--featured { background: var(--ink); color: var(--on-dark); border-color: var(--ink); }
    .tier h3 { font-size: 1.5rem; margin-bottom: 2px; }
    .tier--featured h3, .tier--featured .price strong { color: #fff; }
    .tier .sum { color: var(--muted); margin-bottom: 14px; } .tier--featured .sum, .tier--featured .price span, .tier--featured .note { color: var(--on-dark-muted); }
    .price { display: flex; align-items: baseline; gap: 8px; margin-bottom: 18px; }
    .price strong { font-family: var(--display); font-size: 2.6rem; line-height: 1; letter-spacing: -.04em; color: var(--ink); }
    .price span { color: var(--muted); }
    .tier ul { list-style: none; padding: 18px 0 0; margin: 0 0 18px; border-top: 1px solid var(--border); display: grid; gap: 10px; }
    .tier--featured ul { border-top-color: rgb(255 255 255 / .16); }
    .tier li { display: flex; gap: 10px; } .tier li svg { width: 20px; height: 20px; margin-top: 3px; color: var(--brand); flex: none; } .tier--featured li svg { color: var(--sage); }
    .meta { margin: 0 0 18px; padding: 14px 16px; border-radius: var(--radius-s); background: var(--tint); display: grid; gap: 4px; font-size: .95rem; }
    .tier--featured .meta { background: rgb(255 255 255 / .08); }
    .meta div { display: flex; justify-content: space-between; gap: 12px; } .meta dt { color: var(--muted); } .meta dd { margin: 0; font-weight: 700; }
    .tier--featured .meta dt { color: var(--on-dark-muted); }
    .tier .note { font-size: .95rem; color: var(--muted); flex: 1; }
    .tier--featured .note { color: var(--on-dark-muted); }
    .tier .btn { width: 100%; }
    .cards { display: grid; gap: 22px; list-style: none; padding: 0; margin: 32px 0 0; }
    @media (min-width: 640px) { .cards { grid-template-columns: repeat(2, 1fr); } }
    @media (min-width: 1000px) { .cards { grid-template-columns: repeat(3, 1fr); } }
    .scard { position: relative; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; display: flex; flex-direction: column; box-shadow: var(--shadow); }
    .scard .shot { aspect-ratio: 16 / 10; overflow: hidden; border-bottom: 1px solid var(--border); background: var(--tint); }
    .scard .shot img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
    .scard .body { padding: 18px 20px 20px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
    .scard .trade { font-weight: 700; font-size: .82rem; letter-spacing: .1em; text-transform: uppercase; color: var(--brand); margin: 0; }
    .scard h3 { margin: 0; font-size: 1.25rem; }
    .scard h3 a { color: var(--ink); text-decoration: none; display: inline-flex; align-items: center; gap: 6px; min-height: 44px; }
    .scard h3 a::after { content: ""; position: absolute; inset: 0; border-radius: var(--radius); }
    .scard h3 a:hover { text-decoration: underline; }
    .scard h3 a svg { width: 18px; height: 18px; flex: none; }
    .scard:has(a:focus-visible) { outline: 3px solid var(--focus); outline-offset: 3px; }
    .scard h3 a:focus-visible { outline: none; }
    .scard p { margin: 0; color: var(--muted); font-size: .96rem; }
    .tier-tag { align-self: flex-start; margin-top: 8px !important; font-size: .8rem !important; font-weight: 700; padding: 3px 10px; border-radius: 999px; background: var(--accent-soft); color: var(--ink) !important; }
    .site-footer { background: var(--ink); color: var(--on-dark); padding-block: 40px; }
    .site-footer p { color: var(--on-dark-muted); margin: 0 0 .6em; }
    .site-footer a { color: var(--on-dark); display: inline-flex; align-items: center; min-height: 44px; }
    .site-footer .row { display: flex; flex-wrap: wrap; gap: 8px 24px; align-items: center; justify-content: space-between; }
    .fine { font-size: .92rem; }
    .visually-hidden { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
  </style>
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/"><img src="/favicon.svg" width="38" height="38" alt="">Sunflower Web Co.</a>
      <nav aria-label="Main"><a class="btn btn--dark" href="/#contact">Get in touch</a></nav>
    </div>
  </header>

  <main id="main">
    <section class="hero on-dark" aria-labelledby="page-title">
      <div class="container">
        <p class="eyebrow">Sample websites</p>
        <h1 id="page-title">See what you&rsquo;d get.</h1>
        <p class="lead">Every sample is a made-up local business, built the same way I&rsquo;d build yours: phone-first, fast, with a big call button. Open them on your phone.</p>
      </div>
    </section>

    <section class="section" id="tiers" aria-labelledby="tiers-title">
      <div class="container">
        <p class="eyebrow">Compare the tiers</p>
        <h2 id="tiers-title">Starter, Standard or Plus.</h2>
        <p class="lead">The same quality at every tier. The difference is how much room your business gets: one long page, a page for each service, or a full site with online booking built in.</p>
        <div class="tiers">
${TIERS.map((t) => `          <article class="tier${t.featured ? " tier--featured on-dark" : ""}" aria-labelledby="tier-${t.id}">
            <h3 id="tier-${t.id}">${t.name}</h3>
            <p class="sum">${t.sum}</p>
            <p class="price"><strong>${t.price}</strong><span>one-time</span></p>
            <ul>
${t.items.map((i) => `              <li>${check}${i}</li>`).join("\n")}
            </ul>
            <dl class="meta"><div><dt>Live in</dt><dd>${t.live}</dd></div><div><dt>Rounds of changes</dt><dd>${t.rounds}</dd></div></dl>
            <p class="note">${t.exampleNote}</p>
            <a class="btn ${t.featured ? "btn--primary" : "btn--outline"}" href="${t.example}">${t.exampleLabel} ${arrow}</a>
          </article>`).join("\n")}
        </div>
      </div>
    </section>

    <section class="section section--tint" id="trades" aria-labelledby="trades-title">
      <div class="container">
        <p class="eyebrow">Starter samples by trade</p>
        <h2 id="trades-title">A sample for your kind of business.</h2>
        <p class="lead">Nine one-page Starter sites, each with its own look. All businesses, names, numbers and reviews on them are fictional.</p>
        <ul class="cards">
${TRADES.map((t) => `          <li class="scard">
            <div class="shot">${thumb(t.slug, "")}</div>
            <div class="body">
              <p class="trade">${t.trade}</p>
              <h3><a href="${t.href || `/samples/${t.slug}/`}">${t.name}${t.external ? `${ext}<span class="visually-hidden"> (opens the sample on its own site)</span>` : arrow}</a></h3>
              <p>${t.look}. ${t.city}, KS.</p>
            </div>
          </li>`).join("\n")}
          <li class="scard">
            <div class="shot">${thumb("standard", "")}</div>
            <div class="body"><p class="trade">Handyman &middot; 5 pages</p><h3><a href="/samples/standard/">Fernside Handyman Co.${arrow}</a></h3><p>The handyman sample as a Standard site.</p><p class="tier-tag">Standard</p></div>
          </li>
          <li class="scard">
            <div class="shot">${thumb("plus", "")}</div>
            <div class="body"><p class="trade">Hair salon &middot; 8 pages</p><h3><a href="/samples/plus/">Studio Marlow${arrow}</a></h3><p>The salon sample as a Plus site, with booking.</p><p class="tier-tag">Plus</p></div>
          </li>
        </ul>
      </div>
    </section>

    <section class="section" aria-labelledby="next-title">
      <div class="container">
        <h2 id="next-title">Want one for your business?</h2>
        <p class="lead">Tell me about your business and I&rsquo;ll tell you which tier fits.</p>
        <p><a class="btn btn--primary" href="/#contact">Get in touch</a> &nbsp; <a class="btn btn--outline" href="/#pricing">See pricing</a></p>
      </div>
    </section>
  </main>

  <footer class="site-footer on-dark">
    <div class="container row">
      <p class="fine">All sample businesses are fictional. Sample photos are Unsplash stock images.</p>
      <p class="fine"><a href="/">Back to Sunflower Web Co.</a></p>
    </div>
  </footer>
</body>
</html>
`;
write("index.html", gallery);
