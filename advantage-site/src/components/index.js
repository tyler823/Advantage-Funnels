// Reusable components. Each returns an HTML string. The /styleguide page renders all of them.
//
// BUTTON HIERARCHY (strict):
//   primary   = solid Signal Red pill. Red is ONLY for primary actions. One primary action per section.
//   secondary = transparent pill with a 2px border (navy on light, white on navy)
//   tertiary  = Signal Blue bold text link with an arrow (TextLink)
import { esc, attrs, link, money } from '../lib/html.js';
import { TIERS, FORM_RULES, BRAND } from '../config/offer.js';

export const ICON = {
  arrow: '<svg class="ico-arrow" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
  check: '<svg class="ico-check" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12"/><path d="M7 12.5l3.2 3.2L17 8.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
};

const href = (ctx, h) => (h.startsWith('/') ? link(ctx, h) : h);

// ---- Button: variant "primary" (red) or "secondary" (outline)
export function Button(ctx, { label, href: h, variant = 'primary', size, track, type = 'button', icon, extra = {} }) {
  const cls = ['btn', `btn--${variant}`, size ? `btn--${size}` : ''].filter(Boolean).join(' ');
  const inner = `${icon || ''}${esc(label)}`;
  if (h) return `<a class="${cls}" ${attrs({ href: href(ctx, h), 'data-track': track, ...extra })}>${inner}</a>`;
  return `<button class="${cls}" ${attrs({ type, 'data-track': track, ...extra })}>${inner}</button>`;
}

// ---- Tertiary: Signal Blue bold text link with an arrow
export const TextLink = (ctx, { label, href: h, extra = {} }) => `<a class="text-link" ${attrs({ href: href(ctx, h), ...extra })}>${esc(label)}${ICON.arrow}</a>`;

// ---- SectionHeader (eyebrow + H2)
export function SectionHeader({ eyebrow, title, intro, center, id }) {
  return `<div class="section-header${center ? ' center' : ''}">${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}<h2${id ? ` id="${id}"` : ''}>${esc(title)}</h2>${intro ? `<p class="intro">${intro}</p>` : ''}</div>`;
}

// ---- Card
export const Card = ({ title, body, featured }) =>
  `<div class="card${featured ? ' card--featured' : ''}">${title ? `<h3>${esc(title)}</h3>` : ''}<p>${esc(body)}</p></div>`;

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

// ---- Lite video embed: only a poster and a play button load with the page. The Vimeo player is added after the click.
export function VideoLite(ctx, { id, src, poster, title, alt }) {
  if (!src) return '';
  return `<div class="video" data-video ${attrs({ 'data-video-id': id, 'data-video-src': src, 'data-video-title': title })}>
  ${Img({ src: link(ctx, poster), alt, width: 1280, height: 720 })}
  <button class="video-play" type="button" data-video-play aria-label="Play video: ${esc(title)}"><svg viewBox="0 0 96 96" width="96" height="96" aria-hidden="true" focusable="false"><circle cx="48" cy="48" r="48" fill="#fff"/><path d="M39 29l30 19-30 19z" fill="#0D2442"/></svg></button>
  </div>`;
}

// ---- Form fields: visible labels, inline errors
export function Field({ id, name, label, type = 'text', required = true, autocomplete, inputmode, placeholder, options, cls = '' }) {
  const err = `<p class="field-error" id="${id}-err" role="alert"></p>`;
  const common = { id, name, 'aria-describedby': `${id}-err`, 'aria-required': required ? 'true' : undefined, required: required || undefined, autocomplete, inputmode, placeholder };
  const control = options
    ? `<select ${attrs(common)}>${options.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`
    : `<input ${attrs({ type, ...common })}>`;
  return `<div class="field ${cls}" data-field="${name}"><label for="${id}">${esc(label)}${required ? '' : ' (optional)'}</label>${control}${err}</div>`;
}
export function Checkbox({ id, name, label, required = true }) {
  return `<div class="field" data-field="${name}"><div class="check"><input type="checkbox" ${attrs({ id, name, required: required || undefined, 'aria-required': required ? 'true' : undefined, 'aria-describedby': `${id}-err` })}><label for="${id}">${label}</label></div><p class="field-error" id="${id}-err" role="alert"></p></div>`;
}
const honeypot = (id) => `<div class="hp" aria-hidden="true"><label for="${id}-hp">Leave this field empty</label><input type="text" id="${id}-hp" name="company_website" tabindex="-1" autocomplete="off"></div>`;
const formBase = (id, kind, inner, button) =>
  `<form class="form" id="${id}" data-form="${kind}" novalidate>${inner}${honeypot(id)}<p class="zip-note" role="status" data-zip-note></p><p class="form-status" role="status" data-status></p><button class="btn btn--primary" type="submit">${esc(button)}</button></form>`;

const ZIP_FIELD = (p) => Field({ id: `${p}-zip`, name: 'zip', label: 'ZIP code', autocomplete: 'postal-code', inputmode: 'numeric' });

