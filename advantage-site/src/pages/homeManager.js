// "/home-manager". Copy is exactly as supplied. Numbers come from the offer config.
import { esc, money, link } from '../lib/html.js';
import { TIERS, VIDEOS } from '../config/offer.js';
import { Button, SectionHeader, VideoClickToPlay } from '../components/index.js';
import { layout } from '../lib/layout.js';

const A = TIERS.advantage;
const H = TIERS.homeManager;

const CALENDAR = [
  ['Q1', 'February–March', 'Late-freeze damage check and pre-storm-season readiness'],
  ['Q2', 'May–June', 'After peak hail season: roof line, windows, attic, water intrusion; summer AC drain lines'],
  ['Q3', 'August–September', 'Heat and drought stress: slab and foundation moisture signs, water heater, HVAC'],
  ['Q4', 'October–November', "Freeze prep before DFW's average first freeze (about Nov 22): pipes, outdoor faucets, attic, heating"],
];
const WHO = [
  "Busy professionals who don't want to chase contractors",
  'People who travel often or own a second home',
  'Owners of larger or older homes',
  "Looking after a parent's home",
  'Past Mr. Restore customers who want the highest level of attention',
];

export function homeManagerPage(ctx) {
  const live = ctx.live;
  const talk = (label, variant) => Button(ctx, { label, href: '/talk?plan=home_manager', open: 'talk', variant, extra: { 'data-plan': 'home_manager' } });

  const hero = `<section class="hero section--navy on-navy" aria-labelledby="hm-title"><div class="container"><div>
  <p class="eyebrow">Advantage Home Manager</p>
  <h1 id="hm-title">One call handles your house.</h1>
  <p class="lead">Quarterly inspections, top priority when it counts, a direct line to our co-founder, and every dollar you pay saved as restoration credit.</p>
  <div class="btn-row">${talk('Talk to us', 'primary')}${Button(ctx, { label: "See what's included", href: '#included', variant: 'secondary' })}</div>
  </div></div></section>`;

  const blocks = [
    ['Quarterly inspections', `Four restoration inspections a year, each with a photo report and follow-up.`],
    ['One-call home maintenance', 'Call us and we arrange the plumber, HVAC tech, electrician or roofer with a pro we trust. Restoration credit doesn\'t pay for maintenance or trade work.'],
    ['Direct line to Clint Junell', "Mr. Restore's co-founder."],
    ['First in line', 'Ahead of non-members and Advantage members when you call with damage.'],
    ['Restoration credit', live ? `${money(H.creditPerYear)} a year in restoration credit. Every dollar you pay becomes credit you can use on restoration work Mr. Restore performs.` : 'Every dollar you pay is saved as restoration credit you can use on restoration work Mr. Restore performs.'],
  ];
  const included = `<section class="section" id="included" aria-labelledby="inc-title"><div class="container">
  ${SectionHeader({ title: "What's included", id: 'inc-title' })}
  <div class="cards cards--3">${blocks.map(([t, b]) => `<div class="card"><h3>${esc(t)}</h3><p>${esc(b)}</p></div>`).join('')}</div>
  </div></section>`;

  const calendar = `<section class="section section--fog" aria-labelledby="cal-title"><div class="container">
  ${SectionHeader({ title: 'Your four inspections', id: 'cal-title', intro: 'One visit each quarter, timed to what DFW weather does to a house.' })}
  <div class="table-wrap" tabindex="0" role="region" aria-label="Quarterly inspection calendar"><table><caption class="visually-hidden">Quarterly inspection calendar</caption>
  <thead><tr><th scope="col">Quarter</th><th scope="col">When</th><th scope="col">Focus</th></tr></thead>
  <tbody>${CALENDAR.map(([q, w, f]) => `<tr><th scope="row">${q}</th><td>${esc(w)}</td><td>${esc(f)}</td></tr>`).join('')}</tbody></table></div>
  </div></section>`;

  const compare = live ? `<section class="section" aria-labelledby="cmp-title"><div class="container">
  ${SectionHeader({ title: 'Advantage and Home Manager side by side', id: 'cmp-title' })}
  <div class="table-wrap" tabindex="0" role="region" aria-label="Membership comparison"><table><caption class="visually-hidden">Comparison of the two memberships</caption>
  <thead><tr><th scope="col"><span class="visually-hidden">Feature</span></th><th scope="col">Advantage</th><th scope="col">Home Manager</th></tr></thead>
  <tbody>
  <tr><th scope="row">Price</th><td>${money(A.monthly)}/mo</td><td>${money(H.yearly)}/yr or ${money(H.monthly)}/mo (${H.termMonths}-month)</td></tr>
  <tr><th scope="row">Credit per year</th><td>${money(A.creditPerYear)}</td><td>${money(H.creditPerYear)}</td></tr>
  <tr><th scope="row">Inspections</th><td>${A.inspectionsPerYear}</td><td>${H.inspectionsPerYear}</td></tr>
  <tr><th scope="row">Priority</th><td>Ahead of non-members</td><td>First in line</td></tr>
  <tr><th scope="row">Maintenance management</th><td>No</td><td>Yes</td></tr>
  <tr><th scope="row">Direct line to Clint</th><td>No</td><td>Yes</td></tr>
  <tr><th scope="row">Commitment</th><td>Cancel anytime</td><td>${H.termMonths} months</td></tr>
  </tbody></table></div></div></section>` : '';

  const who = `<section class="section${live ? ' section--fog' : ''}" aria-labelledby="who-title"><div class="container">
  ${SectionHeader({ title: "Who it's for", id: 'who-title' })}
  <ul class="points">${WHO.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div></section>`;

  const terms = live ? `<section class="section" aria-labelledby="terms-title"><div class="container prose">
  ${SectionHeader({ title: 'The terms in plain language', id: 'terms-title' })}
  <p>${money(H.yearly)} a year or ${money(H.monthly)} a month, both a ${H.termMonths}-month membership, with no discount for paying up front. Every dollar becomes restoration credit. If the membership ends, unused credit ends with it, with no cash value. Credit moves with you within our service area after we inspect the new home.</p>
  <p><a href="${link(ctx, '/terms')}">Read the full membership terms</a></p></div></section>` : '';

  const video = `<section class="section${live ? ' section--fog' : ''}" aria-labelledby="vid-title"><div class="container">
  ${SectionHeader({ title: 'Hear it from Clint', id: 'vid-title' })}
  <div style="max-width:44rem">${VideoClickToPlay(ctx, { id: VIDEOS.homeManager.id, src: ctx.env.videos.homeManager || VIDEOS.homeManager.src, poster: VIDEOS.homeManager.poster, title: 'Clint Junell on Home Manager', alt: 'Video placeholder: Clint Junell talks about Advantage Home Manager' })}</div>
  </div></section>`;

  const final = `<section class="section section--navy on-navy center"><div class="container">
  <h2 id="hmf-title">One call handles your house.</h2>
  <div class="btn-row" style="justify-content:center">${talk('Talk to us', 'primary')}${live ? Button(ctx, { label: 'Or join now', href: '/join?plan=home_manager', variant: 'secondary' }) : Button(ctx, { label: 'Get notified', open: 'waitlist', variant: 'secondary' })}</div>
  </div></section>`;

  const page = {
    path: '/home-manager',
    title: 'Advantage Home Manager | One call handles your house',
    description: 'Quarterly restoration inspections, top priority, a direct line to our co-founder, and one-call home maintenance for DFW homeowners.',
    ogImage: '/og/og-home-manager.png',
    sticky: true,
    source: 'website',
  };
  return { page, html: layout(ctx, page, [hero, included, calendar, compare, who, terms, video, final].join('\n')) };
}
