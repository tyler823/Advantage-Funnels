// "/join": plan choice, details, review and consent, then payment (provider swappable; see client/payment.js).
// While the offer is not live this page only shows the waitlist form.
import { esc, money, link } from '../lib/html.js';
import { TIERS, BRAND } from '../config/offer.js';
import { Field, Checkbox, WaitlistForm, Button } from '../components/index.js';
import { layout } from '../lib/layout.js';

const A = TIERS.advantage;
const H = TIERS.homeManager;

const PLANS = [
  { key: 'advantage', title: `${A.name}: ${money(A.monthly)}/mo`, sub: 'Month to month. Cancel anytime.', billing: `${money(A.monthly)} billed monthly. Month to month, cancel anytime.`, term: 'You can cancel anytime.' },
  { key: 'home_manager_monthly', title: `${H.name}: ${money(H.monthly)}/mo`, sub: `${H.termMonths}-month membership`, billing: `${money(H.monthly)} billed monthly for ${H.termMonths} months (${money(H.yearly)} total, the same as paying for the year).`, term: `Home Manager is a ${H.termMonths}-month membership. You can cancel at the end of your ${H.termMonths}-month term.` },
  { key: 'home_manager_yearly', title: `${H.name}: ${money(H.yearly)}/year`, sub: `${H.termMonths}-month membership, paid once`, billing: `${money(H.yearly)} billed once for the ${H.termMonths}-month membership. No discount for paying up front.`, term: `Home Manager is a ${H.termMonths}-month membership. You can cancel at the end of your ${H.termMonths}-month term.` },
];

const CREDIT_RULES = [
  'Every dollar you pay becomes restoration credit.',
  'Credit can be used on any restoration work Mr. Restore performs (water, fire and storm mitigation, contents cleaning and storage, repairs and reconstruction), on an insurance claim job or a job you pay for yourself.',
  'Credit does not pay for plumbing, HVAC, roofing or other trade work, including work we arrange through Home Manager.',
  'No cap and no expiration while your membership is active. You can use what you have paid in right away.',
  'Cancelling ends your credit. Credit has no cash value and is not refundable.',
  'Credit moves to a new home inside our service area after you tell us and we inspect the new home.',
  'Advantage is not insurance. There are no discounts or promo codes.',
];

export function joinPage(ctx) {
  const page = { path: '/join', title: 'Join the Advantage Program | Mr. Restore', description: 'Choose your Mr. Restore Advantage membership and get your DFW home on a restoration inspection schedule.', noindex: !ctx.live, source: 'website' };
  if (!ctx.live) {
    const html = `<section class="section"><div class="container"><div class="form-card"><h1 style="font-size:var(--fs-3)">Be first to know when Advantage opens.</h1><p>Opening soon. Past Mr. Restore customers get first access.</p>${WaitlistForm(ctx, 'jwait', { source: 'website' })}</div></div></section>`;
    page.title = 'Get notified | Mr. Restore Advantage Program';
    page.description = 'Advantage is opening soon. Leave your details and we will let you know.';
    return { page, html: layout(ctx, page, html) };
  }
  const planCards = PLANS.map((p, i) => `<label class="radio-card"><input type="radio" name="plan" value="${p.key}"${i === 0 ? ' checked' : ''}><span><strong>${esc(p.title)}</strong>${esc(p.sub)}</span></label>`).join('');
  const summaries = PLANS.map((p) => `<div class="summary" data-summary="${p.key}" hidden><h3>${esc(p.title)}</h3><ul><li><strong>Price and billing:</strong> ${esc(p.billing)}</li><li><strong>Cancellation:</strong> ${esc(p.term)}</li></ul></div>`).join('');
  const html = `<section class="section"><div class="container"><div class="form-card" data-join>
  <h1 style="font-size:var(--fs-3)">Join the Advantage Program</h1>
  <ol class="stepper" aria-label="Progress"><li data-step-dot="1" class="is-current">1. Choose plan</li><li data-step-dot="2">2. Details</li><li data-step-dot="3">3. Review</li></ol>

  <div class="panel" data-panel="1"><fieldset style="border:0;padding:0;margin:0;display:grid;gap:.75rem"><legend class="visually-hidden">Choose your plan</legend>${planCards}</fieldset>
    <div class="step-actions"><button class="btn btn--primary" type="button" data-next="2">Continue</button></div></div>

  <div class="panel" data-panel="2" hidden><form class="form" id="join-details" data-form="join-details" novalidate>
    ${Field({ id: 'j-first', name: 'firstName', label: 'First name', autocomplete: 'given-name' })}
    ${Field({ id: 'j-last', name: 'lastName', label: 'Last name', autocomplete: 'family-name' })}
    ${Field({ id: 'j-email', name: 'email', label: 'Email', type: 'email', autocomplete: 'email' })}
    ${Field({ id: 'j-phone', name: 'phone', label: 'Mobile phone', type: 'tel', autocomplete: 'tel', inputmode: 'tel' })}
    ${Field({ id: 'j-address', name: 'address', label: 'Service address', autocomplete: 'street-address' })}
    ${Field({ id: 'j-zip', name: 'zip', label: 'ZIP code', autocomplete: 'postal-code', inputmode: 'numeric' })}
    <div class="hp" aria-hidden="true"><label for="j-hp">Leave this field empty</label><input type="text" id="j-hp" name="company_website" tabindex="-1" autocomplete="off"></div>
    <p class="zip-note" role="status" data-zip-note></p>
    <div class="step-actions"><button class="btn btn--secondary" type="button" data-next="1">Back</button><button class="btn btn--primary" type="submit">Continue</button></div>
  </form></div>

  <div class="panel" data-panel="3" hidden><form class="form" id="join-review" data-form="join-review" novalidate>
    <h2 style="font-size:var(--fs-2)">Review your membership</h2>
    ${summaries}
    <div class="summary"><h3>How credit works</h3><ul>${CREDIT_RULES.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div>
    ${Checkbox({ id: 'j-terms', name: 'terms', label: `I've read and agree to the <a href="${link(ctx, '/terms')}" target="_blank" rel="noopener">Membership Terms</a>` })}
    <p class="form-status" role="status" data-status></p>
    <div class="step-actions"><button class="btn btn--secondary" type="button" data-next="2">Back</button><button class="btn btn--primary" type="submit">Continue to payment</button></div>
  </form></div>

  <div class="panel" data-panel="4" hidden tabindex="-1"><h2 style="font-size:var(--fs-2)">Payments coming soon</h2><p>Thanks. We saved your details and your plan choice. Online payment is not open yet, so we have not charged anything. A Mr. Restore team member will contact you to finish setting up your membership.</p><p>Questions? Call <a href="${BRAND.phoneHref}" data-track="click_call">${BRAND.phoneDisplay}</a>.</p></div>
  </div></div></section>`;
  return { page, html: layout(ctx, page, html) };
}
