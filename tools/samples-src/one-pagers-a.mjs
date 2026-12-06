// One-page "Starter" samples, part A: cleaning, handyman, pressure washing, tree care.
import { page, pic, preload, icon, reviews, demoForm, field, input, select, textarea, choices, nameField, phoneField, emailField, hoursTable } from "./lib.mjs";

const fonts = (q) => `https://fonts.googleapis.com/css2?${q}&amp;display=swap`;

/* ------------------------------------------------------------------ CLEANING */
export const cleaningBiz = {
  name: "Brightwell Home Cleaning", sub: "Overland Park, KS", phone: "(913) 555-0161", tel: "+19135550161",
  theme: "theme-cleaning", themeColor: "#0f3d3e",
  fonts: fonts("family=Plus+Jakarta+Sans:wght@400..800"),
  logo: `<rect width="40" height="40" rx="12" fill="#0f3d3e"/><path d="M20 9l2.6 6.4L29 18l-6.4 2.6L20 27l-2.6-6.4L11 18l6.4-2.6Z" fill="#7fe0c8"/><circle cx="29" cy="28" r="3" fill="#7fe0c8"/>`,
  nav: [["#services", "Services"], ["#included", "What&rsquo;s included"], ["#how", "How it works"], ["#reviews", "Reviews"], ["#area", "Area &amp; hours"]],
  barHref: "#quote", barLabel: "Free quote",
  footerAbout: "Recurring, deep and move-out house cleaning across Johnson County. The same cleaner every visit.",
  hours: [["Mon&ndash;Fri", "8am&ndash;6pm"], ["Saturday", "9am&ndash;2pm"], ["Sunday", "Closed"]],
};
export function cleaning() {
  const b = cleaningBiz, F = "cleaning";
  return page(b, {
    title: "Brightwell Home Cleaning | House Cleaning in Overland Park, KS (sample)",
    description: "Sample website for a fictional house cleaning service in Overland Park, KS: recurring cleaning, deep cleans and move-out cleans.",
    preload: preload(F, "hero", "(min-width: 900px) 44vw, 100vw"),
    main: `
    <section class="hero hero--split" aria-labelledby="hero-title">
      <div class="container hero-grid">
        <div>
          <p class="eyebrow">House cleaning &middot; Overland Park &amp; nearby</p>
          <h1 id="hero-title">Come home to a clean house.</h1>
          <p class="lead">Weekly, every-other-week or one-time cleaning by the same friendly cleaner each visit. Supplies included, price agreed up front.</p>
          <div class="btn-row hero-ctas">
            <a class="btn btn--dark btn--lg" href="tel:${b.tel}">${icon("phone")} Call ${b.phone}</a>
            <a class="btn btn--accent btn--lg" href="#quote">Get a free quote</a>
          </div>
          <ul class="hero-points">
            <li>${icon("check")} Insured &amp; background-checked</li>
            <li>${icon("check")} Eco-friendly products</li>
            <li>${icon("check")} 24-hour re-clean promise</li>
          </ul>
        </div>
        <div class="hero-photo">
          ${pic(F, "hero", "A cleaner mopping the floor of a bright, white living room.", { sizes: "(min-width: 900px) 44vw, 100vw", eager: true })}
          <p class="hero-badge">${icon("spark")} Same cleaner, every visit</p>
        </div>
      </div>
    </section>

    <section class="section" id="services" aria-labelledby="services-title">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">Services</p>
          <h2 id="services-title">Pick the clean that fits your week.</h2>
          <p class="lead">Prices are for a typical 3-bedroom, 2-bath home. Your exact price is set after a quick call.</p>
        </div>
        <div class="grid grid--4 plan-cards">
          <article class="card reveal"><h3>Every other week</h3><p class="muted">Our most booked plan: kitchen, baths, floors and dusting on a steady schedule.</p><p class="pill-price">from $145 a visit</p></article>
          <article class="card is-featured on-dark reveal"><h3>Weekly</h3><p class="muted">For busy families and pet homes. The house never gets away from you.</p><p class="pill-price">from $125 a visit</p></article>
          <article class="card reveal"><h3>Deep clean</h3><p class="muted">A top-to-bottom first visit: baseboards, inside the microwave, cabinet fronts.</p><p class="pill-price">from $260</p></article>
          <article class="card reveal"><h3>Move-in / move-out</h3><p class="muted">Empty-home cleaning, inside cabinets and appliances, ready for keys.</p><p class="pill-price">from $320</p></article>
        </div>
        <p class="note" style="margin-top:16px">Add-ons: inside the fridge ($30), inside the oven ($35), interior windows ($5 each), a load of laundry ($20).</p>
      </div>
    </section>

    <section class="section section--tint" id="included" aria-labelledby="included-title">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">What&rsquo;s included</p>
          <h2 id="included-title">Room by room, every visit.</h2>
        </div>
        <div class="grid grid--3 rooms">
          <article class="card reveal">
            ${pic(F, "kitchen", "A bright white kitchen with clean counters and a stainless steel range.")}
            <div class="card-body"><h3>Kitchen</h3><ul class="check-list"><li>${icon("check")} Counters, backsplash and sink</li><li>${icon("check")} Stovetop and appliance fronts</li><li>${icon("check")} Floors swept and mopped</li></ul></div>
          </article>
          <article class="card reveal">
            ${pic(F, "supplies", "Two amber spray bottles labelled for bathroom and kitchen, beside a scrub brush.")}
            <div class="card-body"><h3>Bathrooms</h3><ul class="check-list"><li>${icon("check")} Tub, shower and tile scrubbed</li><li>${icon("check")} Toilet, sink and mirrors</li><li>${icon("check")} Towels folded, trash out</li></ul></div>
          </article>
          <article class="card reveal">
            ${pic(F, "living", "A tidy living room with a grey sofa, a round wooden coffee table and a rug.")}
            <div class="card-body"><h3>Living areas &amp; bedrooms</h3><ul class="check-list"><li>${icon("check")} Dusting, reachable surfaces</li><li>${icon("check")} Vacuuming, rugs and stairs</li><li>${icon("check")} Beds made (linens changed on request)</li></ul></div>
          </article>
        </div>
      </div>
    </section>

    <section class="section" id="how" aria-labelledby="how-title">
      <div class="container">
        <div class="section-head section-head--center">
          <p class="eyebrow">How it works</p>
          <h2 id="how-title">Booked in three easy steps.</h2>
        </div>
        <ol class="steps">
          <li class="reveal"><h3>Tell us about your home</h3><p>Call or send the form: bedrooms, baths, pets and how often.</p></li>
          <li class="reveal"><h3>Get a flat price</h3><p>We confirm a flat per-visit price. No hourly surprises.</p></li>
          <li class="reveal"><h3>Relax</h3><p>Your cleaner arrives on time, every time. Not happy? We come back within 24 hours.</p></li>
        </ol>
      </div>
    </section>

    <section class="section section--tint" id="reviews" aria-labelledby="reviews-title">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">Reviews</p>
          <h2 id="reviews-title">What neighbors say.</h2>
        </div>
        ${reviews([
          ["Same cleaner every two weeks, and she remembers how we like things. The house smells amazing when I get home.", "Homeowner, Overland Park"],
          ["Booked a move-out clean on short notice. The landlord said it was the cleanest unit he had seen.", "Renter, Lenexa"],
          ["Two dogs, three kids. They somehow keep up with us. Worth every penny.", "Family, Olathe"],
        ])}
      </div>
    </section>

    <section class="section" id="area" aria-labelledby="area-title">
      <div class="container area-grid">
        <div>
          <p class="eyebrow">Service area</p>
          <h2 id="area-title">Cleaning homes across Johnson County.</h2>
          <p class="lead">Based in Overland Park. No travel fee in these cities:</p>
          <ul class="chips"><li>Overland Park</li><li>Leawood</li><li>Lenexa</li><li>Olathe</li><li>Prairie Village</li><li>Shawnee</li><li>Mission</li></ul>
        </div>
        <div class="info-card">
          <h3>${icon("clock")} Office hours</h3>
          ${hoursTable(b.hours, "Office hours")}
          <p class="note" style="margin-top:12px">Cleanings run Monday to Saturday. Call or text anytime; we reply within one business day.</p>
        </div>
      </div>
    </section>

    <section class="section section--tint" id="quote" aria-labelledby="quote-form-title">
      <div class="container" style="max-width:820px">
        ${demoForm({ id: "quote-form", title: "Get a free quote", intro: "Tell us a little about your home. We reply with a flat price, usually the same day.", submit: "Send my quote request", fields: [
          `<div class="form-row--2">${nameField(F)}${phoneField(F, "We call or text, never spam.")}</div>`,
          `<div class="form-row--2">${emailField(F)}${field(`${F}-city`, "City", select("city", ["Overland Park", "Leawood", "Lenexa", "Olathe", "Prairie Village", "Shawnee", "Somewhere else nearby"], "Choose your city"), { required: true })}</div>`,
          `<div class="form-row--2">${field(`${F}-beds`, "Bedrooms", select("bedrooms", ["1", "2", "3", "4", "5+"]))}${field(`${F}-baths`, "Bathrooms", select("bathrooms", ["1", "1.5", "2", "2.5", "3+"]))}</div>`,
          choices("frequency", "How often?", ["Weekly", "Every other week", "Monthly", "One-time deep clean", "Move-in / move-out"], { required: true }),
          field(`${F}-notes`, "Anything we should know? (pets, parking, focus areas)", textarea("notes")),
        ] })}
      </div>
    </section>`,
  });
}

