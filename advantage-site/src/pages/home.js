// "/" plus its two variants "/welcome" and "/new-home". Copy is exactly as supplied.
import { esc, money, link } from '../lib/html.js';
import { BRAND, TIERS, VIDEOS, LANDING_VARIANTS } from '../config/offer.js';
import { Button, JoinButton, SectionHeader, PlanCard, Accordion, Img, VideoClickToPlay, WaitlistForm, Card } from '../components/index.js';
import { visibleFaq, faqSchema } from '../content/faq.js';
import { layout } from '../lib/layout.js';

const A = TIERS.advantage;
const H = TIERS.homeManager;

const ICONS = {
  inspect: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg>',
  report: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/></svg>',
  follow: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg>',
  credit: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5M5 11.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/></svg>',
};

const STEPS = [
  ['inspect', 'We inspect.', 'A restoration pro checks the spots where water, fire and storm damage usually start, with thermal imaging where it helps.'],
  ['report', 'You get a plain report.', 'Photos, what needs attention, how soon, and which trade to call.'],
  ['follow', 'We follow up.', 'Next visit, we check that the fix held.'],
  ['credit', 'Your credit builds.', 'Every dollar you pay becomes restoration credit with Mr. Restore.'],
];

const CHECKS = [
  'Plumbing fixtures and supply lines', 'Water heater', 'HVAC drain lines and pans', 'Appliances (washer, ice maker, dishwasher)', 'Attic access',
  'Roof line, gutters and drainage from the ground', 'Windows, doors and exterior openings', 'Thermal imaging where it helps', 'Moisture readings',
];

export function plansSection(ctx) {
  const adv = PlanCard(ctx, {
    id: 'advantage', name: A.name, label: 'Start here', featured: true, wrapClass: 'plan-wrap--adv',
    priceHtml: `${money(A.monthly)} <small>/month</small>`, priceSub: 'Month to month',
    items: [
      `Every dollar becomes restoration credit (${money(A.creditPerYear)} a year)`,
      `${A.inspectionsPerYear} restoration inspections a year (spring and fall)`,
      'Photo report and follow-up after every visit',
      'Priority response, ahead of non-members',
      'Credit moves with you within our service area',
    ],
    cta: JoinButton(ctx, { plan: 'advantage' }),
  });
  const hm = PlanCard(ctx, {
    id: 'home-manager', name: H.name, label: '', wrapClass: 'plan-wrap--hm',
    priceHtml: `${money(H.yearly)} <small>/year</small>`, priceSub: `or ${money(H.monthly)}/month (${H.termMonths}-month membership)`,
    items: [
      `Every dollar becomes restoration credit (${money(H.creditPerYear)} a year)`,
      `${H.inspectionsPerYear} restoration inspections a year (quarterly)`,
      'One call for any home repair. We arrange the plumber, HVAC tech or other trade.',
      'Direct line to co-founder Clint Junell',
      'First in line when you call with damage',
    ],
    cta: Button(ctx, { label: 'Talk to us about Home Manager', href: '/talk?plan=home_manager', open: 'talk', extra: { 'data-plan': 'home_manager' } }),
    secondary: `<a class="text-link" href="${link(ctx, '/join?plan=home_manager')}">Or join now</a>`,
  });
  return `<section class="section section--fog" id="plans" aria-labelledby="plans-title" data-view-plans>
  <div class="container">
    ${SectionHeader({ title: 'Two ways to be a member', id: 'plans-title', center: true })}
    <div class="plans">${adv}${hm}</div>
    <p class="small plans-note">Advantage is not insurance or a home warranty. Restoration credit can only be used for restoration work Mr. Restore performs, while your membership is active. Credit ends if your membership ends and has no cash value. <a href="${link(ctx, '/terms')}">See membership terms</a>.</p>
  </div></section>`;
}

