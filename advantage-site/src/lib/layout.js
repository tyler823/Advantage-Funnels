// The page shell shared by every route: head/meta, header (with mobile drawer), footer, sticky mobile bar.
import { esc, link } from './html.js';
import { BRAND, TIERS, FORM_RULES } from '../config/offer.js';
import { DFW_ZIPS } from '../config/service-area.js';
import { StickyMobileBar, ICON } from '../components/index.js';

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

// Data the browser scripts need.
function runtimeConfig(ctx) {
  const t = TIERS;
  return {
    live: ctx.live,
    base: ctx.base || '',
    webhooks: ctx.env.webhooks,
    paymentProvider: ctx.env.payment,
    paymentLinks: ctx.live ? ctx.env.paymentLinks : {},
    webhookWaitMs: 2500,
    ga4: ctx.env.ga4,
    metaPixel: ctx.env.metaPixel,
    zips: DFW_ZIPS,
    minSeconds: FORM_RULES.minSecondsToSubmit,
    utmDays: FORM_RULES.utmDays,
    outOfArea: FORM_RULES.outOfAreaMessage,
    consentText: FORM_RULES.consentTalk,
    phone: BRAND.phoneDisplay,
    plans: {
      advantage: { price: t.advantage.monthly, billing: 'monthly' },
      home_manager: { price: t.homeManager.yearly, billing: 'yearly' },
    },
  };
}

export function layout(ctx, page, mainHtml) {
  const url = ctx.siteUrl + (page.canonicalPath ?? page.path);
  const og = ctx.siteUrl + (page.ogImage || '/og/og-default.png');
  const robots = page.noindex ? '<meta name="robots" content="noindex,follow">' : '';
  const schemas = [localBusinessSchema(ctx), ...(page.schemas || [])]
    .map((s) => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`)
    .join('\n');
  const cfg = JSON.stringify(runtimeConfig(ctx)).replace(/</g, '\\u003c');
  const h = page.home ? '' : link(ctx, '/'); // on the home page the nav scrolls; elsewhere it goes to the home page section
  const nav = [['How it works', `${h}#how`], ['Plans', `${h}#plans`], ['About', `${h}#clint`]];
  const cta = `<a class="btn btn--primary btn--sm" href="${page.home || page.path === '/join' ? '#join' : link(ctx, '/join') + '#join'}" data-track="cta_header">Start building credit</a>`;
  const navLinks = nav.map(([t, a]) => `<a href="${a}">${t}</a>`).join('');
  const license = BRAND.licenseText ? ` · ${esc(BRAND.licenseText)}` : '';
  const sticky = page.sticky !== false;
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
<link rel="preload" href="${link(ctx, '/fonts/open-sans-latin-wght.woff2')}" as="font" type="font/woff2" crossorigin>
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
<body data-base="${esc(ctx.base || '')}" data-source="${esc(page.source || 'website')}"${sticky ? ' class="has-sticky"' : ''}>
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header" data-header>
  <div class="container header-row">
    <a class="brand" href="${link(ctx, '/')}">
      <span class="brand-mark"><img src="${link(ctx, '/img/logo-112.webp')}" srcset="${link(ctx, '/img/logo-112.webp')} 1x, ${link(ctx, '/img/logo-224.webp')} 2x" width="44" height="44" alt=""></span>
      <span class="brand-text"><strong>Mr. Restore</strong> <span>ADVANTAGE</span></span>
    </a>
    <nav class="nav-desktop" aria-label="Main">${navLinks}<a class="nav-phone" href="${BRAND.phoneHref}" data-track="click_call">${BRAND.phoneDisplay}</a>${cta}</nav>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-drawer" data-menu><span class="menu-open">${ICON.menu}</span><span class="menu-close">${ICON.close}</span><span class="visually-hidden">Menu</span></button>
  </div>
  <nav class="drawer" id="site-drawer" aria-label="Main menu" data-drawer hidden>
    <div class="container">${navLinks}<a href="${BRAND.phoneHref}" data-track="click_call">Call ${BRAND.phoneDisplay}</a>${cta}</div>
  </nav>
</header>
<main id="main" tabindex="-1">
${mainHtml}
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-row">
      <p class="footer-copy">© ${BRAND.year} ${BRAND.company} · ${BRAND.legalName} · ${BRAND.serviceAreaShort}${license}</p>
      <ul class="footer-links">
        <li><a href="${link(ctx, '/terms')}">Terms</a></li>
        <li><a href="${link(ctx, '/privacy')}">Privacy</a></li>
        <li><a href="mailto:${BRAND.email}">${BRAND.email}</a></li>
      </ul>
    </div>
  </div>
</footer>
${sticky ? StickyMobileBar(ctx, { home: page.home || page.path === '/join' }) : ''}
<div class="consent" data-consent hidden role="region" aria-label="Cookie choices"><p>We use simple analytics to see which pages help people. No names, emails or phone numbers are included.</p><button class="btn btn--ok btn--sm" type="button" data-consent-ok>OK</button><button class="btn btn--secondary btn--sm" type="button" data-consent-no>Opt out</button></div>
<script type="application/json" id="adv-config">${cfg}</script>
<script src="${link(ctx, '/assets/app.js')}" defer></script>
</body>
</html>`;
}
