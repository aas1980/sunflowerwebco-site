// One-page "Starter" samples, part B: liquor store, law office, bakery, salon.
import { page, pic, preload, icon, reviews, demoForm, field, input, select, textarea, choices, nameField, phoneField, emailField, hoursTable } from "./lib.mjs";

const fonts = (q) => `https://fonts.googleapis.com/css2?${q}&amp;display=swap`;

/* ------------------------------------------------------------------ LIQUOR STORE */
export function liquor() {
  const F = "liquor-store";
  const b = {
    name: "Cask &amp; Cork", sub: "Wine &amp; Spirits &middot; Leawood, KS", phone: "(913) 555-0182", tel: "+19135550182",
    theme: "theme-liquor", themeColor: "#15110f",
    fonts: fonts("family=Playfair+Display:ital,wght@0,500..700;1,500&amp;family=Inter:wght@400..700"),
    logo: `<rect width="40" height="40" rx="6" fill="#15110f"/><rect x="1" y="1" width="38" height="38" rx="5" fill="none" stroke="#d6ab5c" stroke-width="1.5"/><text x="20" y="27" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-style="italic" fill="#d6ab5c">C&amp;C</text>`,
    nav: [["#visit", "Visit"], ["#carry", "What we carry"], ["#specials", "Weekly specials"], ["#services", "Gifts &amp; events"], ["#order", "Special orders"]],
    barHref: "#visit", barLabel: "Hours &amp; map",
    footerAbout: "A neighborhood wine and spirits shop in Leawood. Free parking out front, friendly advice inside.",
    hours: [["Mon&ndash;Thu", "10am&ndash;9pm"], ["Fri&ndash;Sat", "9am&ndash;10pm"], ["Sunday", "noon&ndash;6pm"]],
    legal: ["You must be 21 or older to buy alcohol. We check ID for every purchase. Please enjoy responsibly and never drink and drive."],
  };
  return page(b, {
    title: "Cask &amp; Cork Wine &amp; Spirits | Leawood, KS (sample)",
    description: "Sample website for a fictional wine and spirits store in Leawood, KS: hours, location, what we carry and weekly specials.",
    preload: preload(F, "hero", "(min-width: 900px) 40vw, 100vw"),
    main: `
    <section class="hero hero--split" aria-labelledby="hero-title">
      <div class="container hero-grid">
        <div>
          <p class="rule">Leawood &middot; Since 2011</p>
          <h1 id="hero-title">Wine, spirits &amp; <em>good advice.</em></h1>
          <p class="lead">Over 1,200 wines, a deep bourbon shelf and local craft beer, picked by people who taste what they sell. Tell us what you&rsquo;re cooking and we&rsquo;ll find the bottle.</p>
          <div class="btn-row hero-ctas">
            <a class="btn btn--accent btn--lg" href="tel:${b.tel}">${icon("phone")} Call ${b.phone}</a>
            <a class="btn btn--outline btn--lg" href="#visit">Hours &amp; directions</a>
          </div>
          <ul class="hero-points"><li>${icon("clock")} Open 7 days a week</li><li>${icon("pin")} Free parking out front</li></ul>
        </div>
        <div class="hero-photo">${pic(F, "hero", "Shelves of wine bottles beside a leather bar stool in a warmly lit shop.", { sizes: "(min-width: 900px) 40vw, 100vw", eager: true })}</div>
      </div>
    </section>

    <section class="section section--surface" id="visit" aria-labelledby="visit-title">
      <div class="container area-grid">
        <div>
          <p class="rule">Visit</p>
          <h2 id="visit-title">Come in and browse.</h2>
          <p class="lead">In the corner shops on the south side of Leawood, two minutes off the highway. Look for the green awning.</p>
          <ul class="check-list"><li>${icon("check")} Curbside pickup: call ahead and we bring it out</li><li>${icon("check")} Chilled white, rosé and sparkling always ready</li><li>${icon("check")} Free tastings Friday 4&ndash;7pm</li></ul>
        </div>
        <div class="info-card">
          <h3>${icon("clock")} Store hours</h3>
          ${hoursTable(b.hours, "Store hours")}
          <p class="note" style="margin-top:12px">Holiday hours are posted here two weeks ahead.</p>
        </div>
      </div>
    </section>

    <section class="section" id="carry" aria-labelledby="carry-title">
      <div class="container">
        <div class="section-head"><p class="rule">On the shelves</p><h2 id="carry-title">What we carry.</h2></div>
        <div class="carry">
          <div class="reveal"><span class="icon">${icon("glass")}</span><h3>Wine</h3><p>Everyday reds under $15 to cellar-worthy bottles, organized by region and style.</p></div>
          <div class="reveal"><span class="icon">${icon("bottle")}</span><h3>Whiskey &amp; bourbon</h3><p>Over 300 whiskeys, small-batch bourbon and a few hard-to-find allocated bottles each season.</p></div>
          <div class="reveal"><span class="icon">${icon("drop")}</span><h3>Craft beer &amp; seltzer</h3><p>Kansas and Missouri breweries on rotation, singles to build your own six-pack.</p></div>
          <div class="reveal"><span class="icon">${icon("gift")}</span><h3>Mixers &amp; gifts</h3><p>Bitters, syrups, glassware, tonic and soda, and gift bags at the counter.</p></div>
        </div>
        <div class="grid grid--2" style="margin-top:28px">
          <figure class="card" style="margin:0">${pic(F, "shop", "A cozy shop corner with wooden wine shelves and a window.", { sizes: "(min-width: 640px) 50vw, 100vw" })}</figure>
          <figure class="card" style="margin:0">${pic(F, "racks", "Wooden racks of bottles seen through the open doors of a shop.", { sizes: "(min-width: 640px) 50vw, 100vw" })}</figure>
        </div>
      </div>
    </section>

    <section class="section section--surface" id="specials" aria-labelledby="specials-title">
      <div class="container" style="max-width:900px">
        <div class="section-head"><p class="rule">This week</p><h2 id="specials-title">Weekly specials.</h2><p class="lead">New picks every Thursday. While supplies last.</p></div>
        <table class="specials">
          <caption>Sample specials for this demo (fictional products and prices)</caption>
          <thead><tr><th scope="col">Bottle</th><th scope="col" class="num">Price</th></tr></thead>
          <tbody>
            <tr><td><strong>House Cabernet Sauvignon</strong><span class="kind">Red wine &middot; California &middot; 750ml</span></td><td class="num"><span class="was">$18.99</span><span class="now">$14.99</span></td></tr>
            <tr><td><strong>Coastal Sauvignon Blanc</strong><span class="kind">White wine &middot; New Zealand &middot; 750ml</span></td><td class="num"><span class="was">$16.99</span><span class="now">$12.99</span></td></tr>
            <tr><td><strong>Small-Batch Kentucky Bourbon</strong><span class="kind">Bourbon &middot; 90 proof &middot; 750ml</span></td><td class="num"><span class="was">$39.99</span><span class="now">$32.99</span></td></tr>
            <tr><td><strong>Prairie Brewing Variety Pack</strong><span class="kind">Craft beer &middot; 12 cans</span></td><td class="num"><span class="was">$21.99</span><span class="now">$18.99</span></td></tr>
            <tr><td><strong>Mix any 6 wines</strong><span class="kind">Every bottle in the store</span></td><td class="num"><span class="now">10% off</span></td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="section" id="services" aria-labelledby="services-title">
      <div class="container split">
        <div>
          <p class="rule">Gifts &amp; events</p>
          <h2 id="services-title">Parties, gifts and hard-to-find bottles.</h2>
          <ul class="check-list">
            <li>${icon("check")} <span><strong>Gift baskets</strong> made to order, from $45</span></li>
            <li>${icon("check")} <span><strong>Party orders</strong> with a buy-back on unopened bottles</span></li>
            <li>${icon("check")} <span><strong>Wedding and event planning</strong>: tell us the guest count, we do the math</span></li>
            <li>${icon("check")} <span><strong>Special orders</strong> for anything our distributors carry</span></li>
          </ul>
          <div class="age-note">${icon("shield")}<p>You must be 21 or older to purchase. We check ID for every sale, including curbside. Please enjoy responsibly.</p></div>
        </div>
        ${pic(F, "glasses", "Two wine glasses on a dark wooden table in soft light.", { sizes: "(min-width: 900px) 45vw, 100vw" })}
      </div>
    </section>

    <section class="section section--surface" id="reviews" aria-labelledby="reviews-title">
      <div class="container">
        <div class="section-head"><p class="rule">Reviews</p><h2 id="reviews-title">Regulars say.</h2></div>
        ${reviews([
          ["Told them what I was grilling and my budget. Walked out with a bottle that made the whole dinner.", "Customer, Leawood"],
          ["They planned the drinks for our daughter&rsquo;s wedding and took back what we didn&rsquo;t open. So easy.", "Customer, Overland Park"],
          ["Best bourbon selection on this side of town, and they remember what I like.", "Customer, Olathe"],
        ])}
      </div>
    </section>

    <section class="section" id="order" aria-labelledby="order-form-title">
      <div class="container" style="max-width:820px">
        ${demoForm({ id: "order-form", title: "Request a special order or gift basket", intro: "Tell us what you&rsquo;re looking for. We call you when it&rsquo;s in. Pay and show ID at pickup.", submit: "Send my request", fields: [
          `<div class="form-row--2">${nameField("lq")}${phoneField("lq")}</div>`,
          emailField("lq"),
          choices("request", "What can we help with?", ["Special order", "Gift basket", "Party or event", "Something else"], { required: true }),
          field("lq-details", "Details", textarea("details", `placeholder="Example: a gift basket around $75 with a red wine and chocolates, for Friday"`), { required: true }),
        ] })}
      </div>
    </section>`,
  });
}

