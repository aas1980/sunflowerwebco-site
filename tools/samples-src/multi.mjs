// Multi-page tier examples:
//   Standard ($2,000, up to 5 pages): Fernside Handyman Co., built out (site/samples/standard/)
//   Plus ($3,000, up to 8 pages): Studio Marlow, built out, with a step-by-step booking demo (site/samples/plus/)
import { page, pic, preload, icon, reviews, demoForm, field, input, select, textarea, choices, nameField, phoneField, emailField, hoursTable } from "./lib.mjs";
import { handymanBiz, handymanTodo } from "./one-pagers-a.mjs";
import { salonBiz, priceList } from "./one-pagers-b.mjs";

const crumbs = (items) => `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${items.map(([h, l]) => h ? `<li><a href="${h}">${l}</a></li>` : `<li><span aria-current="page">${l}</span></li>`).join("")}</ol></nav>`;
const pageHero = (crumb, eyebrow, h1, lead) => `
    <section class="page-hero" aria-labelledby="page-title">
      <div class="container">
        ${crumbs(crumb)}
        <p class="eyebrow">${eyebrow}</p>
        <h1 id="page-title">${h1}</h1>
        <p class="lead">${lead}</p>
      </div>
    </section>`;

/* =========================================================== STANDARD (5 pages) */
const S = "standard";
const sb = {
  ...handymanBiz,
  sub: "Olathe, KS &middot; Standard example",
  home: "./",
  nav: [["./", "Home", "home"], ["services.html", "Services", "services"], ["decks.html", "Decks &amp; carpentry", "decks"], ["gallery.html", "Our work", "gallery"], ["contact.html", "About &amp; contact", "contact"]],
  barHref: "contact.html#quote", barLabel: "Free estimate",
};
const sCta = `
    <section class="section section--dark on-dark cta-band" aria-labelledby="cta-title">
      <div class="container">
        <h2 id="cta-title">Got a list? Let&rsquo;s knock it out.</h2>
        <div class="btn-row"><a class="btn btn--accent btn--lg" href="tel:${sb.tel}">${icon("phone")} Call ${sb.phone}</a><a class="btn btn--outline btn--lg" href="contact.html#quote">Free estimate</a></div>
      </div>
    </section>`;

