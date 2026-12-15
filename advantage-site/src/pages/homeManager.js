// "/home-manager". Numbers come from the offer config. Paid yearly only.
import { esc, money, link } from '../lib/html.js';
import { TIERS, VIDEOS } from '../config/offer.js';
import { Button, TextLink, SectionHeader, VideoLite, ICON } from '../components/index.js';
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
// What a visit covers (moved here from the home page).
const CHECKS = [
  'Plumbing fixtures and supply lines', 'Water heater', 'HVAC drain lines and pans', 'Appliances (washer, ice maker, dishwasher)', 'Attic access',
  'Roof line, gutters and drainage from the ground', 'Windows, doors and exterior openings', 'Thermal imaging where it helps', 'Moisture readings',
];

export function homeManagerPage(ctx) {
  const joinHref = '/join?plan=home_manager#join';
  const talk = '/talk?plan=home_manager';

  const hero = `<section class="hero hero--page section--navy on-navy" aria-labelledby="hm-title"><div class="container"><div class="hero-copy">
  <p class="eyebrow">Advantage Home Manager</p>
  <h1 id="hm-title">One call handles your house.</h1>
  <p class="lead">Quarterly inspections, top priority when it counts, a direct line to our co-founder, and every dollar you pay saved as restoration credit.</p>
  <div class="btn-row">${Button(ctx, { label: 'Join Home Manager', href: joinHref, track: 'cta_hm_hero' })}${Button(ctx, { label: 'Talk to us first', href: talk, variant: 'secondary' })}</div>
  <p class="micro">${money(H.yearly)}/year · Paid once a year · ${H.termMonths}-month membership</p>
  </div></div></section>`;

  const blocks = [
    ['Quarterly inspections', 'Four restoration inspections a year, each with a photo report and follow-up.'],
    ['One call for any home repair', "Call us and we arrange the plumber, HVAC tech, electrician or roofer with a pro we trust. Restoration credit doesn't pay for maintenance or trade work."],
    ['Direct line to Clint Junell', "Mr. Restore's co-founder."],
    ['First in line', 'Ahead of non-members and Advantage members when you call with damage.'],
    ['Restoration credit', `${money(H.creditPerYear)} a year in restoration credit. Every dollar you pay becomes credit you can use on restoration work Mr. Restore performs.`],
  ];
  const included = `<section class="section" id="included" aria-labelledby="inc-title"><div class="container">
  ${SectionHeader({ eyebrow: 'Included', title: "What's included", id: 'inc-title' })}
  <div class="cards cards--3">${blocks.map(([t, b]) => `<div class="card"><h3>${esc(t)}</h3><p>${esc(b)}</p></div>`).join('')}</div>
  </div></section>`;

  const calendar = `<section class="section section--warm" aria-labelledby="cal-title"><div class="container">
  ${SectionHeader({ eyebrow: 'Your year', title: 'Your four inspections', id: 'cal-title', intro: 'One visit each quarter, timed to what DFW weather does to a house.' })}
  <div class="table-wrap" tabindex="0" role="region" aria-label="Quarterly inspection calendar"><table><caption class="visually-hidden">Quarterly inspection calendar</caption>
  <thead><tr><th scope="col">Quarter</th><th scope="col">When</th><th scope="col">Focus</th></tr></thead>
  <tbody>${CALENDAR.map(([q, w, f]) => `<tr><th scope="row">${q}</th><td>${esc(w)}</td><td>${esc(f)}</td></tr>`).join('')}</tbody></table></div>
  </div></section>`;

  const inspect = `<section class="section" aria-labelledby="chk-title"><div class="container">
  ${SectionHeader({ eyebrow: 'On every visit', title: 'What we check', id: 'chk-title' })}
  <ul class="checklist checklist--cols">${CHECKS.map((c) => `<li>${ICON.check}<span>${esc(c)}</span></li>`).join('')}</ul>
  <p class="small">This is not a real estate home inspection.</p>
  </div></section>`;

  const compare = `<section class="section section--warm" aria-labelledby="cmp-title"><div class="container">
  ${SectionHeader({ eyebrow: 'Compare', title: 'Advantage and Home Manager side by side', id: 'cmp-title' })}
  <div class="table-wrap" tabindex="0" role="region" aria-label="Membership comparison"><table><caption class="visually-hidden">Comparison of the two memberships</caption>
  <thead><tr><th scope="col"><span class="visually-hidden">Feature</span></th><th scope="col">Advantage</th><th scope="col">Home Manager</th></tr></thead>
  <tbody>
  <tr><th scope="row">Price</th><td>${money(A.monthly)}/month</td><td>${money(H.yearly)}/year</td></tr>
  <tr><th scope="row">Billing</th><td>${esc(A.commitment)}</td><td>${esc(H.commitment)}</td></tr>
  <tr><th scope="row">Credit per year</th><td>${money(A.creditPerYear)}</td><td>${money(H.creditPerYear)}</td></tr>
  <tr><th scope="row">Inspections</th><td>${A.inspectionsPerYear} a year</td><td>${H.inspectionsPerYear} a year</td></tr>
  <tr><th scope="row">Priority</th><td>Ahead of non-members</td><td>First in line</td></tr>
  <tr><th scope="row">One call for any home repair</th><td>No</td><td>Yes</td></tr>
  <tr><th scope="row">Direct line to Clint</th><td>No</td><td>Yes</td></tr>
  <tr><th scope="row">Cancel</th><td>Anytime</td><td>At the end of the ${H.termMonths}-month term</td></tr>
  </tbody></table></div></div></section>`;

  const who = `<section class="section" aria-labelledby="who-title"><div class="container">
  ${SectionHeader({ eyebrow: 'Fit', title: "Who it's for", id: 'who-title' })}
  <ul class="checklist checklist--cols">${WHO.map((w) => `<li>${ICON.check}<span>${esc(w)}</span></li>`).join('')}</ul></div></section>`;

  const terms = `<section class="section section--warm" aria-labelledby="terms-title"><div class="container prose">
  ${SectionHeader({ eyebrow: 'Terms', title: 'The terms in plain language', id: 'terms-title' })}
  <p>${money(H.yearly)} a year, paid once a year, for a ${H.termMonths}-month membership. Every dollar becomes restoration credit. If the membership ends, unused credit ends with it, with no cash value. Credit moves with you within our service area after we inspect the new home.</p>
  <p>${TextLink(ctx, { label: 'Read the full membership terms', href: '/terms' })}</p></div></section>`;

  const hv = VIDEOS.homeManager; const hvSrc = ctx.env.videos.homeManager || hv.src;
  const video = hvSrc ? `<section class="section" aria-labelledby="vid-title"><div class="container container--narrow">
  ${SectionHeader({ eyebrow: 'From the founder', title: 'Hear it from Clint', id: 'vid-title' })}
  ${VideoLite(ctx, { id: hv.id, src: hvSrc, poster: hv.poster, title: 'Clint Junell on Home Manager', alt: 'Video preview: Clint Junell talks about Advantage Home Manager' })}
  </div></section>` : '';

  const final = `<section class="section section--navy on-navy center" aria-label="Join Home Manager"><div class="container">
  <h2>One call handles your house.</h2>
  <div class="btn-row btn-row--center">${Button(ctx, { label: 'Join Home Manager', href: joinHref, track: 'cta_hm_final' })}${Button(ctx, { label: 'Talk to us first', href: talk, variant: 'secondary' })}</div>
  </div></section>`;

  const page = {
    path: '/home-manager',
    title: 'Advantage Home Manager | One call handles your house',
    description: 'Quarterly restoration inspections, top priority, a direct line to our co-founder, and one call for any home repair for DFW homeowners.',
    ogImage: '/og/og-home-manager.png',
    source: 'website',
  };
  void link;
  return { page, html: layout(ctx, page, [hero, included, calendar, inspect, compare, who, terms, video, final].join('\n')) };
}
