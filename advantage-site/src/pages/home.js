// "/" plus its two variants "/welcome" and "/new-home". The layout is identical; only the H1 comes from LANDING_VARIANTS.
import { esc, money, link } from '../lib/html.js';
import { BRAND, TIERS, VIDEOS, LANDING_VARIANTS, CLINT_QUOTE } from '../config/offer.js';
import { Button, TextLink, SectionHeader, Accordion, Img, VideoLite, JoinForm, Card, ICON } from '../components/index.js';
import { HeroIllustration } from '../components/HeroIllustration.js';
import { FAQ, faqSchema } from '../content/faq.js';
import { layout } from '../lib/layout.js';

const A = TIERS.advantage;
const H = TIERS.homeManager;

const STEPS = [
  ['We inspect.', 'A restoration pro checks the spots where water, fire and storm damage usually start, with thermal imaging where it helps.'],
  ['You get a plain report.', 'Photos, what needs attention, how soon, and which trade to call.'],
  ['We follow up.', 'Next visit, we check that the fix held.'],
  ['Your credit builds.', 'Every dollar you pay becomes restoration credit with Mr. Restore.'],
];

export const DISCLAIMER = 'Advantage is not insurance or a home warranty. Restoration credit can only be used for restoration work Mr. Restore performs, while your membership is active. Credit ends if your membership ends and has no cash value.';

export function plansSection(ctx) {
  const adv = `<article class="plan plan--adv" aria-labelledby="plan-advantage">
    <h3 id="plan-advantage">${esc(A.name)}</h3>
    <p class="price">${money(A.monthly)} <small>/month</small></p>
    <p class="price-sub">${esc(A.commitment)}</p>
    <ul class="checklist">
      <li>${ICON.check}<span>Every dollar becomes restoration credit (${money(A.creditPerYear)} a year)</span></li>
      <li>${ICON.check}<span>${A.inspectionsPerYear} restoration inspections a year (spring and fall)</span></li>
      <li>${ICON.check}<span>Photo report and follow-up after every visit</span></li>
      <li>${ICON.check}<span>Priority response, ahead of non-members</span></li>
    </ul>
    <div class="plan-cta">${Button(ctx, { label: 'Become a member', href: '#join', extra: { 'data-plan': 'advantage' }, track: 'plan_advantage' })}</div>
  </article>`;
  const hm = `<article class="plan plan--hm" aria-labelledby="plan-home-manager">
    <div class="plan-head"><h3 id="plan-home-manager">${esc(H.name)}</h3><span class="pill">Most complete</span></div>
    <p class="price">${money(H.yearly)} <small>/year</small></p>
    <p class="price-sub">Paid once a year · ${H.termMonths}-month membership</p>
    <ul class="checklist">
      <li>${ICON.check}<span>Every dollar becomes restoration credit (${money(H.creditPerYear)} a year)</span></li>
      <li>${ICON.check}<span>${H.inspectionsPerYear} restoration inspections a year (quarterly)</span></li>
      <li>${ICON.check}<span>One call for any home repair. We arrange the plumber, HVAC tech or other trade.</span></li>
      <li>${ICON.check}<span>Direct line to co-founder Clint Junell</span></li>
      <li>${ICON.check}<span>First in line when you call with damage</span></li>
    </ul>
    <div class="plan-cta">${Button(ctx, { label: 'Join Home Manager', href: '#join', variant: 'secondary', extra: { 'data-plan': 'home_manager' }, track: 'plan_home_manager' })}
    <p class="plan-talk"><a href="${link(ctx, '/talk')}">Questions? Talk to us first</a></p></div>
  </article>`;
  return `<section class="section section--warm" id="plans" aria-labelledby="plans-title" data-view-plans>
  <div class="container">
    ${SectionHeader({ eyebrow: 'Plans', title: 'Two ways to be a member', id: 'plans-title', center: true })}
    <div class="plans">${adv}${hm}</div>
    <p class="small plans-note">${DISCLAIMER} <a href="${link(ctx, '/terms')}">See membership terms</a>.</p>
  </div></section>`;
}

export function joinSection(ctx, { h1 = false } = {}) {
  const H2 = h1 ? 'h1' : 'h2';
  return `<section class="section section--navy on-navy" id="join" aria-labelledby="join-title">
  <div class="container join">
    <div class="join-copy">
      <${H2} id="join-title">Start building for the day you need us.</${H2}>
      <p class="lead">Pick your plan and tell us about your home. It takes about two minutes.</p>
      <ul class="benefits">
        <li>${ICON.check}<span>Every dollar becomes restoration credit</span></li>
        <li>${ICON.check}<span>Restoration pro inspections on a schedule</span></li>
        <li>${ICON.check}<span>Priority response when something happens</span></li>
      </ul>
      <p class="join-call">Questions first? Call <a href="${BRAND.phoneHref}" data-track="click_call">${BRAND.phoneDisplay}</a></p>
    </div>
    <div class="join-form-wrap">${JoinForm(ctx)}</div>
  </div></section>`;
}