/* ------------------------------------------------------------------ LAW OFFICE */
export function law() {
  const F = "law-office";
  const b = {
    name: "Linden Row Law", sub: "Family Law &amp; Estate Planning &middot; Overland Park", phone: "(913) 555-0119", tel: "+19135550119",
    theme: "theme-law", themeColor: "#14213d",
    fonts: fonts("family=Libre+Baskerville:wght@400;700&amp;family=Source+Sans+3:wght@400..700"),
    logo: `<rect width="40" height="40" rx="2" fill="#14213d"/><path d="M20 9v22M13 31h14M10 14h20M10 14l-3.5 8a3.6 3.6 0 0 0 7 0Zm20 0-3.5 8a3.6 3.6 0 0 0 7 0Z" stroke="#c9a45c" stroke-width="1.7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`,
    nav: [["#practice", "Practice areas"], ["#about", "About"], ["#process", "First consultation"], ["#feedback", "Client feedback"], ["#contact", "Contact"]],
    barHref: "#contact", barLabel: "Consultation",
    headerCta: `<a class="btn btn--dark header-call" href="tel:+19135550119">${icon("phone")} (913) 555-0119</a>`,
    footerAbout: "Family law and estate planning for Johnson County families. Consultations by appointment.",
    hours: [["Mon&ndash;Thu", "8:30am&ndash;5pm"], ["Friday", "8:30am&ndash;noon"], ["Evenings", "By appointment"]],
    legal: [
      "<strong>Attorney advertising.</strong> The information on this website is for general information only. It is not legal advice, and reading it or contacting the firm does not create an attorney-client relationship. Please do not send confidential information until we have agreed to represent you.",
      "Past results do not guarantee a similar outcome. Client feedback on this demo is fictional.",
      "Linden Row Law and the attorney named here are fictional. This is a sample website for demonstration only.",
    ],
  };
  return page(b, {
    title: "Linden Row Law | Family Law &amp; Estate Planning Attorney, Overland Park, KS (sample)",
    description: "Sample website for a fictional solo law office in Overland Park, KS, focused on family law and estate planning.",
    preload: preload(F, "hero", "(min-width: 900px) 38vw, 100vw"),
    main: `
    <section class="hero hero--law on-dark" aria-labelledby="hero-title">
      <div class="container hero-grid">
        <div>
          <p class="eyebrow">Overland Park, Kansas</p>
          <h1 id="hero-title">Clear counsel for life&rsquo;s important decisions.</h1>
          <hr class="gold-rule">
          <p class="lead">Divorce, custody, adoption, wills and trusts. Practical guidance from one attorney who handles your matter personally, from the first call to the final signature.</p>
          <div class="btn-row hero-ctas">
            <a class="btn btn--accent btn--lg" href="tel:${b.tel}">${icon("phone")} Call ${b.phone}</a>
            <a class="btn btn--outline btn--lg" href="#contact">Request a consultation</a>
          </div>
        </div>
        <div class="hero-photo">${pic(F, "hero", "Rows of old leather-bound books on a wooden library shelf.", { sizes: "(min-width: 900px) 38vw, 100vw", eager: true })}</div>
      </div>
    </section>

    <section class="section" id="practice" aria-labelledby="practice-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Practice areas</p><h2 id="practice-title">Two areas of focus, practiced carefully.</h2></div>
        <div class="practice">
          <article class="reveal">
            <h3>Family law</h3>
            <ul>
              <li><strong>Divorce</strong><span>Contested and uncontested, with an emphasis on fair, workable settlements.</span></li>
              <li><strong>Child custody &amp; parenting plans</strong><span>Schedules that put children first, and modifications when life changes.</span></li>
              <li><strong>Child support &amp; maintenance</strong><span>Calculations, agreements and enforcement.</span></li>
              <li><strong>Adoption</strong><span>Stepparent and private adoptions.</span></li>
            </ul>
          </article>
          <article class="reveal">
            <h3>Estate planning</h3>
            <ul>
              <li><strong>Wills</strong><span>Simple and complete wills, including guardians for minor children.</span></li>
              <li><strong>Revocable living trusts</strong><span>Avoid probate and keep family matters private.</span></li>
              <li><strong>Powers of attorney &amp; health care directives</strong><span>Someone you trust can act for you if needed.</span></li>
              <li><strong>Probate &amp; trust administration</strong><span>Guidance for families after a loss.</span></li>
            </ul>
            <p class="fee">Most estate plans are offered for a flat fee, quoted at the first meeting.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section--tint" id="about" aria-labelledby="about-title">
      <div class="container bio">
        <div class="monogram" role="img" aria-label="Firm monogram">LR</div>
        <div>
          <p class="eyebrow">About the firm</p>
          <h2 id="about-title">A small practice, by design.</h2>
          <p class="lead">Linden Row Law is a solo practice. When you call, you reach the attorney handling your case, not a call center.</p>
          <p>Attorney Morgan Linden (fictional attorney) has focused on family law and estate planning for over fifteen years, helping Johnson County families through divorce, custody changes, adoption and planning for the future. (Fictional attorney and biography for this sample.)</p>
          <ul class="creds">
            <li>Licensed to practice in Kansas (sample biography)</li>
            <li>Trained family law mediator (sample biography)</li>
            <li>Evening and video appointments available</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="section" id="process" aria-labelledby="process-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Your first consultation</p><h2 id="process-title">What to expect.</h2></div>
        <ol class="steps">
          <li class="reveal"><h3>A short call</h3><p>We check for conflicts of interest and set a time that works for you.</p></li>
          <li class="reveal"><h3>A one-hour meeting</h3><p>In the office or by video. We listen, explain your options and answer questions.</p></li>
          <li class="reveal"><h3>A clear plan</h3><p>You leave with next steps and a written fee estimate. No pressure to decide that day.</p></li>
        </ol>
      </div>
    </section>

    <section class="section section--tint" id="feedback" aria-labelledby="feedback-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Client feedback</p><h2 id="feedback-title">In clients&rsquo; words.</h2></div>
        ${reviews([
          ["Calm, organized and honest about what to expect. I always knew where my case stood.", "Family law client, Overland Park"],
          ["Our trust was explained in plain English. We finally have a plan for our kids.", "Estate planning clients, Leawood"],
          ["Responsive during the hardest year of my life. Every call returned the same day.", "Family law client, Olathe"],
        ], "Sample client feedback written for this demo; not from real clients. Past results do not guarantee a similar outcome.")}
      </div>
    </section>

    <section class="section" id="contact" aria-labelledby="contact-form-title">
      <div class="container area-grid">
        <div>
          <p class="eyebrow">Contact</p>
          <h2>Request a consultation.</h2>
          <p class="lead">Call during office hours, or send a brief note and we&rsquo;ll reply within one business day.</p>
          <div class="info-card" style="margin-top:20px">
            <h3>${icon("clock")} Office hours</h3>
            ${hoursTable(b.hours, "Office hours")}
            <p class="note" style="margin-top:12px">Office in Overland Park. Meetings by appointment; video consultations available.</p>
          </div>
        </div>
        ${demoForm({ id: "contact-form", title: "Consultation request", submit: "Request a consultation", status: "On a real firm&rsquo;s site this note would reach the attorney. On this sample, nothing was sent or stored.", fields: [
          `<p class="confidential">Please share only a brief description. Do not include confidential details; submitting this form does not create an attorney-client relationship.</p>`,
          nameField("lw"), phoneField("lw"), emailField("lw", true),
          field("lw-area", "Area of law", select("area", ["Divorce or separation", "Custody or parenting plan", "Child support", "Adoption", "Will or trust", "Probate", "Something else"]), { required: true }),
          field("lw-brief", "Brief description", textarea("brief"), { hint: "One or two sentences is plenty." }),
          choices("contact", "Best way to reach you", ["Phone", "Email"], { required: true }),
        ] })}
      </div>
    </section>`,
  });
}

