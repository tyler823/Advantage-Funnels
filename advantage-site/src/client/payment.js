// Payment is behind one small interface so the provider can be swapped without touching the join page.
// A provider is { start(details, plan) -> Promise<{status}> }. Pick one with the PAYMENT_PROVIDER setting.
//   placeholder : sends the details to GoHighLevel tagged advantage_join_intent and shows "Payments coming soon".
//   stripe      : (not built) Stripe Checkout. Create the session server-side, then redirect.
//   ghl         : (not built) GoHighLevel payment link or order form.
import { cfg, path } from './util.js';
import { postWebhook, tagList, commonFields } from './forms.js';
import { getUtms, track } from './tracking.js';

export const PLAN_INFO = {
  advantage: { tag: 'plan_advantage', billing: 'monthly', tier: 'advantage', value: () => cfg.tiers.advantage.monthly },
  home_manager_monthly: { tag: 'plan_home_manager', billing: 'monthly', tier: 'home_manager', value: () => cfg.tiers.home_manager.monthly },
  home_manager_yearly: { tag: 'plan_home_manager', billing: 'yearly', tier: 'home_manager', value: () => cfg.tiers.home_manager.yearly },
};

export async function sendJoinWebhook(details, planKey, extraTags, formName) {
  const info = PLAN_INFO[planKey];
  const payload = { ...commonFields(document.createElement('form'), 'website'), formName, ...details, selectedPlan: planKey, billing: info.billing,
    termsAccepted: true, tags: tagList([...extraTags, info.tag, 'billing_' + info.billing], getUtms(), 'website') };
  return postWebhook(cfg.webhooks.join, payload);
}

const providers = {
  placeholder: { async start(details, planKey) { await sendJoinWebhook(details, planKey, ['advantage_join_intent'], 'advantage_join_intent'); return { status: 'coming_soon' }; } },
  stripe: { async start() { throw new Error('Stripe Checkout is not connected yet.'); } },
  ghl: { async start() { throw new Error('GoHighLevel payments are not connected yet.'); } },
};
export const provider = () => providers[cfg.payment] || providers.placeholder;

// Call this when a provider confirms a real payment (from its success redirect or webhook handler).
// Tags the contact advantage_member + plan in GoHighLevel, records the purchase, goes to the thank-you page.
export async function completePurchase(details, planKey) {
  const info = PLAN_INFO[planKey];
  await sendJoinWebhook(details, planKey, ['advantage_member'], 'advantage_member');
  track('purchase', { plan: info.tier, value: info.value() });
  location.href = path('/thank-you-join');
}
window.AdvantagePay = { completePurchase };
