# Redirects

Single source: `advantage-site/src/config/redirects.js`. Running the build writes ready-made files for each kind of host:

| Host type | File |
|---|---|
| Netlify or Cloudflare Pages | `advantage-site/dist/_redirects` (created by every build) |
| Apache | `advantage-site/deploy/htaccess.txt` (rename to `.htaccess`) |
| Vercel | `advantage-site/deploy/vercel.redirects.json` (copy the `redirects` list into `vercel.json`) |

**Important:** these rules only work once the hosting service is told that `mrrestore.takeadvantage.app` points at the new site. Until then the old subdomain keeps serving whatever it serves today. As a safety net, the new site also contains a small script that sends visitors who land on `mrrestore.takeadvantage.app` to `https://takeadvantage.app`. That is a fallback, not a 301.

**Not touched:** `retail.takeadvantage.app` and the commercial funnel. No rule names that host, and `commercial-advantage-funnel/` is unchanged.

## 1. Old subdomain to the main site (all 301)

Paths that still exist keep their path:

| From | To |
|---|---|
| https://mrrestore.takeadvantage.app/home-manager | https://takeadvantage.app/home-manager |
| https://mrrestore.takeadvantage.app/join | https://takeadvantage.app/join |
| https://mrrestore.takeadvantage.app/talk | https://takeadvantage.app/talk |
| https://mrrestore.takeadvantage.app/welcome | https://takeadvantage.app/welcome |
| https://mrrestore.takeadvantage.app/new-home | https://takeadvantage.app/new-home |
| https://mrrestore.takeadvantage.app/refer | https://takeadvantage.app/refer |
| https://mrrestore.takeadvantage.app/terms | https://takeadvantage.app/terms |
| https://mrrestore.takeadvantage.app/privacy | https://takeadvantage.app/privacy |
| https://mrrestore.takeadvantage.app/ (and anything else) | https://takeadvantage.app/ |

## 2. Old pages, plan names and retired funnels (all 301, on takeadvantage.app)

| From | To | Why |
|---|---|---|
| /fear-funnel-one | / | Retired fear-led funnel |
| /fear-funnel-one/* | / | Retired fear-led funnel and its files |
| /advantage-funnel-two | / | Retired credit-math funnel |
| /advantage-funnel-two/* | / | Retired credit-math funnel and its files |
| /archive | / | Archive folder is never public |
| /archive/* | / | Archive folder is never public |
| /Funnel_Video.mp4 | / | Old video |
| /badFunnel_Video.mp4 | / | Old fear-led video |
| /fear | / | Likely old shortcut |
| /funnel-1 | / | Likely old shortcut |
| /funnel-2 | / | Likely old shortcut |
| /credit-math | / | Likely old shortcut |
| /plans | / | Old plans section |
| /pricing | / | Old plans section |
| /plan | / | Old plans section |
| /essential | / | Old Essential tier |
| /advanced | / | Old Advanced tier |
| /elite | / | Old Elite tier |
| /calculator | / | Old calculator section |
| /thank-you-waitlist | / | The waitlist is over: the offer is live |
| /credit | / | Old credit section |
| /faq | / | Old FAQ section |
| /enroll | /join | Old enroll step |
| /signup | /join | Old enroll step |
| /sign-up | /join | Old enroll step |
| /activate | /join | Old enroll step |
| /membership | /join | Old enroll step |
| /concierge | /home-manager | Closest new page |
| /home-management | /home-manager | Closest new page |
| /referral | /refer | Likely old shortcut |
| /contact | /talk | Likely old shortcut |
| /contact-us | /talk | Likely old shortcut |
| /thank-you | /thank-you-talk | Likely old shortcut |
| /thanks | /thank-you-talk | Likely old shortcut |

## 3. The old fear-led page and video

The old pages now live in `archive/` in the repository and are not part of the built site. The old fear-led page, its video and the other funnel are redirected (rows above) and are not in `dist/`; a test confirms this. **Tell whoever manages hosting to publish only `advantage-site/dist/`, never the repository root**, or the archive folder could be reachable (a redirect for `/archive/*` is included as a second guard).

## 4. How this was tested

`advantage-site/tests/e2e.mjs` reads the generated `_redirects` and checks 12 cases: subdomain home and deep paths, kept paths, retired funnel paths and videos, old tier names, and that the retail host is untouched. Real 301 behavior still needs a check on the live host after launch (see the launch checklist).