/* ------------------------------------------------------------------ BAKERY */
export function bakery() {
  const F = "bakery";
  const b = {
    name: "Butter &amp; Bloom", sub: "Bakery &amp; Cakes &middot; Olathe, KS", phone: "(913) 555-0153", tel: "+19135550153",
    theme: "theme-bakery", themeColor: "#3b2420",
    fonts: fonts("family=Fraunces:ital,opsz,wght@0,9..144,500..700;1,9..144,500&amp;family=Nunito:wght@400..800"),
    logo: `<rect width="40" height="40" rx="20" fill="#f6b7c5"/><path d="M11 24h18l-2 7H13Z" fill="#3b2420"/><path d="M12 24c0-5 3.5-9 8-9s8 4 8 9" fill="#fff8f1" stroke="#3b2420" stroke-width="1.8"/><circle cx="20" cy="11.5" r="2.5" fill="#9c3556"/>`,
    nav: [["#menu", "Menu"], ["#cakes", "Custom cakes"], ["#daily", "Daily bread"], ["#visit", "Visit"], ["#order", "Order a cake"]],
    barHref: "#order", barLabel: "Order a cake",
    footerAbout: "Scratch-made cakes, pastries and bread, baked every morning in Olathe.",
    hours: [["Tue&ndash;Fri", "7am&ndash;6pm"], ["Saturday", "7am&ndash;3pm"], ["Sun&ndash;Mon", "Closed"]],
  };
  return page(b, {
    title: "Butter &amp; Bloom Bakery | Custom Cakes &amp; Pastries in Olathe, KS (sample)",
    description: "Sample website for a fictional bakery in Olathe, KS: custom cakes, pastries, daily bread and an online cake order form.",
    preload: preload(F, "hero", "(min-width: 900px) 42vw, 100vw"),
    main: `
    <section class="hero hero--split" aria-labelledby="hero-title">
      <div class="container hero-grid">
        <div>
          <p class="eyebrow">Scratch bakery &middot; Olathe</p>
          <h1 id="hero-title">Cakes worth <em>celebrating.</em></h1>
          <p class="lead">Birthday and wedding cakes, fresh pastries and slow-rise bread, made from scratch every morning with real butter and local eggs.</p>
          <div class="btn-row hero-ctas">
            <a class="btn btn--dark btn--lg" href="#order">Order a custom cake</a>
            <a class="btn btn--accent btn--lg" href="tel:${b.tel}">${icon("phone")} Call ${b.phone}</a>
          </div>
          <ul class="hero-points"><li>${icon("check")} Order 7 days ahead</li><li>${icon("check")} Gluten-free options</li><li>${icon("check")} Local delivery</li></ul>
        </div>
        <div class="hero-photo">
          ${pic(F, "hero", "A bakery case of fruit tarts, raspberry cakes and chocolate pastries.", { sizes: "(min-width: 900px) 42vw, 100vw", eager: true })}
          <p class="sticker">Fresh daily from 7am</p>
        </div>
      </div>
    </section>

    <section class="section" id="menu" aria-labelledby="menu-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Menu highlights</p><h2 id="menu-title">Baker&rsquo;s favorites.</h2><p class="lead">A taste of the case. The full menu changes with the seasons.</p></div>
        <div class="grid grid--4 menu-grid">
          <article class="card reveal">${pic(F, "cake", "A round cake with glossy orange glaze, fresh strawberries and chocolate shards.")}<div class="card-body"><h3>Signature cakes <span class="price">from $38</span></h3><p class="muted">Six-inch and eight-inch rounds, ready to take home.</p></div></article>
          <article class="card reveal">${pic(F, "kids-cake", "A two-tier cake decorated with fondant clouds, balloons and a little elephant.")}<div class="card-body"><h3>Kids&rsquo; birthday <span class="price">from $65</span></h3><p class="muted">Themes, characters and smash cakes for first birthdays.</p></div></article>
          <article class="card reveal">${pic(F, "pastry", "Shelves of croissants, baguettes and sweet buns in a bakery case.")}<div class="card-body"><h3>Pastries <span class="price">from $3.75</span></h3><p class="muted">Butter croissants, cinnamon rolls, seasonal danishes.</p></div></article>
          <article class="card reveal">${pic(F, "bread", "Three round rustic loaves with seeds and wheat stalks on a wooden board.")}<div class="card-body"><h3>Artisan bread <span class="price">from $7</span></h3><p class="muted">Sourdough, seeded rye and a Saturday brioche.</p></div></article>
        </div>
      </div>
    </section>

    <section class="section section--tint" id="cakes" aria-labelledby="cakes-title">
      <div class="container split">
        <div>
          <p class="eyebrow">Custom cakes</p>
          <h2 id="cakes-title">Your idea, our oven.</h2>
          <ol class="cake-steps">
            <li><b>1</b><p><strong>Tell us your idea</strong> with the order form below: date, size, flavor and a photo or two for inspiration.</p></li>
            <li><b>2</b><p><strong>We call you within a day</strong> to confirm the design and the price. A 50% deposit holds your date.</p></li>
            <li><b>3</b><p><strong>Pick up or delivery</strong>: free pickup in Olathe, or local delivery from $20.</p></li>
          </ol>
          <p class="note">Wedding cakes include a tasting box for two. Please order at least 7 days ahead (3 weeks for weddings).</p>
        </div>
        <figure class="card" style="margin:0">${pic(F, "case", "A glass display full of frosted layer cakes and cheesecakes.", { sizes: "(min-width: 900px) 45vw, 100vw" })}</figure>
      </div>
    </section>

    <section class="section" id="daily" aria-labelledby="daily-title">
      <div class="container area-grid">
        <div>
          <p class="eyebrow">Daily bread</p>
          <h2 id="daily-title">Out of the oven.</h2>
          <p class="lead">Come early: our bread usually sells out by noon.</p>
          <ul class="daily">
            <li><span>Tuesday</span><strong>Country sourdough</strong></li>
            <li><span>Wednesday</span><strong>Seeded rye</strong></li>
            <li><span>Thursday</span><strong>Olive &amp; rosemary</strong></li>
            <li><span>Friday</span><strong>Challah</strong></li>
            <li><span>Saturday</span><strong>Brioche &amp; baguettes</strong></li>
          </ul>
        </div>
        <div id="visit" class="info-card">
          <h3>${icon("pin")} Visit the bakery</h3>
          <p>On the Olathe square, next to the bookshop. Street parking out front.</p>
          ${hoursTable(b.hours)}
        </div>
      </div>
    </section>

    <section class="section section--tint" id="reviews" aria-labelledby="reviews-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Reviews</p><h2 id="reviews-title">Sweet words.</h2></div>
        ${reviews([
          ["The elephant cake for our son&rsquo;s first birthday was too cute to cut. And it tasted even better.", "Parent, Olathe"],
          ["Our wedding cake was exactly the sketch I brought in. Guests are still talking about the lemon layer.", "Bride, Lenexa"],
          ["Saturday croissant run is a family tradition now.", "Regular, Gardner"],
        ])}
      </div>
    </section>

    <section class="section" id="order" aria-labelledby="order-form-title">
      <div class="container" style="max-width:860px">
        ${demoForm({ id: "order-form", title: "Order a custom cake", intro: "Send your idea and we&rsquo;ll call to confirm the design and price. Nothing is charged online.", submit: "Send my cake request", status: "On a real bakery&rsquo;s site this would reach the baker, who calls you to confirm. On this sample, nothing was sent or stored.", fields: [
          `<div class="form-row--2">${nameField("bk")}${phoneField("bk")}</div>`,
          emailField("bk"),
          `<div class="form-row--2">${field("bk-date", "Date needed", input("date", "date", `data-lead-days="7"`), { required: true, hint: "At least 7 days from today." })}${field("bk-servings", "Servings", select("servings", ["6&ndash;8 (6-inch)", "12&ndash;16 (8-inch)", "20&ndash;24 (10-inch)", "30&ndash;50 (two tiers)", "50+ (wedding)"]), { required: true })}</div>`,
          `<div class="form-row--2">${field("bk-flavor", "Cake flavor", select("flavor", ["Vanilla bean", "Chocolate fudge", "Lemon", "Red velvet", "Strawberry", "Gluten-free vanilla"]))}${field("bk-frosting", "Frosting", select("frosting", ["Vanilla buttercream", "Chocolate buttercream", "Cream cheese", "Fondant finish"]))}</div>`,
          field("bk-design", "Design ideas", textarea("design", `placeholder="Example: blue and white, clouds and a little elephant, &quot;Happy 1st Birthday, Theo&quot;"`)),
          choices("handoff", "Pickup or delivery?", ["Pickup in Olathe", "Local delivery"], { required: true }),
        ] })}
      </div>
    </section>`,
  });
}

