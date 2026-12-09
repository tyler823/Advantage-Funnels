# Test results (Part 9)

Run on Dec 9, 2026 against the build in this branch. Re-run anytime with `cd advantage-site && npm install && npm test`.

| Check | Result |
|---|---|
| Compliance sweep: built HTML, meta, alt text, JSON-LD, JavaScript, plus source and image files, for every banned word and claim | **0 hits** (approved phrases such as "Advantage is not insurance" are allowed) |
| Numbers match the offer config (live build) and the calculator at 1, 12 and 60 months, both plans | **Pass** (Advantage $99 / $1,188 / $5,940; Home Manager $250 / $3,000 / $15,000) |
| Waitlist mode (OFFER_LIVE=false): no price, credit figure, Join button or checkout anywhere, including meta and schema | **Pass** |
| Preview-only switch shows the live offer; production build has no such switch | **Pass** |
| Forms: every form submitted to a test webhook; spam checks; out-of-area ZIP | **Pass** (payloads below) |
| Accessibility (axe, WCAG 2.1 A/AA + best practice): 13 pages x 2 modes x 2 widths + open pop-up | **0 issues** |
| Keyboard: accordion, calculator, plans, forms | **Pass** |
| Devices: iPhone SE, iPhone 14 (Safari engine emulation), Pixel 7 (Chrome): no sideways scroll, sticky bar, accordion | **Pass** |
| Links: every internal link resolves, every phone link is tel:+18776317576, only one phone number on the site, 404 page works | **Pass** |
| Redirect rules (12 cases) | **Pass** (real 301s still need a check on the live host) |
| Total automated checks | **99 / 99 pass** |

Device note: these are emulations in Chromium with the real device sizes and user-agent strings. Real iPhone Safari rendering was not tested on physical hardware.

## Lighthouse (mobile, simulated slow 4G, run locally)

| Page | Performance | Accessibility | Best Practices | SEO | LCP |
|---|---|---|---|---|---|
| Old funnels, before (both measured the same) | 99 | 81 | 96 | 91 | 1.7 s |
| New `/` waitlist mode, after | **100** | **100** | **100** | **100** | 0.9 s |
| New `/home-manager` waitlist mode, after | **100** | **100** | **100** | **100** | 0.9 s |
| New `/` offer live, after | 100 | 100 | 100 | 100 | 1.3 s |
| New `/home-manager` offer live, after | 100 | 100 | 100 | 100 | 0.8 s |

All targets met (Performance 90+, Accessibility 100, Best Practices 95+, SEO 100, LCP under 2.5 s). Caveats: the "before" numbers come from a sandbox where the old page's third-party font could not load, so treat them as approximate. The real hero photo, real videos and the Google and Meta tags will add weight when you add them; re-run Lighthouse after adding them.

## Contrast (brand colors)

| Pair | Ratio (AA needs 4.5:1 for text) |
|---|---|
| White on Signal Red button | 5.88:1 |
| White on Deep Sea Navy | 15.58:1 |
| Mist on navy (small text) | 11.08:1 |
| Signal Blue link on white | 5.44:1 |
| Signal Blue link on Fog | 4.93:1 |
| Slate on white / Fog | 6.39:1 / 5.8:1 |
| Ink on white | 14.94:1 |
| Signal Red on navy | 2.65:1 (fails, so it is **never** used for text; red appears only as button fills with white text) |

## Payloads sent to the test webhook

These are exactly what GoHighLevel will receive (the test used fake people). Phone numbers are digits only. `consent` records the checkbox, the exact wording shown and the time.

### Talk form (opened from the header pop-up, arrived with campaign links)
```json
{
  "utm_source": "google",
  "utm_medium": "cpc",
  "utm_campaign": "spring27",
  "utm_content": "ad1",
  "utm_term": "restoration",
  "fbclid": "F456",
  "gclid": "G123",
  "source": "website",
  "page": "/",
  "consent": {
    "given": true,
    "text": "I agree to be contacted by Mr. Restore by phone, text and email about the Advantage Program. Message and data rates may apply. Reply STOP to opt out.",
    "timestamp": "2026-12-09T20:01:11.140Z"
  },
  "timestamp": "2026-12-09T20:01:11.140Z",
  "eventId": "b5da849c-7219-4fca-8ca5-ee6cf383fc2d",
  "inServiceArea": true,
  "zip": "75034",
  "formName": "advantage_talk",
  "firstName": "Test",
  "phone": "2145550100",
  "email": "test@example.com",
  "planInterest": "home_manager",
  "tags": [
    "advantage_lead",
    "plan_home_manager",
    "source_website",
    "utm_source_google",
    "utm_medium_cpc",
    "utm_campaign_spring27",
    "utm_content_ad1",
    "utm_term_restoration",
    "fbclid_f456",
    "gclid_g123"
  ]
}
```

