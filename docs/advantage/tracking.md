# Tracking, in plain language

All tracking IDs come from environment settings, never from code. If an ID is blank, that tool is simply off.

| Setting | What it is |
|---|---|
| `GA4_ID` | Google Analytics 4 measurement ID (looks like `G-XXXXXXX`) |
| `META_PIXEL_ID` | Meta (Facebook) Pixel ID (a number) |

**How it loads:** after the page has finished loading, when the browser is idle, so it never slows the page or blocks it from showing. Events that happen earlier are queued and sent once the tools load. Just before the visitor leaves for checkout the tools are loaded immediately so the `begin_checkout` event is not lost (best effort: it can still be lost if the visitor has blocked analytics).

**Privacy rules built in:** no names, emails or phone numbers are ever put in a page address or an event. Events only carry the small labels listed below. Form answers go to GoHighLevel only, not to analytics.

**Consent banner:** if at least one ID is set, a small bar at the bottom says "We use simple analytics..." with **OK** and **Opt out**. It does not block the page. Tracking runs unless the visitor clicks Opt out (the choice is remembered). We chose this "opt-out" style because the audience is DFW, Texas. If your counsel wants "opt-in" (nothing loads until the visitor agrees), that is a one-line change in `src/client/tracking.js`.

**Campaign tracking (UTMs):** `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid` and `gclid` are saved in the visitor's own browser storage for 90 days when they arrive on any page, and sent to GoHighLevel with every form. If a new link brings new values, the new values replace the old ones for those fields.

## The events

| Event (GA4) | Meta Pixel event | When it fires | Extra labels sent |
|---|---|---|---|
| `view_plans` | ViewContent | The first time the plans section is at least 30% on screen | none |
| `video_play` | none | When someone clicks play on the video | `video_id` (`damage_story`) |
| `click_call` | none | Any tap on a phone link (header, footer, sticky bar, thank-you pages) | none |
| `lead_talk` | Lead | The "Request a call" form was sent successfully | `source`, `plan_interest` |
| `begin_checkout` | InitiateCheckout | Someone submits the sign-up form (in-area ZIP) and is about to be sent to the payment link | `plan` (advantage or home_manager), `value` (99 or 3000), `currency` (USD) |
| `checkout_webhook_failed` | none | The sign-up details could not be sent to GoHighLevel (error or no answer in 2.5 seconds). The visitor is still sent to checkout. Watch this event: each one is a contact you may need to add by hand. | `plan`, `reason` |
| `purchase` | Purchase (currency USD) | Only if you wire it up (see below) | `plan`, `value` |

**Where the sale is confirmed.** The site hands the visitor to the GoHighLevel payment link, so the payment itself happens on GoHighLevel's page. The website cannot see whether the card was charged. Confirm sales in GoHighLevel (Payments > Transactions). If you set each payment link's after-payment redirect to `https://takeadvantage.app/thank-you-join`, the visitor lands on the welcome page. Do not fire `purchase` from that page alone, because anyone can open it.

The refer form does not fire an analytics event.

## Meta Conversions API (server side)

A static website cannot call Meta's server API by itself (it needs a secret token that must never sit in page code). What is already in place: every Pixel event is sent with an event ID, and for Talk and sign-up leads the same `eventId` is included in the payload sent to GoHighLevel. A server-side event that reuses that ID will be de-duplicated against the browser event by Meta.

What is needed from you (pick one):
1. **GoHighLevel:** in the workflow that receives the webhook, add Meta's "Conversions API" action (GHL supports this for Facebook/Meta integrations) using the Pixel ID and a Conversions API access token from Meta Events Manager. Fire it for the `advantage_lead` and `advantage_join_started` tags.
2. **Our host:** if the host supports server functions (Netlify, Vercel, Cloudflare), a small function can forward events. This needs the Pixel ID and the access token stored as host secrets.

Either way you need: the Meta Pixel ID, a Conversions API access token, and access to Events Manager.
