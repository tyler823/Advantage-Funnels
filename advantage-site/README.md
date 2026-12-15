# Advantage site (takeadvantage.app)

A small static site, no framework. Pages are plain JavaScript functions that return HTML; `build.mjs` writes the finished files to `dist/`.

```bash
npm install            # once
npm run build          # production build into dist/ (uses OFFER_LIVE from src/config/offer.js)
npm run build:preview  # both versions; add ?preview_offer=1 to any address to see the live offer
npm run serve          # view dist/ at http://localhost:4173
npm test               # compliance sweep + browser checks (needs Playwright's Chromium)
```

Where things are:
- `src/config/offer.js`: prices, credit, inspections, phone, email, OFFER_LIVE. Change numbers here only.
- `src/config/service-area.js`: DFW ZIP list (placeholder).
- `src/config/redirects.js`: every redirect.
- `src/components/`: Button, Card, PlanCard, Accordion, SectionHeader, StickyMobileBar, form fields, VideoClickToPlay. See them all at `/styleguide`.
- `src/pages/`: one file per route. `src/content/faq.js`: FAQ copy.
- `src/client/`: browser scripts (forms, tracking, calculator, join flow, payment hook).
- `.env.example`: the settings the site reads (webhooks, analytics IDs).
- Docs: `../docs/advantage/`.

Environment variables for form webhooks (set in Netlify or a local `.env`; never commit real URLs):
- `GHL_TALK_WEBHOOK_URL`, `GHL_WAITLIST_WEBHOOK_URL`, `GHL_REFER_WEBHOOK_URL`, `GHL_JOIN_WEBHOOK_URL`: one webhook per form.
- `GHL_FUNNEL_KEY`: the single webhook URL used for all forms (waitlist, talk, refer, join) unless a form-specific variable above is set. `GHL_WEBHOOK_URL` is an older name that still works if `GHL_FUNNEL_KEY` is not set.