### Talk form, ZIP outside the area (phone not required; tagged advantage_out_of_area)
```json
{
  "utm_source": "google",
  "utm_medium": "cpc",
  "utm_campaign": "spring27",
  "utm_content": "ad1",
  "utm_term": "restoration",
  "fbclid": "F456",
  "gclid": "G123",
  "source": "website",
  "page": "/talk",
  "consent": {
    "given": true,
    "text": "I agree to be contacted by Mr. Restore by phone, text and email about the Advantage Program. Message and data rates may apply. Reply STOP to opt out.",
    "timestamp": "2026-12-09T20:01:24.526Z"
  },
  "timestamp": "2026-12-09T20:01:24.526Z",
  "eventId": "9ce72ce3-9a75-4906-bfbf-c698143db091",
  "inServiceArea": false,
  "zip": "90210",
  "formName": "advantage_talk",
  "firstName": "Far",
  "phone": "",
  "email": "far@example.com",
  "planInterest": "advantage",
  "tags": [
    "advantage_out_of_area",
    "plan_advantage",
    "source_website",
    "utm_source_google",
    "utm_medium_cpc",
    "utm_campaign_spring27",
    "utm_content_ad1",
    "utm_term_restoration",
    "fbclid_f456",
    "gclid_g123"
  ]
}
```

### Waitlist form (arrived from /welcome)
```json
{
  "utm_source": "email",
  "utm_medium": "cpc",
  "utm_campaign": "spring27",
  "utm_content": "ad1",
  "utm_term": "restoration",
  "fbclid": "F456",
  "gclid": "G123",
  "source": "past_customer",
  "page": "/welcome",
  "consent": {
    "given": true,
    "text": "I agree to be contacted by Mr. Restore by phone, text and email about the Advantage Program. Message and data rates may apply. Reply STOP to opt out.",
    "timestamp": "2026-12-09T20:01:30.542Z"
  },
  "timestamp": "2026-12-09T20:01:30.542Z",
  "eventId": "466ddc2f-f5ae-4754-98f0-d9bb0c15c82c",
  "inServiceArea": true,
  "zip": "76101",
  "formName": "advantage_waitlist",
  "firstName": "Wanda",
  "phone": "2145550111",
  "email": "w@example.com",
  "pastCustomer": true,
  "tags": [
    "advantage_waitlist",
    "past_customer",
    "source_past_customer",
    "utm_source_email",
    "utm_medium_cpc",
    "utm_campaign_spring27",
    "utm_content_ad1",
    "utm_term_restoration",
    "fbclid_f456",
    "gclid_g123"
  ]
}
```

### Refer form
```json
{
  "utm_source": "email",
  "utm_medium": "cpc",
  "utm_campaign": "spring27",
  "utm_content": "ad1",
  "utm_term": "restoration",
  "fbclid": "F456",
  "gclid": "G123",
  "source": "website",
  "page": "/refer",
  "timestamp": "2026-12-09T20:01:41.907Z",
  "eventId": "80236309-239e-48e5-b6b8-6b4d36cb3b58",
  "inServiceArea": true,
  "zip": "75034",
  "formName": "advantage_refer",
  "referrerName": "Rita Ref",
  "referrerEmail": "r@example.com",
  "neighborFirstName": "Ned",
  "neighborEmail": "",
  "neighborPhone": "9725550133",
  "neighborAgreedToContact": true,
  "tags": [
    "advantage_referral",
    "source_referral",
    "utm_source_email",
    "utm_medium_cpc",
    "utm_campaign_spring27",
    "utm_content_ad1",
    "utm_term_restoration",
    "fbclid_f456",
    "gclid_g123"
  ]
}
```

### Join: "Payments coming soon" step (join intent)
```json
{
  "utm_source": "",
  "utm_medium": "",
  "utm_campaign": "",
  "utm_content": "",
  "utm_term": "",
  "fbclid": "",
  "gclid": "",
  "source": "website",
  "page": "/join",
  "timestamp": "2026-12-09T20:01:47.740Z",
  "formName": "advantage_join_intent",
  "firstName": "Joan",
  "lastName": "Member",
  "email": "j@example.com",
  "phone": "2145550144",
  "address": "1 Main St",
  "zip": "75034",
  "selectedPlan": "home_manager_monthly",
  "billing": "monthly",
  "termsAccepted": true,
  "tags": [
    "advantage_join_intent",
    "plan_home_manager",
    "billing_monthly",
    "source_website"
  ]
}
```

### Join: simulated confirmed payment (member tag)
```json
{
  "utm_source": "",
  "utm_medium": "",
  "utm_campaign": "",
  "utm_content": "",
  "utm_term": "",
  "fbclid": "",
  "gclid": "",
  "source": "website",
  "page": "/join",
  "timestamp": "2026-12-09T20:01:48.452Z",
  "formName": "advantage_member",
  "firstName": "Joan",
  "email": "j@example.com",
  "selectedPlan": "home_manager_monthly",
  "billing": "monthly",
  "termsAccepted": true,
  "tags": [
    "advantage_member",
    "plan_home_manager",
    "billing_monthly",
    "source_website"
  ]
}
```
