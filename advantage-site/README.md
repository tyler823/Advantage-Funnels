# Advantage site (takeadvantage.app)

A small static site, no framework. Pages are plain JavaScript functions that return HTML; `build.mjs` writes the finished files to `dist/`.

```bash
npm install            # once
npm run build          # production build into dist/
npm run serve          # view dist/ at http://localhost:4173
npm test               # static checks + compliance sweep + browser checks (needs Playwright's Chromium)
```

The offer is **live**: sign-up goes to GoHighLevel payment links. See `../docs/advantage/launch-checklist.md`.

Where things are:
- `src/config/offer.js`: prices, credit, inspections, phone, email, `OFFER_LIVE`, `PAYMENT_LINKS`, `VIDEOS`, `CLINT_QUOTE`. Change numbers and links here only. Advantage is $99/month; Home Manager is $3,000/year, **paid yearly only** (there is no monthly option).
- `src/config/service-area.js`: DFW ZIP list (placeholder).
- `src/config/redirects.js`: every redirect.
- `src/components/`: Button, TextLink, SectionHeader, Card, Accordion, JoinForm, VideoLite, HeroIllustration, form fields. See them at `/styleguide`.
- `src/pages/`: one file per route. `src/content/faq.js`: FAQ copy.
- `src/styles/main.css`: the whole design system. Red (`#C8102E`) is only allowed on `.btn--primary` (a test enforces it).
- `src/client/`: browser scripts (forms, sign-up + checkout hand-off, tracking, menu, video).
- `public/`: images and the self-hosted Open Sans font.
- Docs: `../docs/advantage/`.

## Settings (environment variables)

Set these in Netlify (Site configuration > Environment variables) or in a local `.env` (copy `.env.example`). Never commit real values.

| Variable | What it does |
|---|---|
| `GHL_JOIN_WEBHOOK_URL` | Webhook that receives sign-ups (`formName: advantage_join`). |
| `GHL_TALK_WEBHOOK_URL`, `GHL_REFER_WEBHOOK_URL` | Webhooks for "Request a call" and "Refer a neighbor". |
| `GHL_FUNNEL_KEY` | One webhook URL used for every form that has no specific variable above. `GHL_WEBHOOK_URL` is an older name that still works if `GHL_FUNNEL_KEY` is not set. |
| `PAYMENT_LINK_ADVANTAGE` | Overrides the Advantage payment link in `offer.js`. |
| `PAYMENT_LINK_HOME_MANAGER` | Overrides the Home Manager payment link in `offer.js`. |
| `VIDEO_DAMAGE_URL` | Overrides the Vimeo player URL for the home page video (`VIDEOS.damage`). |
| `VIDEO_INSPECTION_URL`, `VIDEO_HOME_MANAGER_URL` | Optional extra videos; their sections stay hidden until set. |
| `GA4_ID`, `META_PIXEL_ID` | Analytics. Blank means off. |
| `SITE_URL` | Defaults to `https://takeadvantage.app`. |

`CLINT_QUOTE` (founder quote) is set in `src/config/offer.js`, not in the environment. Leave it empty and no quote block shows.
