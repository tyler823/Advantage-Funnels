// Smaller routes: /talk, /refer, thank-you pages, /terms, /privacy, 404.
import { esc, link } from '../lib/html.js';
import { BRAND } from '../config/offer.js';
import { Button, TalkForm, ReferForm, WaitlistForm } from '../components/index.js';
import { layout } from '../lib/layout.js';

const wrap = (inner) => `<section class="section"><div class="container">${inner}</div></section>`;
const thanks = (title, lead, steps, extra = '') =>
  `<section class="section"><div class="thanks"><h1>${esc(title)}</h1><p>${lead}</p>${steps ? `<ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol>` : ''}${extra}</div></section>`;

export function talkPage(ctx) {
  const page = { path: '/talk', title: 'Talk to us | Mr. Restore Advantage Program', description: 'Have a question about the Advantage Program? Leave a few details and a Mr. Restore team member will call you.', source: 'website' };
  const html = wrap(`<div class="form-card"><h1 style="font-size:var(--fs-3)">Talk to us</h1><p>Tell us a little and we'll call you from ${BRAND.phoneDisplay}. Prefer to call? <a href="${BRAND.phoneHref}" data-track="click_call">${BRAND.phoneDisplay}</a></p>${TalkForm(ctx, 'ptalk', { source: 'website' })}</div>`);
  return { page, html: layout(ctx, page, html) };
}

export function referPage(ctx) {
  const page = { path: '/refer', title: 'Refer a neighbor | Mr. Restore Advantage Program', description: 'Know a DFW neighbor who would like a restoration pro to check their home? Tell us who, and we will reach out once they have agreed to be contacted.', source: 'referral' };
  const html = wrap(`<div class="form-card"><h1 style="font-size:var(--fs-3)">Refer a neighbor</h1><p>Know someone who would want to hear about the Advantage Program? Tell us who. We only reach out to people who have agreed to be contacted.</p>${ReferForm(ctx, 'prefer')}</div>`);
  return { page, html: layout(ctx, page, html) };
}

export function thankYouTalk(ctx) {
  const page = { path: '/thank-you-talk', title: 'Thank you | Mr. Restore Advantage Program', description: 'Thanks for reaching out to Mr. Restore.', noindex: true };
  return { page, html: layout(ctx, page, thanks('Thanks. We got your details.', `We'll call you shortly from ${BRAND.phoneDisplay}.`, ['Keep your phone nearby.', `Prefer to talk now? Call <a href="${BRAND.phoneHref}" data-track="click_call">${BRAND.phoneDisplay}</a>.`], Button(ctx, { label: 'Back to the home page', href: '/', variant: 'secondary' }))) };
}
export function thankYouWaitlist(ctx) {
  const page = { path: '/thank-you-waitlist', title: 'You are on the list | Mr. Restore Advantage Program', description: 'Thanks for joining the Advantage Program list.', noindex: true };
  return { page, html: layout(ctx, page, thanks("You're on the list.", "We'll email you when Advantage opens. Past Mr. Restore customers get first access.", null, Button(ctx, { label: 'Back to the home page', href: '/', variant: 'secondary' }))) };
}
export function thankYouJoin(ctx) {
  const page = { path: '/thank-you-join', title: 'Welcome | Mr. Restore Advantage Program', description: 'Welcome to the Mr. Restore Advantage Program.', noindex: true };
  return { page, html: layout(ctx, page, thanks('Welcome to Advantage.', 'Your membership is set up. Here is what happens next.', ['Look for a confirmation email with your membership details.', 'We will contact you to schedule your first restoration inspection.', `Questions? Call <a href="${BRAND.phoneHref}" data-track="click_call">${BRAND.phoneDisplay}</a> or email <a href="mailto:${BRAND.email}">${BRAND.email}</a>.`])) };
}

export function termsPage(ctx) {
  const page = { path: '/terms', title: 'Membership terms | Mr. Restore Advantage Program', description: 'Membership terms for the Mr. Restore Advantage Program.', noindex: true };
  return { page, html: layout(ctx, page, wrap(`<div class="prose"><h1>Membership terms</h1><p>Membership terms are being finalized.</p><p>Questions in the meantime? Call <a href="${BRAND.phoneHref}">${BRAND.phoneDisplay}</a> or email <a href="mailto:${BRAND.email}">${BRAND.email}</a>.</p></div>`)) };
}
export function privacyPage(ctx) {
  const page = { path: '/privacy', title: 'Privacy | Mr. Restore Advantage Program', description: 'Privacy information for the Mr. Restore Advantage Program.', noindex: true };
  return { page, html: layout(ctx, page, wrap(`<div class="prose"><h1>Privacy</h1><p>Our privacy information is being finalized.</p><p>Questions in the meantime? Email <a href="mailto:${BRAND.email}">${BRAND.email}</a>.</p></div>`)) };
}
export function notFoundPage(ctx) {
  const page = { path: '/404', title: 'Page not found | Mr. Restore Advantage Program', description: 'This page could not be found.', noindex: true };
  const html = `<section class="section"><div class="thanks"><h1>We can't find that page.</h1><p>It may have moved. Here are two ways back.</p><div class="btn-row" style="justify-content:center">${Button(ctx, { label: 'Go to the home page', href: '/' })}${Button(ctx, { label: `Call ${BRAND.phoneDisplay}`, href: BRAND.phoneHref, variant: 'secondary', track: 'click_call' })}</div></div></section>`;
  return { page, html: layout(ctx, page, html) };
}
