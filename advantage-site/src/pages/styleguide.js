// "/styleguide" (noindex): every component on one page. Uses sample text, never real prices.
import { esc } from '../lib/html.js';
import { Button, Card, SectionHeader, PlanCard, Accordion, Field, Checkbox, VideoClickToPlay, StickyMobileBar } from '../components/index.js';
import { layout } from '../lib/layout.js';

const SW = [['Deep Sea Navy', '#0D2442', 'Primary'], ['Signal Red', '#C8102E', 'Call-to-action buttons only'], ['Signal Blue', '#1C6BBA', 'Links'], ['Ink', '#272727', 'Body text'], ['Slate', '#55606E', 'Secondary text'], ['Steel', '#8A94A0', 'Borders only'], ['Mist', '#D5DAE0', 'Dividers'], ['Fog', '#F2F4F6', 'Light backgrounds']];

export function styleguidePage(ctx) {
  const page = { path: '/styleguide', title: 'Style guide | Mr. Restore Advantage Program', description: 'Internal style guide.', noindex: true };
  const sample = PlanCard(ctx, { id: 'sample', name: 'Sample plan', label: 'Label above card', featured: true, priceHtml: 'Price <small>/month</small>', priceSub: 'Billing note', items: ['First benefit', 'Second benefit'], cta: Button(ctx, { label: 'Primary action' }) });
  const html = `<div class="container styleguide section">
  <h1>Style guide</h1><p class="small">Internal reference. Not linked from the site.</p>
  <section><h2>Color tokens</h2><div class="swatches">${SW.map(([n, h, u]) => `<div class="swatch"><i style="background:${h}"></i><span><strong>${n}</strong><br>${h}<br>${u}</span></div>`).join('')}</div>
  <p class="small">Rough ratio: 60% neutral, 30% navy, 10% red. Red is for buttons only and never for text on navy.</p></section>
  <section><h2>Type scale</h2><h1>Heading 1 sentence case</h1><h2>Heading 2 sentence case</h2><h3>Heading 3 sentence case</h3><h4>Heading 4</h4><p>Body text in Ink. <a href="#">A link in Signal Blue</a>.</p><p class="small">Small secondary text in Slate.</p></section>
  <section><h2>Buttons</h2><div class="btn-row">${Button(ctx, { label: 'Primary' })}${Button(ctx, { label: 'Secondary', variant: 'secondary' })}</div><div class="section--navy on-navy" style="padding:1rem;margin-top:1rem;border-radius:12px"><div class="btn-row" style="margin:0">${Button(ctx, { label: 'Secondary on navy', variant: 'secondary' })}</div></div></section>
  <section><h2>Section header</h2>${SectionHeader({ eyebrow: 'Eyebrow', title: 'Section header title', intro: 'Short intro sentence.' })}</section>
  <section><h2>Card</h2><div class="cards cards--3">${Card({ title: 'Card title', body: 'Card body text.' })}${Card({ title: 'Featured', body: 'Featured card.', featured: true })}</div></section>
  <section><h2>Plan card</h2><div style="max-width:26rem">${sample}</div></section>
  <section><h2>Accordion</h2>${Accordion([{ q: 'Sample question one?', a: 'Sample answer.' }, { q: 'Sample question two?', a: 'Another sample answer.' }], 'sg')}</section>
  <section><h2>Form fields</h2><form class="form" style="max-width:26rem" onsubmit="return false" novalidate>${Field({ id: 'sg-a', name: 'a', label: 'Text field' })}${Field({ id: 'sg-b', name: 'b', label: 'Select', required: false, options: [['1', 'One'], ['2', 'Two']] })}<div class="field has-error"><label for="sg-c">Field with an error</label><input id="sg-c" type="text" aria-describedby="sg-c-err" value="Oops"><p class="field-error" id="sg-c-err">This is what an inline error looks like.</p></div>${Checkbox({ id: 'sg-d', name: 'd', label: 'Checkbox with visible label' })}</form></section>
  <section><h2>Video, click to play</h2><div style="max-width:30rem">${VideoClickToPlay(ctx, { id: 'sample', src: '', poster: '/img/poster-inspection.svg', title: 'Sample', alt: 'Video placeholder' })}</div></section>
  <section><h2>Sticky mobile bar</h2><p class="small">Appears at the bottom of small screens after the hero scrolls away. Preview:</p><div style="position:relative;height:4.5rem;border:1px dashed var(--steel)"><div class="sticky-bar" style="display:flex;position:absolute">${'<a class="btn btn--secondary" href="#">Call</a><a class="btn btn--primary" href="#">Get notified</a>'}</div></div></section>
  </div>`;
  void StickyMobileBar; void esc;
  return { page, html: layout(ctx, page, html) };
}
