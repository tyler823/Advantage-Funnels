# Test results

Run on Dec 15, 2026 against the `design-refresh-live` branch. Re-run anytime with `cd advantage-site && npm install && npm test`.

| Check | Result |
|---|---|
| Static checks: offer live, Advantage $99/mo, Home Manager $3,000/yr yearly-only, both payment links in the build, no waitlist wording and no "$250" or monthly Home Manager anywhere in `dist`, `/thank-you-waitlist` redirect, no placeholder text, red used only by `.btn--primary` rules, no CSS gradients | **Pass** |
| Compliance sweep (banned words and claims) over built pages, scripts, source and images | **0 hits** (the two approved headline phrases "What we're protecting you from" and "Real protection." are allow-listed in `tests/compliance.mjs`) |
| Sign-up form: plan cards, default plan, `?plan=` and plan-button preselection, validation, consent, spam checks | **Pass** |
| Sign-up flow: payload shape, Advantage and Home Manager land on the right payment link, webhook error and 2.5-second timeout still redirect, no-webhook build still redirects, out-of-area ZIP never reaches checkout, `begin_checkout` event | **Pass** |
| Talk and Refer forms | **Pass** |
| Video (lite embed, nothing loads until click), mobile menu drawer, sticky bar, button hierarchy, type sizes, section padding | **Pass** |
| Accessibility (axe, WCAG 2.1 A/AA + best practice incl. colour contrast): 12 pages x 3 widths, plus menu open and form errors showing | **0 issues** |
| Touch targets at least 44px on a phone; no sideways scrolling at 375 / 768 / 1280 / 1440 on every page | **Pass** |
| Links, anchors, phone/email, redirects, 404, titles, image alt/size | **Pass** |
| Total browser checks | **87 / 87 pass** |

Lighthouse (mobile, simulated slow 4G, run locally): `/` and `/join` both score **100 / 100 / 100 / 100** (Performance, Accessibility, Best Practices, SEO), LCP 1.0 s, CLS 0.

Contrast pairs used (AA needs 4.5:1 for text): white on Signal Red 5.88:1, white on navy 15.58:1, Mist on navy 11.08:1, Signal Blue on white 5.44:1, Signal Blue on Fog 4.93:1, Signal Blue on #FAF7F2 about 5.2:1, Slate on white 6.39:1, Slate on #FAF7F2 about 6.0:1. Signal Red is never used for text.

Not tested here: the real GoHighLevel webhooks and payment pages (the test replaces them with a mock), and real iPhone/Android hardware.

## Sign-up payloads (test webhook, fake people)

What GoHighLevel receives. Phone numbers are digits only.

### Advantage (arrived from a Google ad)
```json
{
  "utm_source": "google",
  "utm_medium": "cpc",
  "utm_campaign": "spring27",
  "utm_content": "",
  "utm_term": "",
  "fbclid": "",
  "gclid": "G123",
  "source": "website",
  "page": "/",
  "consent": {
    "given": true,
    "text": "I agree to be contacted by Mr. Restore by phone, text and email about the Advantage Program. Message and data rates may apply. Reply STOP to opt out.",
    "timestamp": "2026-12-15T16:11:13.762Z"
  },
  "timestamp": "2026-12-15T16:11:13.762Z",
  "eventId": "609e9582-2435-4ce6-875a-d9c1b494427d",
  "formName": "advantage_join",
  "plan": "advantage",
  "price": 99,
  "billing": "monthly",
  "firstName": "Joan",
  "lastName": "Member",
  "email": "joan@example.com",
  "phone": "2145550144",
  "address": "1 Main St",
  "zip": "75034",
  "inServiceArea": true,
  "pastCustomer": false,
  "tags": [
    "advantage_join_started",
    "plan_advantage",
    "source_website",
    "utm_source_google",
    "utm_medium_cpc",
    "utm_campaign_spring27",
    "gclid_g123"
  ]
}
```

### Home Manager (past customer)
```json
{
  "utm_source": "email",
  "utm_medium": "",
  "utm_campaign": "",
  "utm_content": "",
  "utm_term": "",
  "fbclid": "",
  "gclid": "",
  "source": "website",
  "page": "/join",
  "consent": {
    "given": true,
    "text": "I agree to be contacted by Mr. Restore by phone, text and email about the Advantage Program. Message and data rates may apply. Reply STOP to opt out.",
    "timestamp": "2026-12-15T16:11:19.545Z"
  },
  "timestamp": "2026-12-15T16:11:19.545Z",
  "eventId": "abc0f8df-833d-4496-95f5-9a04175ed022",
  "formName": "advantage_join",
  "plan": "home_manager",
  "price": 3000,
  "billing": "yearly",
  "firstName": "Joan",
  "lastName": "Member",
  "email": "hm@example.com",
  "phone": "2145550144",
  "address": "1 Main St",
  "zip": "75034",
  "inServiceArea": true,
  "pastCustomer": true,
  "tags": [
    "advantage_join_started",
    "plan_home_manager",
    "past_customer",
    "source_website",
    "utm_source_email"
  ]
}
```

### Out-of-area ZIP (not sent to checkout)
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
  "page": "/",
  "consent": {
    "given": true,
    "text": "I agree to be contacted by Mr. Restore by phone, text and email about the Advantage Program. Message and data rates may apply. Reply STOP to opt out.",
    "timestamp": "2026-12-15T16:11:48.735Z"
  },
  "timestamp": "2026-12-15T16:11:48.735Z",
  "eventId": "795eeabc-0040-4f6f-b379-731bebbadad9",
  "formName": "advantage_join",
  "plan": "advantage",
  "price": 99,
  "billing": "monthly",
  "firstName": "Joan",
  "lastName": "Member",
  "email": "joan@example.com",
  "phone": "",
  "address": "1 Main St",
  "zip": "90210",
  "inServiceArea": false,
  "pastCustomer": false,
  "tags": [
    "advantage_out_of_area",
    "plan_advantage",
    "source_website"
  ]
}
```
