// Reusable components. Each returns an HTML string. The /styleguide page renders all of them.
import { esc, attrs, link, money } from '../lib/html.js';
import { TIERS, BRAND, FORM_RULES } from '../config/offer.js';

// ---- Button: primary = Signal Red (call to action only), secondary = navy outline
export function Button(ctx, { label, href, variant = 'primary', size, open, track, type = 'button', extra = {} }) {
  const cls = ['btn', `btn--${variant}`, size ? `btn--${size}` : ''].filter(Boolean).join(' ');
  const data = { 'data-open': open, 'data-track': track, ...extra };
  if (href) return `<a class="${cls}" ${attrs({ href: href.startsWith('/') ? link(ctx, href) : href, ...data })}>${esc(label)}</a>`;
  return `<button class="${cls}" ${attrs({ type, ...data })}>${esc(label)}</button>`;
}

// "Join" buttons turn into "Get notified" (opens the waitlist form) while the offer is not live.
export function JoinButton(ctx, { plan = 'advantage', label, variant = 'primary', size } = {}) {
  if (ctx.live) return Button(ctx, { label: label || `Join ${plan === 'home_manager' ? TIERS.homeManager.name : TIERS.advantage.name}`, href: `/join?plan=${plan}`, variant, size });
  return Button(ctx, { label: 'Get notified', open: 'waitlist', variant, size });
}

// ---- SectionHeader
export function SectionHeader({ eyebrow, title, intro, center, id }) {
  return `<div class="section-header${center ? ' center' : ''}">${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}<h2${id ? ` id="${id}"` : ''}>${esc(title)}</h2>${intro ? `<p>${intro}</p>` : ''}</div>`;
}

// ---- Card
export const Card = ({ title, body, featured }) =>
  `<div class="card${featured ? ' card--featured' : ''}">${title ? `<h3>${esc(title)}</h3>` : ''}<p>${esc(body)}</p></div>`;

// ---- PlanCard (only ever rendered when the offer is live)
export function PlanCard(ctx, plan) {
  const items = plan.items.map((i) => `<li>${esc(i)}</li>`).join('');
  return `<div class="plan-wrap ${plan.wrapClass || ''}">
  <p class="plan-label">${esc(plan.label || '')}</p>
  <article class="card plan-card ${plan.featured ? 'card--featured' : ''}" aria-labelledby="plan-${plan.id}">
    <h3 id="plan-${plan.id}">${esc(plan.name)}</h3>
    <p class="price">${plan.priceHtml}</p>
    <p class="price-sub">${esc(plan.priceSub)}</p>
    <ul class="checklist">${items}</ul>
    ${plan.cta}
    ${plan.secondary || ''}
  </article></div>`;
}

// ---- Accordion (buttons + regions; every item collapsed to start)
export function Accordion(items, idPrefix = 'faq') {
  return `<div class="accordion" data-accordion>${items
    .map(
      (it, i) => `<div class="acc-item"><h3><button class="acc-btn" type="button" aria-expanded="false" aria-controls="${idPrefix}-p${i}" id="${idPrefix}-b${i}">${esc(it.q)}</button></h3><div class="acc-panel" id="${idPrefix}-p${i}" role="region" aria-labelledby="${idPrefix}-b${i}" hidden><p>${esc(it.a)}</p></div></div>`
    )
    .join('')}</div>`;
}

// ---- Image helper: always carries width, height and alt text
export const Img = ({ src, alt, width, height, cls = '', priority = false }) =>
  `<img ${attrs({ src, alt, width, height, class: cls || undefined, loading: priority ? undefined : 'lazy', decoding: 'async', fetchpriority: priority ? 'high' : undefined })}>`;

// ---- VideoClickToPlay: shows a poster; the video file is only fetched after a click.
export function VideoClickToPlay(ctx, { id, src, poster, title, alt }) {
  const ready = Boolean(src);
  return `<div class="video" data-video ${attrs({ 'data-video-id': id, 'data-video-src': ready ? src : undefined })}>
  ${Img({ src: link(ctx, poster), alt, width: 1280, height: 720 })}
  ${ready
    ? `<button class="video-play" type="button" data-video-play aria-label="Play video: ${esc(title)}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#fff"/><path d="M26 20l20 12-20 12z" fill="#0D2442"/></svg><span>Watch (no sound until you press play)</span></button>`
    : `<p class="video-soon">Video coming soon</p>`}
  </div>`;
}