export function homePage(ctx, variantKey = 'main') {
  const v = LANDING_VARIANTS[variantKey];

  const hero = `<section class="hero section--navy on-navy" data-hero aria-labelledby="hero-title"><div class="container hero-grid">
  <div class="hero-copy">
    <p class="eyebrow">For ${BRAND.serviceAreaShort} homeowners</p>
    <h1 id="hero-title">${esc(v.h1)}</h1>
    <p class="lead">Twice a year, a Mr. Restore restoration pro inspects your home and shows you what needs attention. If disaster hits, every dollar you've paid in is waiting for you.</p>
    <div class="btn-row">${Button(ctx, { label: 'Start building credit', href: '#join', track: 'cta_hero' })}${Button(ctx, { label: 'Watch the video', href: '#video', variant: 'secondary', icon: ICON.play, track: 'watch_video_hero' })}</div>
    <p class="micro">${money(A.monthly)}/month · ${esc(A.commitment)} · Your credit starts with your first payment</p>
    <p class="trust">Serving DFW since ${BRAND.founded} · BBB A+ rated · IICRC certified</p>
  </div>
  <div class="hero-media">${HeroIllustration(money, A.creditPerYear)}</div>
  </div></section>`;

  const vid = VIDEOS.damage;
  const video = `<section class="section section--warm" id="video" aria-labelledby="video-title"><div class="container container--narrow center">
  ${SectionHeader({ eyebrow: "What we're protecting you from", title: 'One burst pipe can change everything in a single afternoon.', id: 'video-title', center: true })}
  ${VideoLite(ctx, { id: vid.id, src: ctx.env.videos.damage || vid.src, poster: vid.poster, title: 'Real DFW water damage', alt: 'Video preview: real DFW water damage' })}
  <p class="caption">This is real DFW water damage. With Advantage, every dollar you've paid in is waiting as restoration credit if it ever happens to you.</p>
  </div></section>`;

  const how = `<section class="section" id="how" aria-labelledby="how-title"><div class="container">
  ${SectionHeader({ eyebrow: 'How it works', title: 'Simple membership. Real protection.', id: 'how-title' })}
  <ol class="steps">${STEPS.map(([t, d], i) => `<li class="step${i === 3 ? ' step--navy' : ''}"><span class="step-num" aria-hidden="true">${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
  <p class="section-link">${TextLink(ctx, { label: 'Compare the two plans', href: '#plans' })}</p>
  </div></section>`;

  const quote = CLINT_QUOTE ? `<blockquote class="clint-quote"><p>${esc(CLINT_QUOTE)}</p></blockquote>` : '';
  const clint = `<section class="section" id="clint" aria-labelledby="clint-title"><div class="container clint">
  <div class="clint-photo"><picture><source srcset="${link(ctx, '/img/clint-headshot-2026.webp')}" type="image/webp"><img src="${link(ctx, '/img/clint-headshot-2026.png')}" width="800" height="800" alt="Clint Junell, co-founder of Mr. Restore" loading="lazy" decoding="async"></picture></div>
  <div class="clint-copy">
    <p class="eyebrow">Meet the founder</p>
    <h2 id="clint-title">A real person picks up when it matters.</h2>
    ${quote}
    <p class="clint-name"><strong>Clint Junell</strong><span>Co-founder, ${BRAND.company} · Serving DFW since ${BRAND.founded}</span></p>
    <ul class="chips"><li>Since ${BRAND.founded}</li><li>BBB A+ rated</li><li>IICRC certified</li></ul>
    <div class="btn-row">${Button(ctx, { label: `Call our team: ${BRAND.phoneDisplay}`, href: BRAND.phoneHref, variant: 'secondary', track: 'click_call' })}</div>
  </div></div></section>`;

  const questions = `<section class="section section--warm" id="questions" aria-labelledby="questions-title"><div class="container">
  ${SectionHeader({ title: 'The questions we hear most', id: 'questions-title', center: true })}
  <div class="cards cards--3">
    ${Card({ title: 'Is this insurance?', body: 'No. Keep your homeowners insurance. Advantage is a membership that builds restoration credit with Mr. Restore and gets your home checked by restoration pros.' })}
    ${Card({ title: 'What if I never need you?', body: "Then you've had a restoration pro check your home on a schedule, and your credit keeps building as long as you're a member." })}
    ${Card({ title: "What's the catch?", body: 'Credit lasts as long as your membership. If you cancel, it ends. If you move within our area, it comes with you.' })}
  </div>
  <p class="section-link center">${TextLink(ctx, { label: 'Read all questions', href: '#faq' })}</p>
  <div id="faq" class="faq" aria-labelledby="faq-title"><h3 id="faq-title" class="faq-title">All questions</h3>${Accordion(FAQ)}</div>
  </div></section>`;

  const parts = [hero, video, how, plansSection(ctx), clint, questions, joinSection(ctx)];
  const page = {
    path: v.path,
    canonicalPath: '/',
    title: v.title || 'Mr. Restore Advantage Program | Restoration inspections for DFW homes',
    description: v.description || 'A Mr. Restore restoration pro inspects your DFW home on a schedule, and every dollar you pay becomes restoration credit with Mr. Restore.',
    ogImage: '/og/og-home.png',
    schemas: [faqSchema()],
    home: true,
    source: v.source,
  };
  return { page, html: layout(ctx, page, parts.join('\n')) };
}
