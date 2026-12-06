# sunflowerwebco.com

**Live:** <https://sunflowerwebco.com>  ·  **Sample sites:** <https://sunflowerwebco.com/samples/>

The business site for Sunflower Web Co., a one-person web design studio for local service
companies in Overland Park and Johnson County, KS, plus 10 sample client sites (8 one-page trade sites, a
5-page site and an 8-page site with a booking demo).

**How it was built:** Adam Spence wrote the brief, made every design and content decision and
reviewed each release. The code was written by AI coding agents (Claude Code) that he directs.
Every change goes through the automated checks below (layout at four screen sizes, contrast of
every rendered text element, keyboard focus, links, honesty words, page weight) before it
deploys to Netlify.

Stack: plain HTML, CSS and a little vanilla JavaScript; Node scripts with headless Chrome for
checks and image builds; Netlify hosting and forms.

---

## Notes

Adam's own business site for **Sunflower Web Co.** One page plus a thanks page and a 404,
plain HTML + CSS + a little vanilla JavaScript (about 3 KB). No framework, no build step.
Built on the same approach as the Maple & Main sample (`../sample-local-service-site`).

- **Everything that gets published lives in `site/`.** Deploy only that folder.
- All facts on the page come from Adam's brief. There are no clients, reviews, ratings,
  awards or figures on the site, and nothing should be added until it is real.
  The pricing badge on Standard says "Recommended" (Adam's pick), not "Most popular":
  with no clients yet, nothing is popular.

## Files

```
site/                     EVERYTHING THAT GETS PUBLISHED (deploy this folder)
  index.html              the whole site (one page, anchor navigation)
  thanks.html             where the contact form lands after a send (noindex)
  404.html                Netlify serves this for unknown addresses (noindex)
  css/styles.css          all styling; colour, type and motion tokens at the top
  js/main.js              mobile menu, header shadow, call bar, scroll reveal
  images/                 screenshots of the Maple & Main sample (WebP + JPG, two widths each)
  favicon.svg             the sunflower mark (source for the PNG icons)
  favicon-32.png, apple-touch-icon.png, og-image.jpg   generated, see below
  robots.txt, sitemap.xml point at https://sunflowerwebco.com/
  _headers                Netlify response headers (security + caching); not a page

tools/                    never published
  check-site.mjs          the automated check (below)
  chrome.mjs              shared helper: headless Chrome + a tiny local server
  make-sample-shots.mjs   re-renders site/images/sample-* from the live sample site
  make-share-assets.mjs   renders og-image.jpg and the PNG icons
  og-image.html           source of the share image
screenshots/              check-script screenshots and JSON report, never published
```

## Preview

```
python -m http.server 8124 --bind 127.0.0.1 --directory site
```

Then open <http://127.0.0.1:8124/>. (The contact form only works once it is on Netlify.)

## Check it after any change

```
node tools/check-site.mjs
```

Needs Node 22+ and Chrome or Edge, nothing else. Serves `site/` itself. At 320, 375, 768 and
1280 px it checks horizontal scroll, the contrast of **every rendered text element** against
its real background (gradients, see-through layers and the worst point of each glow
included), keyboard focus never hidden under the sticky header or call bar (real Tab and
Shift+Tab presses), anchor landing, the mobile menu, the call bar, the smallest text, reduced
motion, fonts, console errors and failed requests. Once it checks every link on every page
(the sample site link is fetched live), alt text and SVG labels, heading order, landmarks,
the Netlify form, canonical / Open Graph tags, JSON-LD, robots and sitemap, the colour-token
pairs, the thanks and 404 pages, a list of "honesty words" (reviews, awards, most popular,
"N clients"...), and that `README.md`, `tools/` and `screenshots/` are not published.
It writes screenshots and `PREFIX-report.json` into `screenshots/` (`PREFIX` defaults to `v1`)
and ends with PASS or FAIL.

## Colour rules

Midnight pine (`--color-ink`) base, sunflower gold to amber accent, sage/teal secondary,
warm paper light sections. **Gold is 1.9:1 on white: never use it as text or icons on a light
background.** On light, use `--color-amber-text` (warm) or `--color-brand` (teal) instead;
gold is a fill behind ink text, or text/icons on the dark sections. The check script fails if
any rendered text drops under 4.5:1 (3:1 for large text).

## Deploy (Netlify)

Publish the `site` folder only. The contact form has `data-netlify="true"` and a honeypot
(`bot-field`); Netlify detects it on deploy. Turn on an email notification for the
`contact` form under **Forms** so messages reach adam@sunflowerwebco.com. The share image
and canonical already point at `https://sunflowerwebco.com/`; after DNS is live, paste
the address into a link-preview checker to confirm the image shows.

## Regenerate assets

```
node tools/make-sample-shots.mjs      # after the sample site changes (hides Netlify's badge)
node tools/make-share-assets.mjs      # after favicon.svg or og-image.html change
```

## Sample sites (`site/samples/`)

Fictional businesses that show prospects what each tier looks like. They deploy with the
main site; every sample page is `noindex` and carries the "Sample website — fictional
business" strip. Only the gallery (`/samples/`) is in the sitemap.

```
site/samples/
  index.html              gallery: "Compare the tiers" + a card per trade (indexable)
  assets/                 samples.css (shared base), theme-<name>.css (one look per trade), samples.js
  thumbs/                 gallery thumbnails (made by tools/make-sample-thumbs.mjs)
  cleaning/ handyman/ pressure-washing/ tree-care/ liquor-store/ law-office/ bakery/ salon/
                          one-page Starter samples (index.html + images/)
  standard/               Standard example: the handyman business as 5 pages
  plus/                   Plus example: the salon as 8 pages, with a step-by-step booking demo
samples-originals/        full-size Unsplash photos + CREDITS.md (never published)
tools/samples-src/        page sources; tools/build-samples.mjs writes the HTML
```

All forms on the samples are demos: `method="dialog"` plus `data-demo`, so nothing is ever
sent (with or without JavaScript). Phone numbers are 555-01xx, email is `hello@example.com`,
reviews are labelled as samples, and the lawn sample is linked at its own Netlify address.

```
node tools/make-sample-images.mjs     # originals -> resized WebP + JPG (after adding or recropping a photo)
node tools/build-samples.mjs          # rewrite every sample page and the gallery from tools/samples-src/
node tools/make-sample-thumbs.mjs     # gallery thumbnails (then run build-samples.mjs again)
node tools/check-samples.mjs          # every sample page at 320/375/768/1280; PASS or FAIL
```

`check-samples.mjs` checks horizontal scroll and header overflow, console errors, failed
requests, anything sent, broken images, rendered text contrast (the same walker as
`check-site.mjs`), tap targets of 44px+, text under 12px, headings, landmarks, alt text,
form labels, noindex and the strip, every link, keyboard focus (visible ring, never hidden
under the header or call bar), reduced motion, the mobile menu, the call bar, every demo
form (any form without `method="dialog"` + `data-demo` fails), the booking flow
(earliest date is the visitor's local tomorrow; Sunday/Monday and out-of-hours times refused),
the bakery's 7-day lead time, oversized icons, headings touching buttons, page weight (fails over
1.5 MB), and that `site/` holds only web files. `SITE_DIR`, `OUT_DIR` and `CDP_PORT` let it
check a copy with planted faults. Screenshots at 375 and 1280 and
`check-samples-report.json` go to `screenshots/samples/`.