/* ------------------------------------------------------------------ HANDYMAN */
export const handymanBiz = {
  name: "Fernside Handyman Co.", sub: "Olathe, KS", phone: "(913) 555-0174", tel: "+19135550174",
  theme: "theme-handyman", themeColor: "#1c1d1f",
  fonts: fonts("family=Archivo:wdth,wght@75..100,400..800"),
  logo: `<rect width="40" height="40" rx="4" fill="#ff7a1a"/><path d="M11 29 24 16m-2-5a5 5 0 0 0 7 7l-3 1-2-2Z" stroke="#1c1d1f" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  nav: [["#services", "Services"], ["#pricing", "Pricing"], ["#how", "How it works"], ["#reviews", "Reviews"], ["#area", "Area &amp; hours"]],
  barHref: "#quote", barLabel: "Send my list",
  footerAbout: "Small repairs, installs and honey-do lists for homes in Olathe and across Johnson County.",
  hours: [["Mon&ndash;Fri", "7:30am&ndash;5:30pm"], ["Saturday", "8am&ndash;noon"], ["Sunday", "Closed"]],
};
export const handymanTodo = [
  ["wrench", "Repairs", "Leaky faucets, sticky doors, loose railings, squeaky floors."],
  ["home", "Drywall &amp; paint", "Patches, nail pops, touch-ups and single-room repaints."],
  ["bolt", "Installs", "TVs, shelves, ceiling fans, light fixtures, blinds and curtain rods."],
  ["shield", "Safety", "Smoke detectors, grab bars, handrails and child-proofing."],
  ["doc", "Carpentry", "Trim, baseboards, shelving and small built-ins."],
  ["drop", "Caulk &amp; seal", "Tubs, showers, windows and doors re-caulked properly."],
  ["calendar", "Seasonal", "Gutter guards, weather-stripping, holiday light hooks."],
  ["spark", "Assembly", "Furniture, playsets, grills and storage systems."],
];
export function handyman() {
  const b = handymanBiz, F = "handyman";
  return page(b, {
    title: "Fernside Handyman Co. | Handyman Services in Olathe, KS (sample)",
    description: "Sample website for a fictional handyman business in Olathe, KS: repairs, drywall, installs and honey-do lists.",
    preload: preload(F, "hero", "100vw"),
    main: `
    <section class="hero hero--overlay on-dark" aria-labelledby="hero-title">
      <div class="hero-media">${pic(F, "hero", "A handyman in a cap caulking a window frame in a kitchen.", { sizes: "100vw", eager: true })}</div>
      <div class="container hero-copy">
        <p class="eyebrow">Handyman &middot; Olathe &amp; Johnson County</p>
        <h1 id="hero-title">Your to-do list. <span class="hl">Done.</span></h1>
        <p class="lead">One call for the jobs you keep putting off. Upfront pricing, on-time arrival, and we clean up before we leave.</p>
        <div class="btn-row hero-ctas">
          <a class="btn btn--accent btn--lg" href="tel:${b.tel}">${icon("phone")} Call ${b.phone}</a>
          <a class="btn btn--outline btn--lg" href="#quote">Send us your list</a>
        </div>
        <ul class="hero-points">
          <li>${icon("check")} Insured</li><li>${icon("check")} 2-hour arrival window</li><li>${icon("check")} 1-year workmanship warranty</li>
        </ul>
      </div>
    </section>
    <div class="hazard" aria-hidden="true"></div>

    <section class="section" id="services" aria-labelledby="services-title">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">Services</p>
          <h2 id="services-title">No job too small.</h2>
          <p class="lead">Most visits knock out three to six things at once. Send the whole list.</p>
        </div>
        <ul class="todo-grid" style="padding:0;margin:0">
${handymanTodo.map(([ic, t, d]) => `          <li><span class="icon">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></li>`).join("\n")}
        </ul>
        <div class="grid grid--4" style="margin-top:28px">
          <figure class="card reveal" style="margin:0">${pic(F, "drywall", "Hands smoothing joint compound over a drywall patch with two trowels.")}<figcaption class="card-body"><strong>Drywall patch</strong></figcaption></figure>
          <figure class="card reveal" style="margin:0">${pic(F, "paint", "A paint roller resting in a tray of white paint.")}<figcaption class="card-body"><strong>Touch-up painting</strong></figcaption></figure>
          <figure class="card reveal" style="margin:0">${pic(F, "measure", "A tape measure and pencil marking a board.")}<figcaption class="card-body"><strong>Trim &amp; carpentry</strong></figcaption></figure>
          <figure class="card reveal" style="margin:0">${pic(F, "tools", "Pliers, a wrench, a drill and a tape measure laid out on a work surface.")}<figcaption class="card-body"><strong>Installs &amp; assembly</strong></figcaption></figure>
        </div>
      </div>
    </section>

    <section class="section section--tint" id="pricing" aria-labelledby="pricing-title">
      <div class="container area-grid">
        <div>
          <p class="eyebrow">Pricing</p>
          <h2 id="pricing-title">Simple, honest rates.</h2>
          <p class="lead">You know the price before we start. Materials at cost, receipts included.</p>
          <ul class="check-list"><li>${icon("check")} Free estimates by photo or text</li><li>${icon("check")} Flat prices for common jobs (TV mount from $129)</li><li>${icon("check")} Senior and veteran discount: 10%</li></ul>
        </div>
        <div class="rate-card">
          <p class="rate">$85 <small>first hour</small></p>
          <p class="rate" style="font-size:2rem;margin-top:10px">$70 <small>each hour after</small></p>
          <p class="note" style="margin:16px 0 0">Billed in 15-minute steps after the first hour. Sample prices for this demo.</p>
        </div>
      </div>
    </section>

    <section class="section" id="how" aria-labelledby="how-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">How it works</p><h2 id="how-title">Three steps. Zero hassle.</h2></div>
        <ol class="steps">
          <li class="reveal"><h3>Send your list</h3><p>Text photos or use the form. We reply with a price, usually same day.</p></li>
          <li class="reveal"><h3>Pick a time</h3><p>Weekday or Saturday morning, with a 2-hour arrival window.</p></li>
          <li class="reveal"><h3>Check it off</h3><p>We do the work, clean up, and walk you through it before we go.</p></li>
        </ol>
      </div>
    </section>

    <section class="section section--tint" id="reviews" aria-labelledby="reviews-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Reviews</p><h2 id="reviews-title">Neighbors who stopped waiting.</h2></div>
        ${reviews([
          ["Eleven small jobs in one morning: fan, two doors, a towel bar and the drywall the kids dented. On time and tidy.", "Homeowner, Olathe"],
          ["Mounted our TV and hid every cable in the wall. Clear price up front, no surprises at the end.", "Homeowner, Lenexa"],
          ["Installed grab bars and a handrail for my mother. Patient, careful and kind.", "Homeowner, Overland Park"],
        ])}
      </div>
    </section>

    <section class="section" id="area" aria-labelledby="area-title">
      <div class="container area-grid">
        <div>
          <p class="eyebrow">Service area</p>
          <h2 id="area-title">Based in Olathe. Working all over Johnson County.</h2>
          <ul class="chips"><li>Olathe</li><li>Lenexa</li><li>Overland Park</li><li>Shawnee</li><li>Gardner</li><li>Spring Hill</li><li>De Soto</li></ul>
        </div>
        <div class="info-card"><h3>${icon("clock")} Hours</h3>${hoursTable(b.hours)}</div>
      </div>
    </section>

    <section class="section section--dark on-dark" id="quote" aria-labelledby="quote-form-title">
      <div class="container" style="max-width:820px">
        ${demoForm({ id: "quote-form", title: "Send us your to-do list", intro: "List the jobs, we send back a price. Photos help: text them to " + b.phone + ".", submit: "Get my estimate", fields: [
          `<div class="form-row--2">${nameField(F)}${phoneField(F)}</div>`,
          `<div class="form-row--2">${emailField(F)}${field(`${F}-city`, "City", select("city", ["Olathe", "Lenexa", "Overland Park", "Shawnee", "Gardner", "Spring Hill", "Somewhere else nearby"], "Choose your city"), { required: true })}</div>`,
          field(`${F}-list`, "Your to-do list", textarea("list", `placeholder="Example: patch hole in hallway wall, hang 3 shelves, fix sticky back door"`), { required: true }),
          choices("timing", "When do you need it?", ["This week", "In the next 2 weeks", "Flexible"], { required: true }),
        ] })}
      </div>
    </section>`,
  });
}

/* ------------------------------------------------------------------ PRESSURE WASHING */
export function pressure() {
  const F = "pressure-washing";
  const b = {
    name: "Blue Line Exterior Wash", sub: "Pressure washing &middot; Lenexa, KS", phone: "(913) 555-0128", tel: "+19135550128",
    theme: "theme-pressure", themeColor: "#0b2545",
    fonts: fonts("family=Barlow+Condensed:wght@600;700&amp;family=Barlow:wght@400;500;600;700"),
    logo: `<rect width="40" height="40" rx="8" fill="#0b2545"/><path d="M20 8s-8 8.6-8 14a8 8 0 0 0 16 0c0-5.4-8-14-8-14Z" fill="#5ce1e6"/><path d="M6 33h28" stroke="#5ce1e6" stroke-width="3" stroke-linecap="round"/>`,
    nav: [["#packages", "Packages"], ["#decks", "Deck &amp; fence"], ["#reviews", "Reviews"], ["#area", "Area &amp; hours"], ["#quote", "Free quote"]],
    barHref: "#quote", barLabel: "Free quote",
    footerAbout: "House washing, driveway cleaning and deck and fence restoration across Johnson County.",
    hours: [["Mon&ndash;Sat", "7am&ndash;7pm"], ["Sunday", "Closed"], ["Season", "March&ndash;November"]],
  };
  return page(b, {
    title: "Blue Line Exterior Wash | Pressure Washing &amp; Deck Restoration in Lenexa, KS (sample)",
    description: "Sample website for a fictional pressure washing business in Lenexa, KS: house washing, driveways, deck and fence restoration.",
    preload: preload(F, "hero", "100vw"),
    beforeHeader: `  <div class="season"><div class="container"><p style="margin:0">Spring schedule is filling up: book your house wash by April 30 and save 10%. <a href="#quote">Get a quote</a></p></div></div>`,
    main: `
    <section class="hero hero--overlay on-dark" aria-labelledby="hero-title">
      <div class="hero-media">${pic(F, "hero", "A freshly cleaned grey wooden deck with railings beside a grey-sided house.", { sizes: "100vw", eager: true })}</div>
      <div class="container hero-copy">
        <p class="eyebrow">Pressure washing &middot; Lenexa &amp; Johnson County</p>
        <h1 id="hero-title">Like new. Without the new price.</h1>
        <p class="lead">Soft-wash house cleaning, driveways and walks, and full deck and fence restoration. Flat prices, fully insured, and safe for plants and pets.</p>
        <div class="btn-row hero-ctas">
          <a class="btn btn--accent btn--lg" href="tel:${b.tel}">${icon("phone")} Call ${b.phone}</a>
          <a class="btn btn--outline btn--lg" href="#quote">Get a free quote</a>
        </div>
        <ul class="hero-points"><li>${icon("check")} Insured</li><li>${icon("check")} Soft-wash for siding</li><li>${icon("check")} Photo quotes in 24 hours</li></ul>
      </div>
    </section>

    <section class="section" id="packages" aria-labelledby="packages-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Packages</p><h2 id="packages-title">Flat prices. No surprises.</h2><p class="lead">Typical prices for a Johnson County home. We confirm yours from a few photos.</p></div>
        <div class="grid grid--4">
          <article class="package reveal"><h3>House wash</h3><p class="from">$289 <small>and up</small></p><ul class="check-list"><li>${icon("check")} Soft-wash siding and soffits</li><li>${icon("check")} Gutters wiped outside</li><li>${icon("check")} Windows rinsed</li></ul></article>
          <article class="package is-featured reveal"><span class="tag">Most booked</span><h3>Curb appeal</h3><p class="from">$449 <small>and up</small></p><ul class="check-list"><li>${icon("check")} Full house wash</li><li>${icon("check")} Driveway and front walk</li><li>${icon("check")} Porch and steps</li></ul></article>
          <article class="package reveal"><h3>Driveway</h3><p class="from">$149 <small>and up</small></p><ul class="check-list"><li>${icon("check")} Surface-cleaner, no stripes</li><li>${icon("check")} Oil spots pre-treated</li><li>${icon("check")} Sidewalk to the street</li></ul></article>
          <article class="package reveal"><h3>Deck or fence</h3><p class="from">$2.25 <small>per sq ft, sealed</small></p><ul class="check-list"><li>${icon("check")} Wash and brighten</li><li>${icon("check")} Sand rough spots</li><li>${icon("check")} Stain and seal</li></ul></article>
        </div>
        <p class="note" style="margin-top:16px">Sample prices for this demo site.</p>
      </div>
    </section>

    <section class="section section--dark on-dark" id="decks" aria-labelledby="decks-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Deck &amp; fence restoration</p><h2 id="decks-title">Restore it, don&rsquo;t replace it.</h2><p class="lead">A grey, splintered deck usually has years left in it. Our three-day process brings it back for a fraction of new boards.</p></div>
        <ol class="process">
          <li><span class="num" aria-hidden="true">01</span><h3>Wash</h3><p>Low-pressure wash lifts grime and old, failing stain without furring the wood.</p></li>
          <li><span class="num" aria-hidden="true">02</span><h3>Brighten</h3><p>A wood brightener restores the natural color. Rough spots get a light sand.</p></li>
          <li><span class="num" aria-hidden="true">03</span><h3>Seal</h3><p>Two coats of penetrating stain, in the color you pick, to protect it for years.</p></li>
        </ol>
        <div class="grid grid--3" style="margin-top:32px">
          <figure class="card on-light" style="margin:0">${pic(F, "deck", "A grey deck with white railings overlooking a green backyard.")}<figcaption class="card-body"><strong>Deck sealed in &ldquo;driftwood grey&rdquo;</strong></figcaption></figure>
          <figure class="card on-light" style="margin:0">${pic(F, "siding", "A long grey-sided house with a small wooden deck and steps.")}<figcaption class="card-body"><strong>Soft-washed vinyl siding</strong></figcaption></figure>
          <figure class="card on-light" style="margin:0">${pic(F, "spray", "A worker in a high-visibility jacket pressure washing paving stones.")}<figcaption class="card-body"><strong>Flatwork and patios</strong></figcaption></figure>
        </div>
      </div>
    </section>

    <section class="section" id="reviews" aria-labelledby="reviews-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Reviews</p><h2 id="reviews-title">Clean results, happy neighbors.</h2></div>
        ${reviews([
          ["The green streaks on our north side are gone, and our flower beds were fine. Quote by text in an hour.", "Homeowner, Lenexa"],
          ["Our deck was grey and splintery. Three days later it looks like the year we built it.", "Homeowner, Shawnee"],
          ["The driveway has no stripes, and they were done before lunch. Booking every spring now.", "Homeowner, Olathe"],
        ])}
      </div>
    </section>

    <section class="section section--tint" id="area" aria-labelledby="area-title">
      <div class="container area-grid">
        <div><p class="eyebrow">Service area</p><h2 id="area-title">Serving Lenexa and all of Johnson County.</h2><ul class="chips"><li>Lenexa</li><li>Shawnee</li><li>Overland Park</li><li>Olathe</li><li>Merriam</li><li>Mission</li><li>Leawood</li></ul></div>
        <div class="info-card"><h3>${icon("clock")} Hours</h3>${hoursTable(b.hours)}</div>
      </div>
    </section>

    <section class="section" id="quote" aria-labelledby="quote-form-title">
      <div class="container" style="max-width:820px">
        ${demoForm({ id: "quote-form", title: "Get a free quote", intro: "Tell us what needs cleaning. Photos speed it up: text them to " + b.phone + ".", submit: "Request my quote", fields: [
          `<div class="form-row--2">${nameField(F)}${phoneField(F)}</div>`,
          `<div class="form-row--2">${emailField(F)}${field(`${F}-city`, "City", select("city", ["Lenexa", "Shawnee", "Overland Park", "Olathe", "Merriam", "Mission", "Leawood", "Somewhere else nearby"], "Choose your city"), { required: true })}</div>`,
          choices("surfaces", "What should we clean?", ["House siding", "Driveway &amp; walks", "Deck", "Fence", "Patio", "Roof (soft wash)"], { type: "checkbox" }),
          field(`${F}-size`, "Rough size or notes", textarea("notes", `placeholder="Example: 2-story house, 400 sq ft deck"`)),
        ] })}
      </div>
    </section>`,
  });
}

/* ------------------------------------------------------------------ TREE CARE */
export function tree() {
  const F = "tree-care";
  const b = {
    name: "Hedgerow Tree Care", sub: "Shawnee, KS", phone: "(913) 555-0137", tel: "+19135550137",
    theme: "theme-tree", themeColor: "#1f3b2c",
    fonts: fonts("family=Zilla+Slab:wght@600;700&amp;family=Source+Sans+3:wght@400..700"),
    logo: `<rect width="40" height="40" rx="10" fill="#1f3b2c"/><path d="M20 7c-6 3-9 8-9 12a9 9 0 0 0 18 0c0-4-3-9-9-12Z" fill="#e3b04b"/><path d="M20 15v19M20 24l-4-3M20 20l4-3" stroke="#1f3b2c" stroke-width="2.2" stroke-linecap="round"/>`,
    nav: [["#services", "Services"], ["#safety", "Why us"], ["#reviews", "Reviews"], ["#area", "Area &amp; hours"], ["#quote", "Free estimate"]],
    barHref: "#quote", barLabel: "Free estimate",
    footerAbout: "Tree trimming, removal, stump grinding and 24/7 storm cleanup for Shawnee and Johnson County.",
    hours: [["Mon&ndash;Fri", "7am&ndash;6pm"], ["Saturday", "8am&ndash;1pm"], ["Storm line", "24/7"]],
  };
  return page(b, {
    title: "Hedgerow Tree Care | Tree Trimming &amp; Removal in Shawnee, KS (sample)",
    description: "Sample website for a fictional tree care company in Shawnee, KS: trimming, removal, stump grinding and storm cleanup.",
    preload: preload(F, "hero", "100vw"),
    beforeHeader: `  <div class="storm"><div class="container"><p>Storm damage? A tree on the house or the drive?</p><a href="tel:${b.tel}">${icon("phone")}&nbsp;24/7 line: ${b.phone}</a></div></div>`,
    main: `
    <section class="hero hero--overlay on-dark" aria-labelledby="hero-title">
      <div class="hero-media">${pic(F, "hero", "An arborist in a harness and helmet pruning a large leafy oak.", { sizes: "100vw", eager: true })}</div>
      <div class="container hero-copy">
        <p class="eyebrow">Tree care &middot; Shawnee &amp; Johnson County</p>
        <h1 id="hero-title">Healthy trees. Safe homes.</h1>
        <p class="lead">Careful trimming, safe removals and stump grinding by an insured local crew. We leave your yard cleaner than we found it.</p>
        <div class="btn-row hero-ctas">
          <a class="btn btn--accent btn--lg" href="tel:${b.tel}">${icon("phone")} Call ${b.phone}</a>
          <a class="btn btn--outline btn--lg" href="#quote">Free estimate</a>
        </div>
        <ul class="hero-points"><li>${icon("check")} Insured crews</li><li>${icon("check")} Free on-site estimates</li><li>${icon("check")} Full cleanup included</li></ul>
      </div>
    </section>

    <section class="section" id="services" aria-labelledby="services-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Services</p><h2 id="services-title">Everything your trees need.</h2></div>
        <div class="services-list">
          <article class="service-row reveal">${pic(F, "climb", "An arborist high in a bare tree, roped in, trimming branches.", { sizes: "(min-width: 760px) 22vw, (min-width: 560px) 45vw, 100vw" })}<div class="card-body"><h3>Trimming &amp; pruning</h3><p>Crown thinning, deadwood removal and clearance from roofs and lines. Good cuts that help the tree heal.</p><p class="price">From $350</p></div></article>
          <article class="service-row reveal">${pic(F, "removal", "A tree worker in a helmet, face shield, ear protection and chainsaw trousers cutting up a fallen trunk.", { sizes: "(min-width: 760px) 22vw, (min-width: 560px) 45vw, 100vw" })}<div class="card-body"><h3>Tree removal</h3><p>Dead, leaning or too close to the house. Taken down in sections, with roped rigging where space is tight.</p><p class="price">From $650</p></div></article>
          <article class="service-row reveal">${pic(F, "stump", "A worker in ear protection running a compact stump grinder in a backyard.", { sizes: "(min-width: 760px) 22vw, (min-width: 560px) 45vw, 100vw" })}<div class="card-body"><h3>Stump grinding</h3><p>Ground below grade, chips raked into the hole or hauled away. Ready for grass seed.</p><p class="price">From $125 per stump</p></div></article>
          <article class="service-row reveal">${pic(F, "bucket", "A worker in a bucket truck trimming trees along a street.", { sizes: "(min-width: 760px) 22vw, (min-width: 560px) 45vw, 100vw" })}<div class="card-body"><h3>Storm cleanup</h3><p>Fallen limbs off roofs, fences and drives, day or night. We work directly with your insurance adjuster.</p><p class="price">24/7 emergency line</p></div></article>
        </div>
        <p class="note" style="margin-top:16px">Sample prices for this demo site.</p>
      </div>
    </section>

    <section class="section section--dark on-dark" id="safety" aria-labelledby="safety-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Why homeowners call us</p><h2 id="safety-title">Careful with your trees, your house and your lawn.</h2></div>
        <div class="safety">
          <div><h3>Insured &amp; trained</h3><p>Every climber is trained in rigging and aerial rescue. Proof of insurance comes with every estimate.</p></div>
          <div><h3>Lawn-friendly</h3><p>Plywood mats under heavy gear, so no ruts in your yard. We rake and blow before we go.</p></div>
          <div><h3>Straight answers</h3><p>If a tree can be saved with a good prune, we say so. We never upsell a removal.</p></div>
        </div>
      </div>
    </section>

    <section class="section" id="reviews" aria-labelledby="reviews-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Reviews</p><h2 id="reviews-title">Trusted by neighbors.</h2></div>
        ${reviews([
          ["A huge limb came down on our garage at 2am. They were there by 7 and dealt with the insurance photos too.", "Homeowner, Shawnee"],
          ["They told us our maple only needed a prune, not removal. Honest, and the yard was spotless after.", "Homeowner, Lenexa"],
          ["Three stumps gone in an hour. Grass is already coming in.", "Homeowner, Overland Park"],
        ])}
      </div>
    </section>

    <section class="section section--tint" id="area" aria-labelledby="area-title">
      <div class="container area-grid">
        <div><p class="eyebrow">Service area</p><h2 id="area-title" class="ring-heading">${icon("pin")} Shawnee and nearby</h2><ul class="chips"><li>Shawnee</li><li>Lenexa</li><li>Overland Park</li><li>Merriam</li><li>Mission</li><li>Olathe</li><li>De Soto</li></ul></div>
        <div class="info-card"><h3>${icon("clock")} Hours</h3>${hoursTable(b.hours)}</div>
      </div>
    </section>

    <section class="section" id="quote" aria-labelledby="quote-form-title">
      <div class="container" style="max-width:820px">
        ${demoForm({ id: "quote-form", title: "Book a free estimate", intro: "We come out, look at the trees with you and leave a written price.", submit: "Request my estimate", fields: [
          `<div class="form-row--2">${nameField(F)}${phoneField(F)}</div>`,
          `<div class="form-row--2">${emailField(F)}${field(`${F}-city`, "City", select("city", ["Shawnee", "Lenexa", "Overland Park", "Merriam", "Mission", "Olathe", "Somewhere else nearby"], "Choose your city"), { required: true })}</div>`,
          choices("service", "What do you need?", ["Trimming", "Removal", "Stump grinding", "Storm damage"], { type: "checkbox" }),
          field(`${F}-notes`, "Tell us about the trees", textarea("notes", `placeholder="Example: big oak over the driveway, one dead pine in back"`)),
        ] })}
      </div>
    </section>`,
  });
}