// ---- "Request a call" form (posts to the talk webhook)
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

export function ReferForm(ctx, p = 'refer') {
  return formBase(p, 'refer', `
    ${Field({ id: `${p}-yname`, name: 'referrerName', label: 'Your name', autocomplete: 'name' })}
    ${Field({ id: `${p}-yemail`, name: 'referrerEmail', label: 'Your email', type: 'email', autocomplete: 'email' })}
    ${Field({ id: `${p}-nfirst`, name: 'neighborFirstName', label: "Neighbor's first name" })}
    ${Field({ id: `${p}-ncontact`, name: 'neighborContact', label: "Neighbor's email or phone" })}
    ${Field({ id: `${p}-zip`, name: 'zip', label: "Neighbor's ZIP code", inputmode: 'numeric', autocomplete: 'off' })}
    ${Checkbox({ id: `${p}-agreed`, name: 'neighborAgreed', label: 'My neighbor agreed to be contacted by Mr. Restore about the Advantage Program.' })}`, 'Send');
}

// ---- The sign-up form (home page #join section and /join page). Step 1: plan. Step 2: details.
// On submit the browser script validates, sends the details to GoHighLevel, then goes to the plan's payment link.
export function JoinForm(ctx, { selected = 'advantage' } = {}) {
  const A = TIERS.advantage, H = TIERS.homeManager;
  const radio = (value, name, price, sub) => `<label class="plan-radio"><input type="radio" name="plan" value="${value}"${selected === value ? ' checked' : ''}><span class="plan-radio-body"><span class="plan-radio-top"><strong>${esc(name)}</strong><span class="plan-radio-price">${price}</span></span><span class="plan-radio-sub">${sub}</span></span></label>`;
  const p = 'jf';
  const submit = ctx.live
    ? `<button class="btn btn--primary btn--block" type="submit">Start building credit</button>
    <p class="form-fine">Next, you'll go to our secure checkout to finish signing up. By joining you agree to the <a href="${link(ctx, '/terms')}">membership terms</a>.</p>`
    : `<a class="btn btn--primary btn--block" href="${link(ctx, '/talk')}">Talk to us</a>`;
  if (!ctx.live) return `<div class="join-card"><h3 class="join-step">Online sign-up is paused</h3><p>Please call us or leave your details and we'll call you.</p>${submit}</div>`;
  return `<form class="join-card form" id="join-form" data-form="join" novalidate>
    <fieldset class="join-fieldset"><legend><span class="join-step">Step 1 · Choose your plan</span></legend>
      <div class="plan-radios">
        ${radio('advantage', A.name, `${money(A.monthly)}/month`, `Month to month · ${A.inspectionsPerYear} inspections a year`)}
        ${radio('home_manager', 'Home Manager', `${money(H.yearly)}/year`, `Paid yearly · ${H.inspectionsPerYear} inspections a year`)}
      </div>
    </fieldset>
    <fieldset class="join-fieldset"><legend><span class="join-step">Step 2 · Your details</span></legend>
      <div class="join-grid">
        ${Field({ id: `${p}-first`, name: 'firstName', label: 'First name', autocomplete: 'given-name' })}
        ${Field({ id: `${p}-last`, name: 'lastName', label: 'Last name', autocomplete: 'family-name' })}
        ${Field({ id: `${p}-email`, name: 'email', label: 'Email', type: 'email', autocomplete: 'email' })}
        ${Field({ id: `${p}-phone`, name: 'phone', label: 'Mobile phone', type: 'tel', autocomplete: 'tel', inputmode: 'tel' })}
        ${Field({ id: `${p}-address`, name: 'address', label: 'Home address', autocomplete: 'street-address', cls: 'field--wide' })}
        ${Field({ id: `${p}-zip`, name: 'zip', label: 'ZIP code', autocomplete: 'postal-code', inputmode: 'numeric' })}
      </div>
      ${Checkbox({ id: `${p}-past`, name: 'pastCustomer', label: "I'm a past Mr. Restore customer", required: false })}
      ${Checkbox({ id: `${p}-consent`, name: 'consent', label: esc(FORM_RULES.consentTalk) })}
    </fieldset>
    ${honeypot(p)}
    <p class="zip-note" role="status" data-zip-note></p>
    <p class="form-status" role="status" data-status></p>
    ${submit}
  </form>`;
}

// ---- Mobile sticky bar: Call (1/3) + Start building credit (2/3). Shown on small screens only.
export function StickyMobileBar(ctx, { home = false } = {}) {
  const target = home ? '#join' : link(ctx, '/join') + '#join';
  return `<nav class="sticky-bar" data-sticky-bar aria-label="Quick actions"><a class="btn btn--secondary" href="${BRAND.phoneHref}" data-track="click_call">Call</a><a class="btn btn--primary" href="${target}" data-track="cta_sticky">Start building credit</a></nav>`;
}

export { money };
