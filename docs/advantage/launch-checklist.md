# Launch checklist and "Waiting on Tyler"

## A. Waiting on Tyler (things only you can supply)

| # | Need | Where it goes | Status |
|---|---|---|---|
| 1 | **Hosting answer:** where is takeadvantage.app hosted (Netlify, Vercel, Cloudflare Pages, GoHighLevel sites, other)? The repo has no hosting settings, so I could not tell. Whoever manages it must publish only the `advantage-site/dist` folder, using the build command `npm install && npm run build` run inside `advantage-site`. | Hosting dashboard | Open |
| 2 | **GoHighLevel webhook URLs** (four): Talk, Waitlist, Refer, Join. Create one inbound-webhook workflow trigger for each and give me (or paste into the host settings) the URLs. Consider retiring the four old triggers whose URLs are in the old funnels' source and git history. | Environment settings `GHL_TALK_WEBHOOK_URL`, `GHL_WAITLIST_WEBHOOK_URL`, `GHL_REFER_WEBHOOK_URL`, `GHL_JOIN_WEBHOOK_URL` (or one `GHL_WEBHOOK_URL` for all) | Open |
| 3 | **Test one lead of each form end to end in GoHighLevel** after the URLs are set. The site tries a normal request first and falls back to a "send without reading the reply" request if the browser blocks it, so a failure here would be silent on the GHL side. Check that the tags in the payload examples (docs/advantage/test-results.md) show up on the contact. | GHL | Open |
| 4 | **Google Analytics 4 ID** (`G-...`) | `GA4_ID` | Open |
| 5 | **Meta Pixel ID**, plus a Conversions API token if you want server-side events (see tracking.md) | `META_PIXEL_ID` | Open |
| 6 | **Real DFW ZIP list.** The list in `advantage-site/src/config/service-area.js` is a broad PLACEHOLDER. | That file | Open |
| 7 | **Photos:** hero photo of a Mr. Restore inspector with a thermal camera in a home (WebP or AVIF, 1200 x 900). Replace `public/img/hero-placeholder.svg` and its alt text in `src/pages/home.js`. No stock disaster images. | `public/img/` | Open |
| 8 | **Videos:** inspection walkthrough and Clint on Home Manager, plus a 16:9 poster image for each. Host the files, then set `VIDEO_INSPECTION_URL` and `VIDEO_HOME_MANAGER_URL` (or the `VIDEOS` section of `src/config/offer.js`). Until then each slot reads "Video coming soon". The old videos in the repo were empty files and were not reused. | Environment settings | Open |
| 9 | **Approved membership terms** to replace the placeholder at /terms | `src/pages/simple.js` (`termsPage`) | Open |
| 10 | **Privacy information** to replace the placeholder at /privacy (also needed before turning on paid ads) | `src/pages/simple.js` (`privacyPage`) | Open |
| 11 | **Texas license information** for the footer (currently "[Texas license information to come]") | `BRAND.licenseText` in `src/config/offer.js` | Open |
| 12 | **Payment provider decision:** GoHighLevel payments or Stripe Checkout. The /join page is built so the provider can be swapped (`src/client/payment.js`). For now it ends on "Payments coming soon". | Decision, then a build task | Open |
| 13 | **Written-permission testimonials**, if you want any. A commented-out slot is in `src/pages/home.js`. None are included. | | Optional |
| 14 | **Font files for "Open Sauce Sans"** if you want that exact font. The site uses your font stack with no external font download, so it falls back to Open Sans / Segoe UI / Helvetica on devices without it. | `src/styles/main.css` | Optional |
| 15 | **Confirm fact claims on the page**: "Serving DFW since 2008", "BBB A+ rated", "IICRC certified". I used them exactly as you supplied; please confirm they are current. | | Open |

## B. Steps before the first deploy (OFFER_LIVE stays false)

1. Set the environment settings above in the host (items 2, 4, 5 and `SITE_URL=https://takeadvantage.app`).
2. Point the host at `advantage-site`, build command `npm install && npm run build`, publish folder `dist`.
3. Point `mrrestore.takeadvantage.app` at the same site so the redirect rules apply (redirects.md).
4. After deploy, spot-check: `/`, `/home-manager`, a bad address (404), `mrrestore.takeadvantage.app/anything` (should land on takeadvantage.app), `/fear-funnel-one` (should land on /).
5. Submit one test of each form and confirm the contact and tags in GoHighLevel.
6. Do **not** publish the repository root.

## C. Turning the offer on later

1. In `advantage-site/src/config/offer.js` change `OFFER_LIVE = false` to `OFFER_LIVE = true`.
2. Replace the /terms placeholder with the approved membership terms, and remove `noindex: true` from `termsPage` (in `src/pages/simple.js`) so /terms can be found. Remove the `/terms` line from the noindex list in `build.mjs` (`_headers` section) too.
3. Decide the payment provider and connect it (item 12). Until then /join ends on "Payments coming soon" and nothing is charged.
4. Re-run the checks: `cd advantage-site && npm install && npm test` (runs the compliance sweep and the browser checks), then Lighthouse (`CHROME_PATH=... node tests/lighthouse.mjs dist`).
5. To look at the live version before launch without changing the setting, run `npm run build:preview` and open the preview with `?preview_offer=1` on the end of any address. This works only on preview builds; it does not exist in production builds.