export function standardPages() {
  const pages = {};
  pages["index.html"] = page(sb, {
    current: "home",
    title: "Fernside Handyman Co. | Handyman in Olathe, KS (Standard sample)",
    description: "Standard-tier sample website (5 pages) for a fictional handyman business in Olathe, KS.",
    preload: preload(S, "hero", "100vw"),
    main: `
    <section class="hero hero--overlay on-dark" aria-labelledby="hero-title">
      <div class="hero-media">${pic(S, "hero", "A handyman in a cap caulking a window frame in a kitchen.", { sizes: "100vw", eager: true })}</div>
      <div class="container hero-copy">
        <p class="eyebrow">Handyman &middot; Olathe &amp; Johnson County</p>
        <h1 id="hero-title">Your to-do list. <span class="hl">Done.</span></h1>
        <p class="lead">Repairs, installs, drywall, decks and trim. One local crew, upfront prices, and a one-year workmanship warranty on every job.</p>
        <div class="btn-row hero-ctas">
          <a class="btn btn--accent btn--lg" href="tel:${sb.tel}">${icon("phone")} Call ${sb.phone}</a>
          <a class="btn btn--outline btn--lg" href="contact.html#quote">Free estimate</a>
        </div>
        <ul class="hero-points"><li>${icon("check")} Insured</li><li>${icon("check")} 2-hour arrival window</li><li>${icon("check")} 1-year warranty</li></ul>
      </div>
    </section>
    <div class="hazard" aria-hidden="true"></div>

    <section class="section" aria-labelledby="what-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">What we do</p><h2 id="what-title">Small jobs and bigger projects.</h2><p class="lead">Each service has its own page with details, prices and photos.</p></div>
        <div class="grid grid--3">
          <article class="card reveal">${pic(S, "drywall", "Hands smoothing joint compound over a drywall patch.")}<div class="card-body"><h3>Repairs &amp; drywall</h3><p class="muted">Holes, cracks, doors, faucets and everything on the honey-do list.</p><a href="services.html">See all services ${icon("arrow")}</a></div></article>
          <article class="card reveal">${pic(S, "deck-build", "A crew framing and decking a large new wooden deck.")}<div class="card-body"><h3>Decks &amp; carpentry</h3><p class="muted">Deck repair and rebuilds, stairs, railings, trim and built-ins.</p><a href="decks.html">Decks &amp; carpentry ${icon("arrow")}</a></div></article>
          <article class="card reveal">${pic(S, "paint", "A paint roller resting in a tray of white paint.")}<div class="card-body"><h3>Painting &amp; installs</h3><p class="muted">Room repaints, TV mounts, fans, fixtures, shelves and blinds.</p><a href="services.html#installs">Installs &amp; painting ${icon("arrow")}</a></div></article>
        </div>
      </div>
    </section>

    <section class="section section--tint" aria-labelledby="work-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Recent work</p><h2 id="work-title">From the job site.</h2></div>
        <div class="gallery">
          <figure>${pic(S, "deck-board", "A worker fitting a new board on a deck.")}<figcaption><strong>Deck resurfacing</strong>Olathe</figcaption></figure>
          <figure>${pic(S, "tile", "A worker cutting tile with an angle grinder on a workbench.")}<figcaption><strong>Backsplash tile</strong>Lenexa</figcaption></figure>
          <figure>${pic(S, "saw", "Two workers cutting trim on a miter saw in a bright room.")}<figcaption><strong>New baseboards</strong>Overland Park</figcaption></figure>
        </div>
        <p style="margin-top:20px"><a class="btn btn--dark" href="gallery.html">See the full gallery ${icon("arrow")}</a></p>
      </div>
    </section>

    <section class="section" aria-labelledby="reviews-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Reviews</p><h2 id="reviews-title">Neighbors who stopped waiting.</h2></div>
        ${reviews([
          ["Eleven small jobs in one morning: fan, two doors, a towel bar and the drywall the kids dented.", "Homeowner, Olathe"],
          ["Rebuilt our deck stairs and railing. Solid, square and done in two days.", "Homeowner, Lenexa"],
          ["Clear price up front, no surprises at the end. Already booked the next list.", "Homeowner, Overland Park"],
        ])}
      </div>
    </section>
${sCta}`,
  });

  pages["services.html"] = page(sb, {
    current: "services",
    title: "Services &amp; Pricing | Fernside Handyman Co. (Standard sample)",
    description: "All handyman services and rates from a fictional Olathe handyman business (Standard-tier sample).",
    main: `${pageHero([["./", "Home"], [null, "Services"]], "Services", "Everything on your list.", "Most visits knock out three to six jobs at once. Here is what we do, and what it costs.")}

    <section class="section" aria-labelledby="list-title">
      <div class="container">
        <h2 id="list-title" class="visually-hidden">Service list</h2>
        <ul class="todo-grid" style="padding:0;margin:0">
${handymanTodo.map(([ic, t, d]) => `          <li><span class="icon">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></li>`).join("\n")}
        </ul>
      </div>
    </section>

    <section class="section section--tint" id="installs" aria-labelledby="installs-title">
      <div class="container split">
        <div>
          <p class="eyebrow">Flat-price jobs</p>
          <h2 id="installs-title">Common jobs, fixed prices.</h2>
          <ul class="check-list">
            <li>${icon("check")} <span>TV wall mount, cables hidden: <strong>from $129</strong></span></li>
            <li>${icon("check")} <span>Ceiling fan swap: <strong>from $149</strong></span></li>
            <li>${icon("check")} <span>Drywall patch, up to fist size: <strong>from $110</strong></span></li>
            <li>${icon("check")} <span>Re-caulk a tub or shower: <strong>from $135</strong></span></li>
            <li>${icon("check")} <span>Paint one bedroom, walls only: <strong>from $395</strong></span></li>
          </ul>
          <p class="note">Sample prices for this demo site.</p>
        </div>
        <div class="rate-card">
          <p class="eyebrow">Everything else</p>
          <p class="rate">$85 <small>first hour</small></p>
          <p class="rate" style="font-size:2rem;margin-top:10px">$70 <small>each hour after</small></p>
          <p class="note" style="margin:16px 0 0">Materials at cost with receipts. 10% senior and veteran discount.</p>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="more-title">
      <div class="container split split--flip">
        <div>
          <p class="eyebrow">Bigger projects</p>
          <h2 id="more-title">Decks, stairs and carpentry.</h2>
          <p class="lead">From one rotten board to a full rebuild, deck work has its own page with our process and photos.</p>
          <a class="btn btn--dark" href="decks.html">Decks &amp; carpentry ${icon("arrow")}</a>
        </div>
        ${pic(S, "measure", "A tape measure and pencil marking a board.", { sizes: "(min-width: 900px) 45vw, 100vw" })}
      </div>
    </section>
${sCta}`,
  });

  pages["decks.html"] = page(sb, {
    current: "decks",
    title: "Deck Repair &amp; Carpentry | Fernside Handyman Co. (Standard sample)",
    description: "Deck repair, stairs, railings and finish carpentry from a fictional Olathe handyman business (Standard-tier sample).",
    main: `${pageHero([["./", "Home"], ["services.html", "Services"], [null, "Decks &amp; carpentry"]], "Service", "Decks &amp; carpentry.", "Safe, solid decks and clean finish work. Repair what can be saved, rebuild what can&rsquo;t.")}

    <section class="section" aria-labelledby="deck-title">
      <div class="container split">
        <div>
          <h2 id="deck-title">Deck repair and rebuilds</h2>
          <ul class="check-list">
            <li>${icon("check")} Rotten or cracked boards replaced to match</li>
            <li>${icon("check")} Loose railings and stairs made solid and to code</li>
            <li>${icon("check")} Resurfacing with new boards on a sound frame</li>
            <li>${icon("check")} Full rebuilds up to 400 sq ft</li>
          </ul>
          <p class="price">Repairs from $250 &middot; Resurfacing from $18 per sq ft</p>
        </div>
        ${pic(S, "deck-build", "A crew framing and decking a large new wooden deck.", { sizes: "(min-width: 900px) 45vw, 100vw" })}
      </div>
    </section>

    <section class="section section--tint" aria-labelledby="carp-title">
      <div class="container split split--flip">
        <div>
          <h2 id="carp-title">Finish carpentry</h2>
          <ul class="check-list">
            <li>${icon("check")} Baseboards, casing and crown</li>
            <li>${icon("check")} Built-in shelves and window seats</li>
            <li>${icon("check")} Doors hung, trimmed and adjusted</li>
          </ul>
          <p class="price">Most trim jobs from $300</p>
        </div>
        ${pic(S, "saw", "Two workers cutting trim on a miter saw in a bright room.", { sizes: "(min-width: 900px) 45vw, 100vw" })}
      </div>
    </section>

    <section class="section" aria-labelledby="process-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">How a deck job goes</p><h2 id="process-title">Four days, start to finish.</h2></div>
        <ol class="steps">
          <li><h3>Inspect</h3><p>We check every joist and post, then give you a written repair-or-rebuild price.</p></li>
          <li><h3>Build</h3><p>Old boards out, frame fixed, new boards and railings in. Your yard is protected.</p></li>
          <li><h3>Walk-through</h3><p>We walk the deck with you, haul away the scrap and leave care tips.</p></li>
        </ol>
      </div>
    </section>

    <section class="section section--tint" aria-labelledby="faq-title">
      <div class="container" style="max-width:820px">
        <h2 id="faq-title">Questions</h2>
        <div class="faq">
          <details><summary>Do you pull permits?</summary><div><p>Yes, when the city requires one (most new decks and some rebuilds). The permit fee is listed on your estimate.</p></div></details>
          <details><summary>Can you stain the deck too?</summary><div><p>Yes. New wood needs a few weeks to dry, so we come back to stain it, or we can recommend a local pro.</p></div></details>
          <details><summary>How soon can you start?</summary><div><p>Repairs are usually within two weeks; full rebuilds are scheduled three to five weeks out in spring and summer.</p></div></details>
        </div>
      </div>
    </section>
${sCta}`,
  });

  const gal = [["deck-build", "New deck framing and boards", "Olathe"], ["deck-board", "Deck resurfacing", "Lenexa"], ["tile", "Kitchen backsplash tile", "Overland Park"], ["saw", "New baseboards throughout", "Shawnee"], ["drywall", "Drywall repair after a leak", "Olathe"], ["paint", "Bedroom repaint", "Gardner"], ["remodel", "Opening a wall for a doorway", "Overland Park"], ["measure", "Built-in shelving", "Lenexa"], ["tools", "A day of small fixes", "Spring Hill"]];
  pages["gallery.html"] = page(sb, {
    current: "gallery",
    title: "Our Work | Fernside Handyman Co. (Standard sample)",
    description: "A photo gallery of handyman and carpentry work from a fictional Olathe business (Standard-tier sample).",
    main: `${pageHero([["./", "Home"], [null, "Our work"]], "Photo gallery", "Our work.", "A look at recent jobs around Johnson County. On a real site, these would be the owner&rsquo;s own job photos (these are stock photos for the demo).")}

    <section class="section" aria-labelledby="gal-title">
      <div class="container">
        <h2 id="gal-title" class="visually-hidden">Project photos</h2>
        <div class="gallery">
${gal.map(([n, t, c]) => `          <figure class="reveal">${pic(S, n, t + ".", { sizes: "(min-width: 960px) 33vw, (min-width: 560px) 50vw, 100vw" })}<figcaption><strong>${t}</strong>${c}</figcaption></figure>`).join("\n")}
        </div>
      </div>
    </section>
${sCta}`,
  });

  pages["contact.html"] = page(sb, {
    current: "contact",
    title: "About &amp; Contact | Fernside Handyman Co. (Standard sample)",
    description: "About the fictional Fernside Handyman Co., service area, hours and a free estimate form (Standard-tier sample).",
    main: `${pageHero([["./", "Home"], [null, "About &amp; contact"]], "About &amp; contact", "Local, insured, and on time.", "Fernside is a small Olathe crew that treats your home like our own. (A fictional business for this sample.)")}

    <section class="section" aria-labelledby="about-title">
      <div class="container split">
        <div>
          <h2 id="about-title">About us</h2>
          <p>Fernside started with one truck and a simple promise: show up when we say, give a fair price up front, and leave the place cleaner than we found it. Today it&rsquo;s a crew of three, still answering the phone ourselves.</p>
          <ul class="check-list"><li>${icon("check")} Insured for your peace of mind</li><li>${icon("check")} One-year workmanship warranty</li><li>${icon("check")} Background-checked team</li></ul>
        </div>
        <div class="info-card">
          <h3>${icon("pin")} Service area</h3>
          <ul class="chips"><li>Olathe</li><li>Lenexa</li><li>Overland Park</li><li>Shawnee</li><li>Gardner</li><li>Spring Hill</li><li>De Soto</li></ul>
          <h3 style="margin-top:20px">${icon("clock")} Hours</h3>
          ${hoursTable(sb.hours)}
        </div>
      </div>
    </section>

    <section class="section section--tint" id="quote" aria-labelledby="quote-form-title">
      <div class="container" style="max-width:820px">
        ${demoForm({ id: "quote-form", title: "Get a free estimate", intro: "Send your list. We reply with a price, usually the same day.", submit: "Get my estimate", fields: [
          `<div class="form-row--2">${nameField(S)}${phoneField(S)}</div>`,
          `<div class="form-row--2">${emailField(S)}${field(`${S}-city`, "City", select("city", ["Olathe", "Lenexa", "Overland Park", "Shawnee", "Gardner", "Spring Hill", "Somewhere else nearby"], "Choose your city"), { required: true })}</div>`,
          choices("type", "What kind of job?", ["Repairs &amp; drywall", "Decks &amp; carpentry", "Painting", "Installs", "A mixed list"], { required: true }),
          field(`${S}-list`, "Tell us about it", textarea("list"), { required: true }),
        ] })}
      </div>
    </section>`,
  });
  return pages;
}