function calculatorSection(ctx) {
  const months = 12;
  return `<section class="section" aria-labelledby="calc-title"><div class="container">
  ${SectionHeader({ title: 'Watch your credit add up', id: 'calc-title', center: true })}
  <div class="calc" data-calculator>
    <fieldset class="toggle-fieldset" style="border:0;padding:0;margin:0"><legend class="visually-hidden">Choose a plan</legend>
    <div class="toggle">
      <label><input type="radio" name="calc-plan" value="advantage" checked><span>${esc(A.name)}</span></label>
      <label><input type="radio" name="calc-plan" value="home_manager"><span>Home Manager</span></label>
    </div></fieldset>
    <div class="calc-months"><label for="calc-months">Months of membership</label><span id="calc-months-val">${months}</span></div>
    <input type="range" id="calc-months" min="1" max="60" value="${months}" aria-describedby="calc-caption">
    <p class="calc-out" aria-live="polite"><span class="calc-number" id="calc-number">${money(A.monthly * months)}</span><span class="calc-caption" id="calc-caption">in restoration credit after ${months} months</span></p>
    <p class="small center" style="margin:var(--space-2) 0 0">Credit is usable for restoration work by Mr. Restore while you're a member.</p>
  </div></div></section>`;
}

export function homePage(ctx, variantKey = 'main') {
  const v = LANDING_VARIANTS[variantKey];
  const live = ctx.live;
  const heroPrimary = live
    ? Button(ctx, { label: 'See plans', href: '#plans', track: 'see_plans' })
    : Button(ctx, { label: 'Get notified', open: 'waitlist' });
  const heroSecondary = Button(ctx, { label: 'Talk to us', href: '/talk', open: 'talk', variant: 'secondary' });

  const hero = `<section class="hero section--navy on-navy" data-hero aria-labelledby="hero-title"><div class="container">
  <div>
    <p class="eyebrow">Mr. Restore Advantage · For DFW homeowners</p>
    <h1 id="hero-title">${esc(v.h1)}</h1>
    <p class="lead">Twice a year, a Mr. Restore restoration pro inspects your home and shows you what needs attention. Every dollar of your membership is saved as restoration credit for the day you need us.</p>
    <div class="btn-row">${heroPrimary}${heroSecondary}</div>
    ${live ? '' : '<p class="waitlist-line">Opening soon. Past Mr. Restore customers get first access.</p>'}
    <p class="trust">Serving DFW since ${BRAND.founded} · BBB A+ rated · IICRC certified</p>
  </div>
  <div class="hero-media">${Img({ src: link(ctx, '/img/hero-placeholder.svg'), alt: 'Photo placeholder: a Mr. Restore inspector using a thermal camera inside a home', width: 1200, height: 900, priority: true })}</div>
  </div></section>`;

  const how = `<section class="section" aria-labelledby="how-title"><div class="container">
  ${SectionHeader({ title: 'How it works', id: 'how-title' })}
  <ol class="steps">${STEPS.map(([ic, t, d]) => `<li class="step"><div class="step-icon">${ICONS[ic]}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
  </div></section>`;

  const inspect = `<section class="section section--fog" aria-labelledby="inspect-title"><div class="container inspect">
  <div>
    ${SectionHeader({ title: 'What we check, twice a year', id: 'inspect-title' })}
    <ul class="checklist checklist--cols">${CHECKS.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <p class="small">This is not a real estate home inspection.</p>
  </div>
  <div>${VideoClickToPlay(ctx, { id: VIDEOS.inspection.id, src: ctx.env.videos.inspection || VIDEOS.inspection.src, poster: VIDEOS.inspection.poster, title: 'Inside a Mr. Restore inspection', alt: 'Video placeholder: walkthrough of a Mr. Restore inspection' })}</div>
  </div></section>`;

  const band = `<section class="section section--navy on-navy" aria-labelledby="hm-band-title"><div class="container">
  <h2 id="hm-band-title">One call handles your house.</h2>
  <p style="max-width:42rem">Advantage Home Manager members don't search for contractors. Call us, and we arrange the plumber, HVAC tech, electrician or roofer with a pro we trust. Four inspections a year, first in line when it counts, and a direct line to our co-founder.</p>
  <div class="btn-row">${Button(ctx, { label: 'Learn about Home Manager', href: '/home-manager', variant: 'secondary' })}</div>
  </div></section>`;

  const honest = `<section class="section" aria-labelledby="honest-title"><div class="container">
  ${SectionHeader({ title: 'The questions we hear most', id: 'honest-title' })}
  <div class="cards cards--3">
    ${Card({ title: '"Is this insurance?"', body: 'No. Keep your homeowners insurance. Advantage is a membership that builds restoration credit with Mr. Restore and gets your home checked by restoration pros.' })}
    ${Card({ title: '"What if I never need you?"', body: "Then you've had a restoration pro check your home on a schedule, and your credit keeps building as long as you're a member." })}
    ${Card({ title: `"What's the catch?"`, body: 'Credit lasts as long as your membership. If you cancel, it ends. If you move within our area, it comes with you.' })}
  </div></div></section>`;

  const why = `<section class="section section--fog" aria-labelledby="why-title"><div class="container">
  ${SectionHeader({ title: `The restoration company DFW has called since ${BRAND.founded}`, id: 'why-title' })}
  <ul class="points">
    <li>One company from free evaluation through full reconstruction</li>
    <li>We work for the property owner and bill the insurance company.</li>
    <li>BBB A+ rated</li>
    <li>IICRC certified</li>
  </ul>
  <!-- TESTIMONIAL SLOT (intentionally empty): add a testimonial component here only after
       Tyler supplies the quote and the customer's written permission. -->
  </div></section>`;

  const faq = `<section class="section" aria-labelledby="faq-title" id="faq"><div class="container">
  ${SectionHeader({ title: 'Frequently asked questions', id: 'faq-title', center: true })}
  ${Accordion(visibleFaq(live))}
  </div></section>`;

  const finalCta = live
    ? `<section class="section section--navy on-navy center" aria-labelledby="final-title"><div class="container">
  <h2 id="final-title">Start building for the day you need us.</h2>
  <div class="btn-row" style="justify-content:center">${JoinButton(ctx, { plan: 'advantage' })}${Button(ctx, { label: 'Talk to us', href: '/talk', open: 'talk', variant: 'secondary' })}</div>
  <p style="margin-top:var(--space-3)"><a href="${BRAND.phoneHref}" data-track="click_call">${BRAND.phoneDisplay}</a></p></div></section>`
    : `<section class="section section--navy on-navy center" aria-labelledby="final-title"><div class="container">
  <h2 id="final-title">Be first to know when Advantage opens.</h2>
  <div class="inline-form">${WaitlistForm(ctx, 'iwait', { source: v.source })}</div>
  <p style="margin-top:var(--space-3)"><a href="${BRAND.phoneHref}" data-track="click_call">${BRAND.phoneDisplay}</a></p></div></section>`;

  const parts = [hero, how, live ? plansSection(ctx) : '', live ? calculatorSection(ctx) : '', inspect, band, honest, why, faq, finalCta];
  const page = {
    path: v.path,
    canonicalPath: '/',
    title: v.title || 'Mr. Restore Advantage Program | Restoration inspections for DFW homes',
    description: v.description || (live
      ? 'A Mr. Restore restoration pro inspects your DFW home on a schedule, and every dollar you pay becomes restoration credit with Mr. Restore.'
      : 'A Mr. Restore restoration pro inspects your DFW home on a schedule, and every dollar you pay becomes restoration credit. Join the list to be first to know.'),
    ogImage: '/og/og-home.png',
    schemas: [faqSchema(live)],
    sticky: true,
    source: v.source,
  };
  return { page, html: layout(ctx, page, parts.join('\n')) };
}