/* ------------------------------------------------------------------ SALON */
export const salonBiz = {
  name: "Studio Marlow", sub: "Hair salon &middot; Lenexa, KS", phone: "(913) 555-0146", tel: "+19135550146",
  theme: "theme-salon", themeColor: "#1b1917",
  fonts: fonts("family=DM+Serif+Display:ital@0;1&amp;family=Manrope:wght@400..800"),
  logo: `<rect width="40" height="40" fill="#1b1917"/><text x="20" y="28" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="#faf7f3">M</text><path d="M10 33h20" stroke="#c97a5d" stroke-width="2"/>`,
  footerAbout: "A modern, welcoming hair studio in Lenexa: cuts, color and styling for every hair type.",
  hours: [["Tue&ndash;Thu", "10am&ndash;8pm"], ["Fri", "9am&ndash;6pm"], ["Sat", "8am&ndash;4pm"], ["Sun&ndash;Mon", "Closed"]],
};
export const salonPrices = [
  ["Cut &amp; style", [["Women&rsquo;s cut", "Shampoo, cut and blow-dry", "$58+"], ["Men&rsquo;s cut", "Clipper or scissor cut", "$34+"], ["Kids&rsquo; cut", "12 and under", "$26"], ["Blowout", "Wash and styled blow-dry", "$40"], ["Special occasion style", "Updo or curls", "$75+"]]],
  ["Color", [["Root touch-up", "Single process, up to 1 inch", "$75+"], ["All-over color", "Single process", "$95+"], ["Partial highlights", "Foils, top and sides", "$110+"], ["Balayage", "Hand-painted, includes toner", "$175+"], ["Gloss / toner", "Shine and tone refresh", "$45"]]],
];
export function priceList() {
  return `<div class="price-list">
${salonPrices.map(([h, rows]) => `          <div class="reveal">
            <h3>${h}</h3>
            <dl>
${rows.map(([n, d, p]) => `              <div class="row"><dt>${n}<span>${d}</span></dt><span class="dots" aria-hidden="true"></span><dd>${p}</dd></div>`).join("\n")}
            </dl>
          </div>`).join("\n")}
        </div>`;
}
export function salon() {
  const F = "salon";
  const b = {
    ...salonBiz,
    nav: [["#services", "Services &amp; prices"], ["#looks", "Our work"], ["#reviews", "Reviews"], ["#visit", "Visit"], ["#book", "Book"]],
    headerCta: `<a class="btn btn--accent header-call" href="#book">Book now</a>`,
    barHref: "#book", barLabel: "Book now",
  };
  return page(b, {
    title: "Studio Marlow | Hair Salon in Lenexa, KS (sample)",
    description: "Sample website for a fictional hair salon in Lenexa, KS: services and prices, our work, hours and online booking.",
    preload: preload(F, "hero", "100vw"),
    main: `
    <section class="hero hero--editorial" aria-labelledby="hero-title">
      <div class="container">
        <div class="hero-top">
          <div>
            <p class="eyebrow">Hair studio &middot; Lenexa</p>
            <h1 id="hero-title">Hair that feels like <em>you.</em></h1>
          </div>
          <div>
            <p class="lead">Precision cuts, lived-in color and blowouts, in a calm, light-filled studio. New clients welcome.</p>
            <div class="btn-row hero-ctas">
              <a class="btn btn--accent btn--lg" href="#book">Book now</a>
              <a class="btn btn--outline btn--lg" href="tel:${b.tel}">${icon("phone")} ${b.phone}</a>
            </div>
          </div>
        </div>
        <div class="hero-photo">${pic(F, "hero", "A bright modern salon with black styling chairs, round mirrors and a brick wall.", { sizes: "100vw", eager: true })}</div>
      </div>
    </section>

    <section class="section" id="services" aria-labelledby="services-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Services &amp; prices</p><h2 id="services-title">The menu.</h2><p class="lead">Prices start at the amount shown and depend on hair length and stylist. Sample prices for this demo.</p></div>
        ${priceList()}
        <div class="offer" style="margin-top:32px"><p style="margin:0"><strong>New here?</strong> Take 15% off your first color service. Mention the website when you book.</p></div>
      </div>
    </section>

    <section class="section section--tint" id="looks" aria-labelledby="looks-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Our work</p><h2 id="looks-title">Fresh from the chair.</h2></div>
        <div class="look-grid">
          <figure class="reveal">${pic(F, "blowout", "A stylist blow-drying a client's hair with a round brush.", { sizes: "(min-width: 900px) 33vw, 50vw" })}<figcaption>Blowout</figcaption></figure>
          <figure class="reveal">${pic(F, "color", "Two colorists in gloves painting highlights on a client's hair.", { sizes: "(min-width: 900px) 33vw, 50vw" })}<figcaption>Color</figcaption></figure>
          <figure class="reveal">${pic(F, "curls", "A stylist curling a client's long highlighted hair.", { sizes: "(min-width: 900px) 33vw, 50vw" })}<figcaption>Styling</figcaption></figure>
        </div>
      </div>
    </section>

    <section class="section" id="reviews" aria-labelledby="reviews-title">
      <div class="container">
        <div class="section-head"><p class="eyebrow">Reviews</p><h2 id="reviews-title">Kind words.</h2></div>
        ${reviews([
          ["Finally a balayage that grows out beautifully. I went three months between appointments.", "Client, Lenexa"],
          ["Booked online at 10pm, in the chair the next morning. The cut is exactly what I asked for.", "Client, Shawnee"],
          ["Calm, friendly, and nobody rushes you. My favorite hour of the month.", "Client, Overland Park"],
        ])}
      </div>
    </section>

    <section class="section section--tint" id="visit" aria-labelledby="visit-title">
      <div class="container area-grid">
        <div><p class="eyebrow">Visit</p><h2 id="visit-title">Find the studio.</h2><p class="lead">In the shops at the heart of Lenexa, with free parking right outside. Walk-ins welcome when a chair is open.</p></div>
        <div class="info-card"><h3>${icon("clock")} Hours</h3>${hoursTable(b.hours)}</div>
      </div>
    </section>

    <section class="section" id="book" aria-labelledby="book-title">
      <div class="container">
        <div class="book-panel on-dark">
          <p class="eyebrow">Book online</p>
          <h2 id="book-title">Book your appointment.</h2>
          <p class="lead">On a real site, this button opens the booking app the salon already uses (Square, Booksy, Vagaro or similar). On this sample it is a placeholder link. (A Starter site links to your booking app; a Plus site has booking built in.)</p>
          <div class="btn-row"><a class="btn btn--accent btn--lg" href="#book">${icon("calendar")} Book now (demo link)</a><a class="btn btn--outline btn--lg" href="tel:${b.tel}">${icon("phone")} Or call ${b.phone}</a></div>
        </div>
        <div style="margin-top:28px;max-width:820px">
          ${demoForm({ id: "contact-form", title: "Have a question first?", submit: "Send my question", fields: [
            `<div class="form-row--2">${nameField("sl")}${phoneField("sl")}</div>`,
            emailField("sl"),
            field("sl-q", "Your question", textarea("question"), { required: true }),
          ] })}
        </div>
      </div>
    </section>`,
  });
}
