# 48Taxi & Limo — public website

The rebuilt **48taxi.co**: React, pre-rendered to static HTML for SEO, hosted on Netlify with
Netlify Forms and Netlify Functions. Colours follow the current site (espresso brown, cream
text, amber `#FD9800` accents, orange `#F85A00` logo), with an editorial premium design:
Instrument Serif display type, film grain, glass surfaces, scroll reveals, image wipes,
count-up stats, marquees and smooth scrolling (all motion respects reduced-motion settings).

| Lighthouse (lab, mobile) | Old WordPress site | This site |
|---|---|---|
| Performance | 58 | 94–96 (desktop 100) |
| Accessibility | 87 | 100 |
| Best practices | 96 | 100 |
| SEO | 92 | 100 |
| Largest Contentful Paint | 14.2 s | ~2 s |
| Homepage weight | 6.8 MB | ~0.35 MB |

## What's inside

- **Existing URLs kept exactly** (`/book-now/`, `/schedule/`, `/gti/`, `/tour/`, …), so rankings and backlinks carry over.
- **Park & Travel** (`/park-and-travel/`): park at the Sackville lot for $1 a day, ride to YHZ for $48 each way. Its booking form (`src/components/ParkTravelForm.jsx`) has three steps and holds the customer's card for the total, like the airport booking form. The admin app shows one Park & Travel booking; accepting it charges the card and makes it two rides (going and coming back). The old URLs (`/parkfly/`, `/park-and-fly/`, `/park-fly/`) 301-redirect to it.
- **Never use another company's name for this service.** It was called Park & Fly until Park'N Fly objected; the site must only say Park & Travel. The parking guide compares the airport's own lots and our lot, not other companies'.
- **Retired services:** truck/container parking and car lockout & battery boost were removed. `/truck-container-parking/` and `/slim-jim/` 301-redirect to `/`; the build fails if those redirects are ever removed.
- **New keyword pages:** `/halifax-airport-taxi/`, `/halifax-limo-service/`, `/airport-shuttle-halifax/`, `/service-areas/` (+ Dartmouth, Bedford, Truro, Wolfville, Antigonish, New Glasgow, Kentville, Bridgewater, Lunenburg), `/halifax-airport-limo/`, `/tour/peggys-cove/`, `/corporate-hotel-transportation/`, `/faq/`.
- **One clean set of SEO tags per page** (the old site printed two of everything): title, description, canonical, robots, Open Graph, plus JSON-LD for `LocalBusiness`, `WebSite`, `WebPage`, `BreadcrumbList`, `TaxiService` and `FAQPage`.
- `sitemap.xml`, `robots.txt` and a `noindex` 404 page are generated at build time.
- 301 redirects in `netlify.toml` for WordPress leftovers (`/feed/`, `/wp-content/…`, old fare PDFs, `/sitemap.rss`, …) and friendly aliases (`/prices/`, `/tours/`, …).
- **Bookings go straight into the admin app.** The booking form posts to `/api/book` (`netlify/functions/book.mjs`), which passes the request to the 48 Taxi admin app; it shows up in the office's bookings list within seconds. Requests without a price (quotes, custom tours) are also stored by Netlify Forms as a backup (prepaid bookings aren't: they'd reach the office unpaid), and `submission-created` passes it on again if the first attempt failed (the admin app ignores a booking it already has).
- **Forms** (booking, contact, affiliate) are stored by Netlify Forms, with a honeypot to filter spam.
- **Functions:**
  - Fares are calculated in the browser: Google address suggestions plus Google's driving distance (`src/lib/maps.js`), priced with `src/lib/pricing.js`. `fare-estimate` is only a backup that uses a server key if one is set. Without any key, customers type addresses (or the distance) and the booking form shows a "from" price that the team confirms.
  - `submission-created` can email each form submission through Resend.

## Guides (blog)

Six local guides at `/guides/`, picked from Ahrefs keyword data for Canada (all low difficulty): CanaDream Halifax RV pickup, Halifax airport to downtown, airport parking vs a taxi, the cruise port, Peggy's Cove and Lunenburg & Mahone Bay.

- **Add a guide:** add its entry to `src/meta.js` (path under `/guides/`, title, description, `schema: ['article', 'faq']`, `date`, `img`), its body to `src/data/guides.js` (keyed by the slug) and its FAQs to `src/data/faqs.js`. The route, sitemap, breadcrumbs, article and FAQ structured data are added automatically.
- **Prices in guides** come from the fare formula in `src/lib/pricing.js`, so they follow price changes. Facts from other organizations (CanaDream hours, airport parking rates, bus fares) are linked under "Sources" on each guide: check them once a year.

## Homepage door scene (scroll animation)

