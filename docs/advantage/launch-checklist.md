# Launch checklist and "Waiting on Tyler"

**Status: the offer is live** (`OFFER_LIVE = true`). Sign-up sends people to the two GoHighLevel payment links. Nothing here is a waitlist any more.

## How sign-up works (read this once)

1. A visitor fills in the sign-up form on the home page (#join) or on /join: plan, name, email, mobile, address, ZIP, consent.
2. If the ZIP is outside Dallas–Fort Worth: nothing is sent to checkout. The lead goes to the join webhook tagged `advantage_out_of_area` and the visitor sees the out-of-area message.
3. Otherwise the details go to the **join webhook** (`formName: advantage_join`, tags `advantage_join_started`, `plan_advantage` or `plan_home_manager`, plus source and campaign tags). The page waits at most 2.5 seconds for the webhook. **If the webhook fails or is slow the visitor is still sent to checkout** (a `checkout_webhook_failed` analytics event is logged).
4. The browser goes to the plan's GoHighLevel payment link. The site does not add name/email/phone to the link: GoHighLevel does not document prefilling for payment links, so the plain link is used.

## Plans (single source: `advantage-site/src/config/offer.js`)

| Plan | Price | Billing | Inspections | Credit |
|---|---|---|---|---|
| Advantage | $99/month | Month to month | 2 a year | $1,188 a year (every dollar becomes credit) |
| Advantage Home Manager | $3,000/year | **Paid yearly only.** There is no monthly option anywhere. | 4 a year | $3,000 a year |

Payment links live in `PAYMENT_LINKS` in `offer.js`. To change one without editing code, set `PAYMENT_LINK_ADVANTAGE` or `PAYMENT_LINK_HOME_MANAGER` in the hosting settings and redeploy.

## A. Settings in the hosting dashboard (Netlify)

| Setting | Purpose | Status |
|---|---|---|
| `GHL_JOIN_WEBHOOK_URL` (or the shared `GHL_FUNNEL_KEY`) | Where sign-ups are sent. Needed for the contact + tags to reach GoHighLevel. | Confirm it is set |
| `GHL_TALK_WEBHOOK_URL`, `GHL_REFER_WEBHOOK_URL` | "Request a call" and "Refer a neighbor". Each falls back to `GHL_FUNNEL_KEY`, then `GHL_WEBHOOK_URL`. | Confirm |
| `GA4_ID`, `META_PIXEL_ID` | Analytics (see tracking.md). | Optional |
| `PAYMENT_LINK_ADVANTAGE`, `PAYMENT_LINK_HOME_MANAGER` | Optional: override the payment links in `offer.js`. | Optional |
| `VIDEO_DAMAGE_URL` | Optional: override the Vimeo player URL for the home page video. | Optional |
| `SITE_URL` | `https://takeadvantage.app` | Confirm |

`GHL_WAITLIST_WEBHOOK_URL` is no longer used and can be deleted.

## B. GoHighLevel setup (only you can do this)

1. **After-payment redirect:** open each of the two payment links in GoHighLevel and, if it offers a "redirect after payment" / "success URL" setting, set it to `https://takeadvantage.app/thank-you-join`. If GoHighLevel does not offer it, buyers see GoHighLevel's own confirmation page, which is fine.
2. **Workflow on the tag `advantage_join_started`:** the sign-up webhook creates/updates the contact and adds this tag as the visitor heads to checkout. Build a workflow on it: e.g. wait 1 day, and if the contact has no paid transaction, send an "you were almost done" text/email with the payment link. Also useful: tags `plan_advantage` / `plan_home_manager`, `past_customer`, and `advantage_out_of_area` (people outside DFW).
3. **Mark paid members:** the website cannot see whether the card was charged. Add a workflow on "payment received" that tags the contact `advantage_member`.
4. **Test both payment links** with a real small test (or test mode) end to end.

## C. Things still waiting on Tyler

| # | Need | Where it goes | Status |
|---|---|---|---|
| 1 | **Approved membership terms** to replace the placeholder at /terms. The sign-up form tells people "By joining you agree to the membership terms", so this matters before real sign-ups. Then remove `noindex: true` from `termsPage` in `src/pages/simple.js` and `/terms` from the noindex list in `build.mjs`. | `src/pages/simple.js` | **Open: do before promoting** |
| 2 | **Privacy information** to replace the placeholder at /privacy (also needed before paid ads) | `src/pages/simple.js` | **Open** |
| 3 | **Real DFW ZIP list.** `src/config/service-area.js` is a broad PLACEHOLDER. | That file | **Open** |
| 4 | **Texas license text** for the footer. Leave `BRAND.licenseText` empty and no license line shows (no placeholder is ever shown). | `BRAND.licenseText` in `src/config/offer.js` | Open |
| 5 | **A quote from Clint**, if wanted. Fill `CLINT_QUOTE` in `src/config/offer.js`; while it is empty the quote block does not appear. | `src/config/offer.js` | Optional |
| 6 | **Videos** for "Inspection walkthrough" and "Clint on Home Manager": set `VIDEO_INSPECTION_URL` / `VIDEO_HOME_MANAGER_URL`. Until set, those sections are hidden. | Environment settings | Optional |
| 7 | **Confirm fact claims:** "Serving DFW since 2008", "BBB A+ rated", "IICRC certified". | | Open |
| 8 | **Font:** "Open Sauce Sans" is listed first in the font stack but is not shipped; Open Sans (self-hosted, `public/fonts/`) is used. Add Open Sauce files if you own the licence. | `src/styles/main.css` | Optional |
| 9 | **Written-permission testimonials**, if you want any. None are included. | | Optional |

## D. Deploying

- Host: publish only `advantage-site/dist`, build command `npm install && npm run build`, run inside `advantage-site`.
- Point `mrrestore.takeadvantage.app` at the same site so the redirect rules apply (redirects.md). `/thank-you-waitlist` now redirects to `/`.
- After deploy, spot-check `/`, `/join`, `/home-manager`, a bad address (404), and `/thank-you-waitlist` (should land on `/`).
- Do **not** publish the repository root.

## E. Emergency switch

If you ever need to stop online sign-ups (for example a payment link is broken), set `OFFER_LIVE = false` in `advantage-site/src/config/offer.js` and redeploy. The sign-up form is then replaced by a "Talk to us" card, and nobody is sent to checkout. Prices stay visible. There is no waitlist.

## F. Re-running the checks

`cd advantage-site && npm install && npm test` (static checks, compliance sweep, browser checks). Lighthouse: `CHROME_PATH=/path/to/chrome node tests/lighthouse.mjs dist`.