// ---- Form fields: visible labels, inline errors
export function Field({ id, name, label, type = 'text', required = true, autocomplete, inputmode, placeholder, options, hint }) {
  const err = `<p class="field-error" id="${id}-err" role="alert"></p>`;
  const common = { id, name, 'aria-describedby': `${id}-err`, 'aria-required': required ? 'true' : undefined, required: required || undefined, autocomplete, inputmode, placeholder };
  const control = options
    ? `<select ${attrs(common)}>${options.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`
    : `<input ${attrs({ type, ...common })}>`;
  return `<div class="field" data-field="${name}"><label for="${id}">${esc(label)}${required ? '' : ' (optional)'}</label>${control}${err}</div>`;
}
export function Checkbox({ id, name, label, required = true }) {
  return `<div class="field" data-field="${name}"><div class="check"><input type="checkbox" ${attrs({ id, name, required: required || undefined, 'aria-required': required ? 'true' : undefined, 'aria-describedby': `${id}-err` })}><label for="${id}">${label}</label></div><p class="field-error" id="${id}-err" role="alert"></p></div>`;
}
const honeypot = (id) => `<div class="hp" aria-hidden="true"><label for="${id}-hp">Leave this field empty</label><input type="text" id="${id}-hp" name="company_website" tabindex="-1" autocomplete="off"></div>`;
const formBase = (id, kind, inner, button) =>
  `<form class="form" id="${id}" data-form="${kind}" novalidate>${inner}${honeypot(id)}<p class="zip-note" role="status" data-zip-note></p><p class="form-status" role="status" data-status></p><button class="btn btn--primary" type="submit">${esc(button)}</button></form>`;

const ZIP_FIELD = (p) => Field({ id: `${p}-zip`, name: 'zip', label: 'ZIP code', autocomplete: 'postal-code', inputmode: 'numeric' });

export function TalkForm(ctx, p = 'talk', { plan = '', source = '' } = {}) {
  return formBase(p, 'talk', `
    <input type="hidden" name="plan" value="${esc(plan)}"><input type="hidden" name="source" value="${esc(source)}">
    ${Field({ id: `${p}-first`, name: 'firstName', label: 'First name', autocomplete: 'given-name' })}
    ${Field({ id: `${p}-phone`, name: 'phone', label: 'Mobile phone', type: 'tel', autocomplete: 'tel', inputmode: 'tel' })}
    ${Field({ id: `${p}-email`, name: 'email', label: 'Email', type: 'email', autocomplete: 'email' })}
    ${ZIP_FIELD(p)}
    ${Field({ id: `${p}-interest`, name: 'interest', label: 'Interested in', required: false, options: [['not_sure', 'Not sure'], ['advantage', 'Advantage'], ['home_manager', 'Home Manager']] })}
    ${Checkbox({ id: `${p}-consent`, name: 'consent', label: esc(FORM_RULES.consentTalk) })}`, 'Talk to us');
}

export function WaitlistForm(ctx, p = 'waitlist', { source = '' } = {}) {
  return formBase(p, 'waitlist', `
    <input type="hidden" name="source" value="${esc(source)}">
    ${Field({ id: `${p}-first`, name: 'firstName', label: 'First name', autocomplete: 'given-name' })}
    ${Field({ id: `${p}-email`, name: 'email', label: 'Email', type: 'email', autocomplete: 'email' })}
    ${Field({ id: `${p}-phone`, name: 'phone', label: 'Mobile phone', type: 'tel', autocomplete: 'tel', inputmode: 'tel' })}
    ${ZIP_FIELD(p)}
    ${Checkbox({ id: `${p}-past`, name: 'pastCustomer', label: "I'm a past Mr. Restore customer", required: false })}
    ${Checkbox({ id: `${p}-consent`, name: 'consent', label: esc(FORM_RULES.consentTalk) })}`, 'Get notified');
}

export function ReferForm(ctx, p = 'refer') {
  return formBase(p, 'refer', `
    ${Field({ id: `${p}-yname`, name: 'referrerName', label: 'Your name', autocomplete: 'name' })}
    ${Field({ id: `${p}-yemail`, name: 'referrerEmail', label: 'Your email', type: 'email', autocomplete: 'email' })}
    ${Field({ id: `${p}-nfirst`, name: 'neighborFirstName', label: "Neighbor's first name" })}
    ${Field({ id: `${p}-ncontact`, name: 'neighborContact', label: "Neighbor's email or phone" })}
    ${Field({ id: `${p}-zip`, name: 'zip', label: "Neighbor's ZIP code", inputmode: 'numeric', autocomplete: 'off' })}
    ${Checkbox({ id: `${p}-agreed`, name: 'neighborAgreed', label: 'My neighbor agreed to be contacted by Mr. Restore about the Advantage Program.' })}`, 'Send');
}

// ---- StickyMobileBar (Call + See plans, or Get notified while in waitlist mode)
export function StickyMobileBar(ctx) {
  const second = ctx.live ? Button(ctx, { label: 'See plans', href: '#plans', variant: 'primary', track: 'see_plans' }) : Button(ctx, { label: 'Get notified', open: 'waitlist', variant: 'primary' });
  return `<div class="sticky-bar" data-sticky-bar><a class="btn btn--secondary" href="${BRAND.phoneHref}" data-track="click_call">Call</a>${second}</div>`;
}

// Commented-out on purpose: needs written permission from the customer before use.
// export const Testimonial = ({ quote, name, town }) => ...

export { money };
