// Checkout hand-off. After the sign-up form, the lead is sent to GoHighLevel and the browser goes to the plan's payment link.
//   - We wait up to cfg.webhookWaitMs (2.5 s) for the webhook. If it fails or times out we STILL go to checkout: never lose the sale.
//   - Out-of-area leads never reach checkout (see join.js).
import { cfg, path } from './util.js';
import { postWebhook } from './forms.js';

export const planInfo = (plan) => cfg.plans[plan] || cfg.plans.advantage;
export const paymentLink = (plan) => cfg.paymentLinks[plan] || '';

// Sends the join payload, waiting no longer than `ms`. Resolves { ok, reason } and never throws.
// The request is sent with keepalive, so a slow one is not cancelled when the browser leaves for checkout.
export function sendWithTimeout(url, payload, ms = cfg.webhookWaitMs) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ ok: false, reason: 'timeout' }), ms);
    postWebhook(url, payload, { keepalive: true }).then(
      () => { clearTimeout(timer); resolve({ ok: true }); },
      (e) => { clearTimeout(timer); resolve({ ok: false, reason: String((e && e.message) || 'error').slice(0, 40) }); }
    );
  });
}

export function goToCheckout(plan) {
  const url = paymentLink(plan);
  // Prefill parameters (email, name, phone) are NOT added: GoHighLevel does not document them for payment links, so the plain link is used.
  if (!/^https:\/\//.test(url)) return false;
  location.assign(url);
  return true;
}

// Optional helper for a payment provider's success redirect: go to the thank-you page.
export function completePurchase() { location.href = path('/thank-you-join'); }
window.AdvantagePay = { completePurchase };