/* =========================================================== PLUS (8 pages) */
const P = "plus";
const pb = {
  ...salonBiz,
  sub: "Lenexa, KS &middot; Plus example",
  home: "./",
  nav: [["./", "Home", "home"], ["services.html", "Services", "services"], ["color.html", "Color", "color"], ["bridal.html", "Bridal", "bridal"], ["lookbook.html", "Lookbook", "lookbook"], ["team.html", "Team", "team"], ["contact.html", "Contact", "contact"]],
  headerCta: `<a class="btn btn--accent header-call" href="book.html">Book now</a>`,
  barHref: "book.html", barLabel: "Book now",
  footerLinks: [["./", "Home"], ["services.html", "Services &amp; prices"], ["color.html", "Color"], ["bridal.html", "Bridal &amp; events"], ["lookbook.html", "Lookbook &amp; reviews"], ["team.html", "Team"], ["book.html", "Book online"], ["contact.html", "Contact &amp; FAQ"]],
};
const pCta = `
    <section class="section" aria-labelledby="cta-title">
      <div class="container">
        <div class="book-panel on-dark cta-band" style="padding-inline:clamp(20px,4vw,48px)">
          <h2 id="cta-title" style="margin:0">Ready for your chair?</h2>
          <div class="btn-row"><a class="btn btn--accent btn--lg" href="book.html">${icon("calendar")} Book online</a><a class="btn btn--outline btn--lg" href="tel:${pb.tel}">${icon("phone")} ${pb.phone}</a></div>
        </div>
      </div>
    </section>`;