Right under the hero, the homepage has a pinned, scroll-scrubbed scene (`src/components/DoorScene.jsx`):
as you scroll, the camera moves in on the chauffeur's hand, the door swings open towards you with warm
light coming out of the cabin, the camera flies through the door, and the "Step in" booking call to action appears.

It works today with the existing photo (the door panel is cut out and rotated in 3D, with no extra downloads).
To swap in a cinematic AI video, Apple-style:

1. Generate a 5–8 second clip in Sora, Higgsfield, Kling, Runway or Veo. Landscape 16:9, 1080p or larger. A prompt that works well:
   > Slow cinematic dolly-in, low angle, on a glossy black luxury sedan parked at night on a wet Halifax street.
   > A chauffeur in a dark suit and white gloves reaches for the rear door handle and slowly opens the door
   > towards the camera, revealing a warm amber-lit leather interior. The camera keeps moving forward into
   > the open door. Rain drops on the paint, shallow depth of field, moody espresso-brown and amber colour grade,
   > no text, no logos, steady camera, 24 fps.
2. Install ffmpeg once (`brew install ffmpeg` on macOS, `winget install ffmpeg` on Windows).
3. Run the converter, then check it with `npm run dev`:

```bash
npm run frames -- path/to/clip.mp4 --frames 120 --focus 0.6
```

   `--focus` is the horizontal point (0 to 1) kept in view on phones; point it at the door handle.
   This writes WebP frames to `public/sequence/door/` (desktop and mobile sets) and `src/data/door-sequence.json`.
   Commit both. Frames only download when a visitor gets near the scene.
4. To go back to the built-in 3D door: `npm run frames -- --clear`.

Visitors with "reduce motion" turned on see a still photo with the call to action instead.

## Prices come from the admin app

Every price on the site (distance fares, car surcharges, extras such as seats, pets and meet &
greet, waiting time, hourly rates, each tour, and Park & Travel) is set in the admin app's
**Prices** tab. The site loads them through `/api/rates` (cached about a minute); the defaults in
`src/lib/pricing.js` are used in the pre-rendered pages and if the admin can't be reached. Some
sentences in the FAQs and guides have numbers written in; update those, and `DEFAULT_RATES` and the
car surcharges in `src/lib/pricing.js`, by hand if the rates change. The airport fare tables take
their distances from `src/data/routes.js` and their prices from the office's rates.

**Tip:** when the booking is paid by card, the price box offers an optional tip for the driver
(No tip, 10%, 15%, 20% or Other). It's added to the card hold; a promo code never comes off it.

**Pets:** the booking form asks Dog / Cat / Other pet (with "Which animal?" for other) and how the
pet travels (soft carrier, hard carrier or crate, or on a leash). It goes to the office in the
luggage line, e.g. "Pets: Dog × 1, Other pet (Rabbit) × 1 (hard carrier or crate)", at the
office's price per pet.

## Vehicle, luggage and seat pictures (license before going public)

The booking form and the homepage fleet use cut-out pictures (transparent backgrounds) in `public/images/car-*` and `public/images/item-*`. For this demo they were copied from the same sources the current 48taxi.co booking form uses. **They belong to those sites, so get permission or licensed replacements before the site goes public.** Model years follow the current site.

