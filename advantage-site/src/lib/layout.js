// The page shell shared by every route: head/meta, header, footer, the two pop-up forms, sticky bar.
import { esc, link } from './html.js';
import { BRAND, TIERS, FORM_RULES } from '../config/offer.js';
import { DFW_ZIPS } from '../config/service-area.js';
import { TalkForm, WaitlistForm, StickyMobileBar } from '../components/index.js';

export function localBusinessSchema(ctx) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: BRAND.company,
    url: ctx.siteUrl + '/',
    logo: ctx.siteUrl + '/img/ADVANTAGE-LOGO.png',
    image: ctx.siteUrl + '/og/og-default.png',
    telephone: '+1-877-631-7576',
    email: BRAND.email,
    areaServed: { '@type': 'AdministrativeArea', name: BRAND.serviceAreaShort },
    description: 'Mr. Restore is a restoration company serving the Dallas–Fort Worth Metroplex. The Advantage Program gives homeowners scheduled restoration inspections and restoration credit.',
  };
}

// Data the browser scripts need. Prices are included ONLY when the offer is live.
function runtimeConfig(ctx) {
  const t = TIERS;
  return {
    live: ctx.live,
    base: ctx.base || '',
    preview: Boolean(ctx.preview),
    webhooks: ctx.env.webhooks,
    ga4: ctx.env.ga4,
    metaPixel: ctx.env.metaPixel,
    payment: ctx.env.payment,
    zips: DFW_ZIPS,
    minSeconds: FORM_RULES.minSecondsToSubmit,
    utmDays: FORM_RULES.utmDays,
    outOfArea: FORM_RULES.outOfAreaMessage,
    consentText: FORM_RULES.consentTalk,
    phone: BRAND.phoneDisplay,
    tiers: ctx.live
      ? {
          advantage: { monthly: t.advantage.monthly, creditPerYear: t.advantage.creditPerYear },
          home_manager: { monthly: t.homeManager.monthly, yearly: t.homeManager.yearly, creditPerYear: t.homeManager.creditPerYear },
        }
      : null,
  };
}

const NAV_ICON_CALL = '';

export function layout(ctx, page, mainHtml) {
  const url = ctx.siteUrl + (page.canonicalPath ?? page.path);
  const og = ctx.siteUrl + (page.ogImage || '/og/og-default.png');
  const robots = page.noindex ? '<meta name="robots" content="noindex,follow">' : '';
  const schemas = [localBusinessSchema(ctx), ...(page.schemas || [])]
    .map((s) => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`)
    .join('\n');
  const cfg = JSON.stringify(runtimeConfig(ctx)).replace(/</g, '\\u003c');
  const talkSource = page.source || 'website';
  const phone = BRAND.phoneHref;
  const joinOrNotify = ctx.live ? '' : '';
  void joinOrNotify; void NAV_ICON_CALL;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${robots}
<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#0D2442">
<link rel="icon" href="${link(ctx, '/img/favicon-64.png')}" type="image/png">
<link rel="apple-touch-icon" href="${link(ctx, '/img/ADVANTAGE-LOGO.png')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Mr. Restore Advantage Program">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Mr. Restore Advantage Program">
<meta name="twitter:card" content="summary_large_image">
${schemas}
<style>/*__CSS__*/</style>
</head>
<body data-base="${esc(ctx.base || '')}"${page.sticky ? ' class="has-sticky-page"' : ''}>
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header">
  <div class="container">
    <a class="brand" href="${link(ctx, '/')}" aria-label="Mr. Restore Advantage, home">
      <img src="${link(ctx, '/img/logo-112.webp')}" srcset="${link(ctx, '/img/logo-112.webp')} 1x, ${link(ctx, '/img/logo-224.webp')} 2x" width="56" height="56" alt="Mr. Restore Advantage logo">
      <span>Advantage Program</span>
    </a>
    <div class="header-actions">
      <a class="header-phone" href="${phone}" data-track="click_call">${BRAND.phoneDisplay}</a>
      <button class="btn btn--secondary btn--sm" type="button" data-open="talk">Talk to us</button>
    </div>
  </div>
</header>
<main id="main" tabindex="-1">
${mainHtml}
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <a class="footer-logo" href="${link(ctx, '/')}" aria-label="Mr. Restore Advantage, home"><img src="${link(ctx, '/img/logo-224.webp')}" width="96" height="96" alt="Mr. Restore Advantage logo" loading="lazy"></a>
      <div>
        <p><a href="${phone}" data-track="click_call">${BRAND.phoneDisplay}</a><br><a href="mailto:${BRAND.email}">${BRAND.email}</a></p>
        <p>Serving ${BRAND.serviceAreaLong}</p>
      </div>
      <ul class="footer-links">
        <li><a href="${link(ctx, '/terms')}">Membership terms</a></li>
        <li><a href="${link(ctx, '/privacy')}">Privacy</a></li>
        <li><a href="${BRAND.mainSite}">mrrestore.com</a></li>
      </ul>
    </div>
    <p class="footer-legal">© ${BRAND.year} Mr. Restore (${BRAND.legalName}). ${esc(BRAND.licenseText)}</p>
  </div>
</footer>
${page.sticky ? StickyMobileBar(ctx) : ''}
<dialog class="modal" id="modal-talk" aria-labelledby="modal-talk-title" data-modal="talk">
  <button class="modal-close" type="button" data-close aria-label="Close">×</button>
  <div class="modal-inner"><h2 id="modal-talk-title">Talk to us</h2><p class="small">Tell us a little and we'll call you from ${BRAND.phoneDisplay}.</p>${TalkForm(ctx, 'mtalk', { source: talkSource })}</div>
</dialog>
${ctx.live ? '' : `<dialog class="modal" id="modal-waitlist" aria-labelledby="modal-waitlist-title" data-modal="waitlist">
  <button class="modal-close" type="button" data-close aria-label="Close">×</button>
  <div class="modal-inner"><h2 id="modal-waitlist-title">Get notified when Advantage opens</h2><p class="small">Opening soon. Past Mr. Restore customers get first access.</p>${WaitlistForm(ctx, 'mwait', { source: talkSource })}</div>
</dialog>`}
<div class="consent" data-consent hidden role="region" aria-label="Cookie choices"><p>We use simple analytics to see which pages help people. No names, emails or phone numbers are included.</p><button class="btn btn--ok btn--sm" type="button" data-consent-ok>OK</button><button class="btn btn--secondary btn--sm" type="button" data-consent-no>Opt out</button></div>
<script type="application/json" id="adv-config">${cfg}</script>
${ctx.preview ? `<script>/*__PREVIEW__*/</script>` : ''}
<script src="${link(ctx, '/assets/app.js')}" defer></script>
</body>
</html>`;
}