const stylists = [
  ["AV", "Avery", "Owner &amp; master stylist", "Precision cuts and lived-in color. 14 years behind the chair.", "Master"],
  ["JO", "Jordan", "Senior colorist", "Balayage, blondes and color corrections.", "Senior"],
  ["RE", "Rena", "Stylist &amp; bridal lead", "Updos, bridal parties and textured hair.", "Senior"],
  ["KI", "Kit", "Stylist", "Short cuts, men&rsquo;s cuts and fades.", "Stylist"],
];

export function plusPages() {
  const pages = {};
  pages["index.html"] = page(pb, {
    current: "home",
    title: "Studio Marlow | Hair Salon in Lenexa, KS (Plus sample)",
    description: "Plus-tier sample website (8 pages, online booking) for a fictional hair salon in Lenexa, KS.",
    preload: preload(P, "hero", "100vw"),
    main: `
    <section class="hero hero--editorial" aria-labelledby="hero-title">
      <div class="container">
        <div class="hero-top">
          <div><p class="eyebrow">Hair studio &middot; Lenexa</p><h1 id="hero-title">Hair that feels like <em>you.</em></h1></div>
          <div>
            <p class="lead">Precision cuts, lived-in color, bridal styling and blowouts. Book online in under a minute.</p>
            <div class="btn-row hero-ctas"><a class="btn btn--accent btn--lg" href="book.html">Book online</a><a class="btn btn--outline btn--lg" href="services.html">See prices</a></div>
          </div>
        </div>
        <div class="hero-photo">${pic(P, "hero", "A bright modern salon with black styling chairs, round mirrors and a brick wall.", { sizes: "100vw", eager: true })}</div>
      </div>
    </section>

    <section class="section" aria-labelledby="feat-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">What we do</p><h2 id="feat-title">Cut, color, celebrate.</h2></div>
        <div class="grid grid--3">
          <article class="card reveal">${pic(P, "blowout", "A stylist blow-drying a client's hair with a round brush.")}<div class="card-body"><h3>Cuts &amp; styling</h3><p class="muted">From a quick trim to a full restyle.</p><a href="services.html">Services &amp; prices ${icon("arrow")}</a></div></article>
          <article class="card reveal">${pic(P, "color", "Two colorists in gloves painting highlights on a client's hair.")}<div class="card-body"><h3>Color</h3><p class="muted">Balayage, highlights, gray blending and glosses.</p><a href="color.html">About color ${icon("arrow")}</a></div></article>
          <article class="card reveal">${pic(P, "updo", "A stylist pinning an elegant updo for a seated client.")}<div class="card-body"><h3>Bridal &amp; events</h3><p class="muted">Trials, wedding-day styling and on-location teams.</p><a href="bridal.html">Bridal &amp; events ${icon("arrow")}</a></div></article>
        </div>
      </div>
    </section>

    <section class="section section--tint" aria-labelledby="reviews-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Reviews</p><h2 id="reviews-title">Kind words.</h2></div>
        ${reviews([
          ["Booked online at 10pm, in the chair the next morning. The cut is exactly what I asked for.", "Client, Shawnee"],
          ["Finally a balayage that grows out beautifully.", "Client, Lenexa"],
          ["Rena and her team did my whole bridal party. Calm, on time, and every updo held all night.", "Bride, Overland Park"],
        ])}
        <p><a href="lookbook.html">More reviews and our lookbook ${icon("arrow")}</a></p>
      </div>
    </section>

    <section class="section" aria-labelledby="team-title">
      <div class="container split">
        <div>
          <p class="eyebrow">The team</p>
          <h2 id="team-title">Four stylists, one standard.</h2>
          <p class="lead">Every stylist trains together each month, so your color and cut are consistent whoever you see.</p>
          <a class="btn btn--outline" href="team.html">Meet the team ${icon("arrow")}</a>
        </div>
        ${pic(P, "interior", "A softly lit salon with arched mirrors and white styling chairs.", { sizes: "(min-width: 900px) 45vw, 100vw" })}
      </div>
    </section>
${pCta}`,
  });

  pages["services.html"] = page(pb, {
    current: "services",
    title: "Services &amp; Prices | Studio Marlow (Plus sample)",
    description: "Full service menu and prices for a fictional Lenexa hair salon (Plus-tier sample).",
    main: `${pageHero([["./", "Home"], [null, "Services &amp; prices"]], "Services &amp; prices", "The full menu.", "Prices start at the amount shown and depend on hair length, density and stylist level. Sample prices for this demo.")}

    <section class="section" aria-labelledby="menu-title">
      <div class="container">
        <h2 id="menu-title" class="visually-hidden">Price list</h2>
        ${priceList()}
        <div class="price-list" style="margin-top:40px">
          <div><h3>Treatments</h3><dl>
            <div class="row"><dt>Bond repair treatment<span>Add to any service</span></dt><span class="dots" aria-hidden="true"></span><dd>$30</dd></div>
            <div class="row"><dt>Deep conditioning<span>With scalp massage</span></dt><span class="dots" aria-hidden="true"></span><dd>$25</dd></div>
            <div class="row"><dt>Keratin smoothing<span>Lasts up to 4 months</span></dt><span class="dots" aria-hidden="true"></span><dd>$250+</dd></div>
          </dl></div>
          <div><h3>Stylist levels</h3><dl>
            <div class="row"><dt>Stylist<span>Base price</span></dt><span class="dots" aria-hidden="true"></span><dd>as listed</dd></div>
            <div class="row"><dt>Senior<span>Advanced color and cutting</span></dt><span class="dots" aria-hidden="true"></span><dd>+$10</dd></div>
            <div class="row"><dt>Master<span>Owner and educator</span></dt><span class="dots" aria-hidden="true"></span><dd>+$20</dd></div>
          </dl></div>
        </div>
        <div class="offer" style="margin-top:32px"><p style="margin:0"><strong>Policies:</strong> please give 24 hours&rsquo; notice to cancel or move an appointment. Color corrections start with a free consultation.</p></div>
        <p style="margin-top:24px" class="btn-row"><a class="btn btn--accent btn--lg" href="book.html">Book a service</a><a class="btn btn--outline btn--lg" href="color.html">More about color</a></p>
      </div>
    </section>`,
  });

  pages["color.html"] = page(pb, {
    current: "color",
    title: "Hair Color &amp; Balayage | Studio Marlow (Plus sample)",
    description: "Color services, consultations and aftercare from a fictional Lenexa hair salon (Plus-tier sample).",
    main: `${pageHero([["./", "Home"], ["services.html", "Services"], [null, "Color"]], "Service", "Color, done gently.", "Lived-in balayage, bright blondes and natural gray blending, with bond care in every color service.")}

    <section class="section" aria-labelledby="types-title">
      <div class="container split">
        <div>
          <h2 id="types-title">Which color is right for you?</h2>
          <ul class="check-list">
            <li>${icon("check")} <span><strong>Balayage</strong>: hand-painted, soft grow-out, 3&ndash;4 months between visits. From $175.</span></li>
            <li>${icon("check")} <span><strong>Highlights</strong>: brighter, more structured dimension. From $110.</span></li>
            <li>${icon("check")} <span><strong>All-over color</strong>: one rich shade, root to ends. From $95.</span></li>
            <li>${icon("check")} <span><strong>Gray blending</strong>: softens gray without a hard regrowth line. From $85.</span></li>
          </ul>
        </div>
        ${pic(P, "balayage", "Long, wavy hair with warm caramel balayage.", { sizes: "(min-width: 900px) 45vw, 100vw" })}
      </div>
    </section>

    <section class="section section--tint" aria-labelledby="consult-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Your first color visit</p><h2 id="consult-title">How it works.</h2></div>
        <ol class="steps">
          <li><h3>Free consultation</h3><p>15 minutes, in person or by video. Bring inspiration photos.</p></li>
          <li><h3>Strand test</h3><p>For big changes we test first, so there are no surprises.</p></li>
          <li><h3>Color day</h3><p>Bond protection, toner and a blowout are included.</p></li>
        </ol>
      </div>
    </section>

    <section class="section" aria-labelledby="care-title">
      <div class="container split split--flip">
        <div>
          <h2 id="care-title">Keep it fresh</h2>
          <ul class="check-list"><li>${icon("check")} Wait 48 hours before the first wash</li><li>${icon("check")} Use sulfate-free shampoo and cool water</li><li>${icon("check")} Book a gloss every 6&ndash;8 weeks for shine</li></ul>
          <a class="btn btn--accent" href="book.html">Book a color consultation</a>
        </div>
        ${pic(P, "color", "Two colorists in gloves painting highlights on a client's hair.", { sizes: "(min-width: 900px) 45vw, 100vw" })}
      </div>
    </section>
${pCta}`,
  });

  pages["bridal.html"] = page(pb, {
    current: "bridal",
    title: "Bridal &amp; Event Hair | Studio Marlow (Plus sample)",
    description: "Bridal and event hair packages from a fictional Lenexa hair salon (Plus-tier sample).",
    main: `${pageHero([["./", "Home"], ["services.html", "Services"], [null, "Bridal &amp; events"]], "Service", "Bridal &amp; events.", "Trials, wedding-day styling and on-location teams for bridal parties of any size.")}

    <section class="section" aria-labelledby="pk-title">
      <div class="container">
        <h2 id="pk-title">Packages</h2>
        <div class="grid grid--3">
          <article class="card"><div class="card-body"><h3>The bride</h3><p class="price">$195</p><ul class="check-list"><li>${icon("check")} Trial session</li><li>${icon("check")} Wedding-day style</li><li>${icon("check")} Touch-up kit</li></ul></div></article>
          <article class="card"><div class="card-body"><h3>The party</h3><p class="price">$85 per person</p><ul class="check-list"><li>${icon("check")} Updos, curls or blowouts</li><li>${icon("check")} In-studio, from 7am</li><li>${icon("check")} Champagne for 21+ guests</li></ul></div></article>
          <article class="card"><div class="card-body"><h3>On location</h3><p class="price">+$150 travel</p><ul class="check-list"><li>${icon("check")} Two stylists come to you</li><li>${icon("check")} Within 30 miles of Lenexa</li><li>${icon("check")} 6 people or more</li></ul></div></article>
        </div>
        <p class="note" style="margin-top:16px">Sample prices for this demo site.</p>
      </div>
    </section>

    <section class="section section--tint" aria-labelledby="time-title">
      <div class="container split">
        <div>
          <h2 id="time-title">Your timeline</h2>
          <ul class="check-list"><li>${icon("check")} 6&ndash;12 months out: reserve your date with a deposit</li><li>${icon("check")} 1&ndash;2 months out: trial session (bring your veil)</li><li>${icon("check")} Wedding day: we build the schedule around your photographer</li></ul>
          <a class="btn btn--accent" href="contact.html#contact-form">Ask about your date</a>
        </div>
        ${pic(P, "updo", "A stylist pinning an elegant updo for a seated client.", { sizes: "(min-width: 900px) 45vw, 100vw" })}
      </div>
    </section>
${pCta}`,
  });

  const looks = [["curls", "Soft curls"], ["balayage", "Caramel balayage"], ["blowout", "Smooth blowout"], ["iron", "Glossy waves"], ["updo", "Bridal updo"], ["wash", "Treatment &amp; wash"]];
  pages["lookbook.html"] = page(pb, {
    current: "lookbook",
    title: "Lookbook &amp; Reviews | Studio Marlow (Plus sample)",
    description: "Lookbook photo gallery and client reviews for a fictional Lenexa hair salon (Plus-tier sample).",
    main: `${pageHero([["./", "Home"], [null, "Lookbook &amp; reviews"]], "Lookbook", "Fresh from the chair.", "On a real site, these would be the salon&rsquo;s own photos (stock photos for this demo).")}

    <section class="section" aria-labelledby="look-title">
      <div class="container">
        <h2 id="look-title" class="visually-hidden">Lookbook photos</h2>
        <div class="look-grid">
${looks.map(([n, t]) => `          <figure class="reveal">${pic(P, n, t + ", styled at the salon.", { sizes: "(min-width: 900px) 33vw, 50vw" })}<figcaption>${t}</figcaption></figure>`).join("\n")}
        </div>
      </div>
    </section>

    <section class="section section--tint" aria-labelledby="reviews-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Reviews</p><h2 id="reviews-title">What clients say.</h2></div>
        ${reviews([
          ["Finally a balayage that grows out beautifully. I went three months between appointments.", "Client, Lenexa"],
          ["Booked online at 10pm, in the chair the next morning.", "Client, Shawnee"],
          ["Calm, friendly, and nobody rushes you.", "Client, Overland Park"],
          ["Kit gave me the best short cut I&rsquo;ve ever had.", "Client, Olathe"],
          ["My gray blends in so naturally. No harsh line at all.", "Client, Leawood"],
          ["The whole bridal party was ready an hour early.", "Bride, Mission"],
        ])}
      </div>
    </section>
${pCta}`,
  });

  pages["team.html"] = page(pb, {
    current: "team",
    title: "Our Team | Studio Marlow (Plus sample)",
    description: "Meet the (fictional) stylists of a Lenexa hair salon (Plus-tier sample).",
    main: `${pageHero([["./", "Home"], [null, "Team"]], "Team", "Meet your stylists.", "Fictional stylists for this demo. A real site would show each stylist&rsquo;s own photo.")}

    <section class="section" aria-labelledby="team-title">
      <div class="container">
        <h2 id="team-title" class="visually-hidden">Stylists</h2>
        <div class="team">
${stylists.map(([m, n, r, d, lv]) => `          <article class="reveal"><div class="mono" role="img" aria-label="${n}, monogram placeholder for a photo">${m}</div><div class="card-body"><h3>${n}</h3><p class="muted">${r} &middot; ${lv} level</p><p>${d}</p><a href="book.html">Book with ${n}</a></div></article>`).join("\n")}
        </div>
      </div>
    </section>
${pCta}`,
  });

  const services = ["Women&rsquo;s cut &mdash; $58+", "Men&rsquo;s cut &mdash; $34+", "Blowout &mdash; $40", "Root touch-up &mdash; $75+", "Partial highlights &mdash; $110+", "Balayage &mdash; $175+", "Color consultation &mdash; free"];
  // [label, minutes after midnight]; the page script shows only the slots inside that day's hours
  const slots = [["9:00 am", 540], ["10:30 am", 630], ["12:00 pm", 720], ["1:30 pm", 810], ["3:00 pm", 900], ["4:30 pm", 990], ["6:00 pm", 1080], ["7:00 pm", 1140]];
  pages["book.html"] = page(pb, {
    current: "book",
    title: "Book Online | Studio Marlow (Plus sample)",
    description: "A demo of step-by-step online booking for a fictional Lenexa hair salon (Plus-tier sample). Nothing is sent.",
    main: `${pageHero([["./", "Home"], [null, "Book online"]], "Book online", "Book your appointment.", "Pick a service, a stylist and a time. This is a working demo: nothing is sent and no appointment is made.")}

    <section class="section" aria-labelledby="booking-title">
      <div class="container" style="max-width:860px">
        <div class="form-card on-light">
          <h2 id="booking-title" class="visually-hidden">Booking</h2>
          <!-- DEMO: a working booking flow that sends nothing. A real site connects this to the salon's scheduler. -->
          <form id="booking" method="dialog" data-demo="true" data-steps aria-labelledby="booking-title">
            <ol class="progress" aria-label="Booking steps"><li>Service</li><li>Stylist &amp; time</li><li>Your details</li><li>Confirmed</li></ol>

            <div class="step" id="step-1">
              <h2>Choose a service</h2>
              ${choices("service", "Service", services, { required: true })}
              <div class="step-actions"><button class="btn btn--accent btn--lg" type="button" data-next>Next: stylist &amp; time</button></div>
            </div>

            <div class="step" id="step-2">
              <h2>Pick a stylist and time</h2>
              ${choices("stylist", "Stylist", ["First available", "Avery (master)", "Jordan (senior)", "Rena (senior)", "Kit"], { required: true })}
              ${field("bk-date", "Date", input("date", "date", `data-lead-days="1" data-open-days="2,3,4,5,6"`), { required: true, hint: "Tuesday to Saturday. We're closed Sundays and Mondays." })}
              <fieldset class="field" data-slots>
                <legend>Time <span class="req" aria-hidden="true">*</span></legend>
                <p class="hint" data-slot-hint aria-live="polite">Times shown fit the salon&rsquo;s hours: Tue&ndash;Thu 10am&ndash;8pm, Fri 9am&ndash;6pm, Sat 8am&ndash;4pm.</p>
                <div class="choices slots">
${slots.map(([t, m], i) => `                  <label class="choice"><input type="radio" name="time" value="${t}" data-start="${m}"${i === 0 ? " required" : ""}> ${t}</label>`).join("\n")}
                </div>
              </fieldset>
              <div class="step-actions"><button class="btn btn--outline btn--lg" type="button" data-back>Back</button><button class="btn btn--accent btn--lg" type="button" data-next>Next: your details</button></div>
            </div>

            <div class="step" id="step-3">
              <h2>Your details</h2>
              <div class="form-grid">
                <div class="form-row--2">${nameField("pb")}${phoneField("pb", "For your reminder text.")}</div>
                ${emailField("pb", true)}
                ${field("pb-notes", "Anything we should know?", textarea("notes", `placeholder="Example: first visit, bringing inspiration photos"`))}
              </div>
              <div class="step-actions"><button class="btn btn--outline btn--lg" type="button" data-back>Back</button><button class="btn btn--accent btn--lg" type="submit">Confirm booking (demo)</button></div>
              <p class="demo-note" style="margin-top:14px">${icon("info")}<span>Demo booking: nothing you type is sent or stored.</span></p>
            </div>

            <div class="step step--done" id="step-4" hidden>
              <h2>You&rsquo;re booked! (demo)</h2>
              <dl class="summary" data-summary>
                <div><dt>Service</dt><dd data-s="service">-</dd></div>
                <div><dt>Stylist</dt><dd data-s="stylist">-</dd></div>
                <div><dt>When</dt><dd data-s="when">-</dd></div>
              </dl>
              <p>This is a demo, so nothing was sent and no appointment was made. On a real site the booking lands in the salon&rsquo;s calendar and you get a confirmation text and email.</p>
              <p class="btn-row"><a class="btn btn--accent" href="./">Back to home</a><a class="btn btn--outline" href="book.html">Start over</a></p>
            </div>
          </form>
        </div>
      </div>
    </section>`,
  });

  pages["contact.html"] = page(pb, {
    current: "contact",
    title: "Contact &amp; FAQ | Studio Marlow (Plus sample)",
    description: "Hours, location, contact form and frequently asked questions for a fictional Lenexa hair salon (Plus-tier sample).",
    main: `${pageHero([["./", "Home"], [null, "Contact &amp; FAQ"]], "Contact", "Visit, call or write.", "In the shops at the heart of Lenexa, with free parking right outside.")}

    <section class="section" aria-labelledby="contact-form-title">
      <h2 class="visually-hidden">Hours and contact details</h2>
      <div class="container area-grid">
        <div>
          <div class="info-card"><h3>${icon("clock")} Hours</h3>${hoursTable(pb.hours)}</div>
          <div class="info-card" style="margin-top:20px"><h3>${icon("phone")} Call or text</h3><a class="footer-phone" href="tel:${pb.tel}">${pb.phone}</a></div>
        </div>
        ${demoForm({ id: "contact-form", title: "Send us a message", submit: "Send message", fields: [
          `<div class="form-row--2">${nameField("pc")}${phoneField("pc")}</div>`,
          emailField("pc", true),
          field("pc-topic", "Topic", select("topic", ["A question about services", "Bridal or event", "Gift cards", "Something else"]), { required: true }),
          field("pc-msg", "Message", textarea("message"), { required: true }),
        ] })}
      </div>
    </section>

    <section class="section section--tint" aria-labelledby="faq-title">
      <div class="container" style="max-width:820px">
        <h2 id="faq-title">Questions</h2>
        <div class="faq">
          <details><summary>Do you take walk-ins?</summary><div><p>When a chair is open, yes. Booking online is the surest way to get your time.</p></div></details>
          <details><summary>What is your cancellation policy?</summary><div><p>Please give 24 hours&rsquo; notice. Late cancellations may be charged 50% of the service.</p></div></details>
          <details><summary>Do you sell gift cards?</summary><div><p>Yes, in any amount, at the front desk or by phone.</p></div></details>
          <details><summary>Is there parking?</summary><div><p>Free parking right outside the door.</p></div></details>
        </div>
      </div>
    </section>`,
  });
  return pages;
}