| Picture | Source |
|---|---|
| Toyota Corolla | fastly.clutch.ca |
| Toyota Highlander (2024) | d2pcy90fy06bo7.cloudfront.net (dealer, London ON) |
| Lincoln MKX | platform.cstatic-images.com (Cars.com stock photo) |
| Dodge Grand Caravan (2020) | di-shared-assets.dealerinspire.com |
| Cadillac Escalade (2019) | content-images.carmax.com (Evox stock image) |
| Personal item | media.tatacroma.com |
| Small carry-on | ca.beistravel.com |
| Check-in (medium) | ca.monos.com |
| Sports / oversize case | winter-guncases.com |
| Pet carrier (dog) | petsdomain.com.au |
| Pet carrier (cat) | i5.walmartimages.com |
| Golf bag | sundaygolf.com |
| Stroller | bambinofurniture.com |
| Highback booster | ellaandelliot.com |
| Infant car seat | maxicosi.com |
| Camry, MKS, Suburban, large suitcase, garment case, backless booster | sent by the owner |
| Honda Odyssey (2018) | Wikimedia Commons, [photo by Kevauto](https://commons.wikimedia.org/wiki/File:2018_Honda_Odyssey_front_6.9.18.jpg), CC BY-SA 4.0, background removed. Free to use; the credit shows at the bottom of the privacy policy page (`src/data/credits.js`). |

Supplied by the owner (December 2026): Toyota Camry, Lincoln MKS, Chevy Suburban, large check-in suitcase, garment case and backless booster. These are manufacturer product photos, so the same permission note applies. Every car and item now has a picture. To add one, drop a transparent PNG in and run:

```bash
node scripts/add-cutout.mjs path/to/2024-camry.png car-camry
```

If a photo comes from Wikimedia Commons or another Creative Commons source, add its credit to `src/data/credits.js` so it shows in the footer.

(names: `car-corolla`, `car-camry`, `car-mks`, `car-highlander`, `car-mkx`, `car-caravan`, `car-odyssey`, `car-suburban`, `car-escalade`, `item-checkedLarge`, `item-garment`, `item-backless`, …)

## WhatsApp

WhatsApp uses the main number, (902) 789-7777 (`whatsappHref` in `src/data/site.js`), and opens a chat with a ready-made "I'd like to book a ride" message. It appears in the header, the phone action bar, the mobile menu, the hero, every call-to-action banner, the contact page, the footer and the booking confirmation. Make sure WhatsApp (ideally WhatsApp Business) is set up on that number.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173 (client-rendered, for editing)
npm run build      # client + server build, pre-render all pages, then SEO checks
npm run preview    # serves dist/ like Netlify (gzip, pretty URLs, 404) on :4173
```

`npm run build` fails if any page has a missing or duplicate title, description, canonical or H1, a broken internal link, invalid JSON-LD, or if any of the 16 legacy URLs is missing.

## Deploy on Netlify

1. Netlify → **Add new site → Import an existing project → GitHub** → choose `48taxi-public`. Build settings are read from `netlify.toml` (`npm run build`, publish `dist`, functions in `netlify/functions`).
2. **Forms:** Site configuration → Forms → **Enable form detection**, then redeploy once. Netlify finds the forms in `/__forms.html`. Add email notifications under Forms → Form notifications.
3. **Environment variables** (Site configuration → Environment variables):

   | Variable | Purpose |
   |---|---|
   | `ADMIN_URL` | **Needed for bookings to reach the admin app.** The admin app's address, e.g. `https://admin.48taxi.co` (no trailing path). |
   | `WEB_BOOKING_SECRET` | **Needed with `ADMIN_URL`.** A long random value; set the exact same value on the admin site. |
   | `VITE_GOOGLE_MAPS_KEY` | **Needed for automatic prices.** The Google Maps browser key (the same one the WordPress booking form uses). It powers address suggestions and the distance-based fare in the booking form, the fare calculator and the homepage search. In Google Cloud, enable Maps JavaScript API, Places API, Distance Matrix API and Directions API, and add this site's domains (e.g. `48taxi.co/*`, `*.netlify.app/*`) to the key's website restrictions. Redeploy after adding it. |
   | `GOOGLE_MAPS_API_KEY` | Optional backup: a server key restricted to the Routes API, used only if the browser lookup fails. |
   | `RESEND_API_KEY`, `NOTIFY_EMAIL`, `FROM_EMAIL` | Optional: email the other forms (contact, affiliate…) to your inbox via Resend. `FROM_EMAIL` must be on a domain you verified in Resend. Booking emails (to the customer and the office) are sent by the admin app. |
   | `SEND_CONFIRMATION=true` | Also email the customer a copy of those other forms. |
   **Bookings are prepaid.** A "Book now" ride priced by distance (airport, point to point) shows a card box in the "Your price" box (Stripe's Payment Element; it needs `STRIPE_PUBLISHABLE_KEY` on the admin site, which `/api/pay-config` passes on; the card calls go through `/api/pay/…` on this site, because some networks block `netlify.app`; the links the admin app emails and texts open `/pay/?t=…` and `/tip/?t=…` here, `src/pages/Pay.jsx`). One button checks the card, saves the booking and puts a **hold** on the card (the bank sets the money aside; nothing is charged until the office accepts the booking in the admin app, and rejecting it releases the hold): the exact fare, or the "from" price when the route couldn't be measured (the office charges any difference later to the saved card). **No card hold, no booking:** the office only gets the booking once the hold goes through. If the card fails, the form shows a pay step to try again. Without the card box (demo mode, or no publishable key) the customer goes to the admin app's payment page and back to `/book-now/?paid=REF`. Hourly and tour requests are priced by the office, which emails a payment link. Payments run in demo mode (test cards only) until the admin site gets a Stripe key.

   **My reservation:** `/my-reservation/` asks `/api/reservation`, which passes the lookup or request to the admin app with `WEB_BOOKING_SECRET`. Publish the admin app first: this page needs its `/api/reservation` route. Set `PUBLIC_SITE_URL` on the admin site to this site's address so emails link here.

   **Promo codes:** "Have a promo code?" in the price box asks `/api/promo` (which asks the admin app with `WEB_BOOKING_SECRET`) whether a code works, and shows the discount on the price and the card hold. The office makes the codes in the admin app; the admin app works the discount out again when the booking is saved.
4. Test on the `*.netlify.app` URL first: book a test ride and check it appears in the admin app's bookings list (and under Forms).
5. **Domain:** Domain management → add `48taxi.co` and `www.48taxi.co` (www redirects to the bare domain), update DNS at your registrar, and let Netlify issue HTTPS.

## Launch-day SEO checklist

- [ ] In WordPress, note any pages that aren't in the sitemap (drafts, landing pages). Add a redirect for each one in `netlify.toml`.
- [ ] Switch DNS. Then in Google Search Console, submit `https://48taxi.co/sitemap.xml` and use URL Inspection → Request indexing on `/`, `/halifax-airport-taxi/`, `/airport-shuttle-halifax/`, `/guides/halifax-airport-to-downtown/`, `/halifax-limo-service/`, `/halifax-airport-limo/`, `/schedule/` and `/tour/`.
- [ ] Check that `https://www.48taxi.co/` and `http://48taxi.co/` both 301 to `https://48taxi.co/`.
- [ ] Update Google Business Profile: website URL, hours (24/7), primary category kept as "Limousine service" (it ranks in the map results for "limo"; add taxi and airport shuttle as extra categories, don't switch the primary), address and phone matching the footer.
- [ ] Keep WordPress available (not deleted) for 30 days in case anything was missed.
- [ ] Don't buy backlink packages. The old profile is about 97% spam links. Build real citations instead (BBB, Birdeye, Yelp, TripAdvisor, hotel partners).

## Please confirm before launch (owner)

These are taken from the current site, but they conflict or are unclear:

1. **Address:** footer, contact page and Google business details use **169 Regency Park Drive, Halifax, NS** (the office). The Park & Travel page uses the lot at **344 Sackville Drive, Lower Sackville**.
2. **Hours:** the site says 24/7, but the old schema said Mon–Sun 09:00–17:00. This build uses **24/7**.
3. **Main phone:** (902) 789-7777 is primary, with (902) 488-8882 shown as the second number. The old toll-free 1 (866) number was removed on request.
4. **Pricing** follows the November 2026 pricing guide and lives in one file, `src/lib/pricing.js`: the higher of $48 or $2/km plus the vehicle surcharge, extras, and waiting time. The old flat fare tables (by area, by zone, and long distance) were removed. The office sets the per-km rate, minimum fare, long-trip rate, extra-stop price, each car's surcharge, hourly rates (from $60/hour) and tour prices (each per person or per group, see `src/data/tours.js`) in the admin app's Prices tab, and the admin re-checks website prices against them on its server; the website loads them through `/api/rates` (defaults in `DEFAULT_RATES` in `src/lib/pricing.js`, also used in a few FAQ and guide sentences, which don't update by themselves). Not covered by the guide, so kept as they were: the 15% minimum gratuity on prepaid and billed trips, and the 20% group discount outside HRM. Ride, tour and hourly prices include HST (nothing is added at checkout). Park & Travel prices are before tax.
5. **Per-person fares** ($20 / $30 / $60) were removed: no longer offered.
6. **Charging extras after the ride** works: the card used at booking is saved, and the office charges waiting time and extras from the admin app (the customer gets an email each time). The booking form's consent still says extras are "added to my fare"; the pricing guide's "charged to my card on file" wording now fits too.
7. **Hotel list** on the homepage and Corporate page: confirm each is a current partner.
8. **Refund policy contact** lists `48taxii@gmail.com`; everywhere else uses `info@48taxi.co`.
9. **Park & Travel prices:** $1/day, $48 each way and the extras ($39 wash, $69 interior, $149 detail, $20 winter-ready, $25 battery, $15 fuel top-up) were carried over from the old site. Confirm they're current.
10. **Privacy policy** has a section on the Park & Travel lot cameras; keep it up to date.
11. **Fleet photos:** seating now follows the pricing guide (confirm against each vehicle's actual setup); real fleet photos are still needed.
12. **Careers:** "Application deadline: May 1" has no year.

## Project layout

```
src/
  meta.js            one entry per URL: title, description, schema types
  routes.jsx         URL → page component (each page group is its own JS chunk)
  lib/pricing.js     ALL prices: fare formula, vehicle surcharges, extras, waiting time
  data/              business facts (site.js), tours, reviews, FAQs, areas, legal text
  components/        layout, UI kit, booking + other forms
  pages/             page components
  lib/seo.js         <head> tags + JSON-LD
  lib/forms.js       Netlify Forms registry (every field must be listed here)
scripts/             prerender, SEO check, local preview server, image optimizer, video → frames
netlify/functions/   fare-estimate, submission-created
public/images/       optimized AVIF/WebP images (generated by `npm run images` from assets-src/,
                     the 14 MB of originals are kept out of git)
```

Business facts (name, phones, address, hours) live only in `src/data/site.js`, so you change them in one place.
