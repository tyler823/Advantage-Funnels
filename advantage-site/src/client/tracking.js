// First-party campaign storage (90 days) and analytics. IDs come from the build environment.
// Never put names, emails or phone numbers in an event: only the fields listed in docs/advantage/tracking.md.
import { cfg, $, uuid } from './util.js';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
const KEY = 'adv_utm';

export function captureUtms() {
  try {
    const q = new URLSearchParams(location.search);
    const found = {};
    UTM_KEYS.forEach((k) => { if (q.get(k)) found[k] = q.get(k).slice(0, 200); });
    const old = readStored();
    if (Object.keys(found).length) {
      localStorage.setItem(KEY, JSON.stringify({ v: { ...old, ...found }, exp: Date.now() + cfg.utmDays * 864e5 }));
    }
  } catch (e) { /* storage blocked: carry on */ }
}
function readStored() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!o || o.exp < Date.now()) { localStorage.removeItem(KEY); return {}; }
    return o.v || {};
  } catch (e) { return {}; }
}
export function getUtms() { const s = readStored(); const out = {}; UTM_KEYS.forEach((k) => { out[k] = s[k] || ''; }); return out; }

// ---- analytics
const CONSENT_KEY = 'adv_consent';
let optedOut = false;
let loaded = false;
const queue = [];
const META_MAP = { view_plans: 'ViewContent', lead_talk: 'Lead', begin_checkout: 'InitiateCheckout', purchase: 'Purchase' };

function send(name, params, eventId) {
  if (window.gtag && cfg.ga4) window.gtag('event', name, { ...params, transport_type: 'beacon' });
  if (window.fbq && cfg.metaPixel && META_MAP[name]) {
    const p = { ...params };
    if (name === 'purchase') { p.currency = 'USD'; }
    window.fbq('track', META_MAP[name], p, { eventID: eventId });
  }
}
export function track(name, params = {}, id) {
  if (optedOut || (!cfg.ga4 && !cfg.metaPixel)) return;
  const eventId = id || uuid();
  if (!loaded) queue.push([name, params, eventId]); else send(name, params, eventId);
  return eventId;
}

function loadScripts() {
  if (loaded) return;
  if (cfg.ga4) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', cfg.ga4);
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4); document.head.appendChild(s);
  }
  if (cfg.metaPixel) {
    /* Standard Meta Pixel loader, loaded after the page is interactive. */
    (function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = true; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', cfg.metaPixel);
    window.fbq('track', 'PageView');
  }
  loaded = true;
  queue.splice(0).forEach((a) => send(...a));
}

// Loads the analytics scripts right away (used just before the browser leaves for checkout) so waiting events are sent.
export function flushNow() { if (!loaded && !optedOut && (cfg.ga4 || cfg.metaPixel)) loadScripts(); }

export function initAnalytics() {
  if (!cfg.ga4 && !cfg.metaPixel) return;
  let status = null;
  try { status = localStorage.getItem(CONSENT_KEY); } catch (e) {}
  optedOut = status === 'no';
  const banner = $('[data-consent]');
  if (banner && !status) {
    banner.hidden = false;
    const done = (v) => { try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {} banner.hidden = true; if (v === 'no') { optedOut = true; if (cfg.ga4) window['ga-disable-' + cfg.ga4] = true; } };
    $('[data-consent-ok]', banner).addEventListener('click', () => done('yes'));
    $('[data-consent-no]', banner).addEventListener('click', () => done('no'));
  }
  if (optedOut) return;
  const go = () => (window.requestIdleCallback ? requestIdleCallback(loadScripts, { timeout: 3000 }) : setTimeout(loadScripts, 1500));
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
}
