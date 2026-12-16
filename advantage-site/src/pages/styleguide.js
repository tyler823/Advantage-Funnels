// "/styleguide" (noindex): every component on one page. Uses sample text, never real prices.
import { Button, TextLink, Card, SectionHeader, Accordion, Field, Checkbox, ICON } from '../components/index.js';
import { layout } from '../lib/layout.js';

const SW = [['Deep Sea Navy', '#0D2442', 'Headers, navy sections'], ['Signal Red', '#C8102E', 'Primary buttons only'], ['Signal Blue', '#1C6BBA', 'Eyebrows, links, numbers'], ['Ink', '#272727', 'Body text'], ['Slate', '#55606E', 'Secondary text'], ['Steel', '#8A94A0', 'Borders only'], ['Mist', '#D5DAE0', 'Dividers, text on navy'], ['Fog', '#F2F4F6', 'Light cards'], ['Warm off-white', '#FAF7F2', 'Alternating sections'], ['Footer navy', '#081A33', 'Footer']];

export function styleguidePage(ctx) {
  const page = { path: '/styleguide', title: 'Style guide | Mr. Restore Advantage Program', description: 'Internal style guide.', noindex: true };
  const html = `<div class="container styleguide section section--page">
  <h1>Style guide</h1><p class="small">Internal reference. Not linked from the site.</p>
  <section><h2>Color tokens</h2><div class="swatches">${SW.map(([n, h, u]) => `<div class="swatch"><i style="background:${h}"></i><span><strong>${n}</strong><br>${h}<br>${u}</span></div>`).join('')}</div>
  <p class="small">Red is for primary buttons only: never for step numbers, eyebrows, badges or icons.</p></section>
  <section><h2>Type scale</h2><h1>Heading 1 sentence case</h1><h2>Heading 2 sentence case</h2><h3>Heading 3 sentence case</h3><p class="eyebrow">Eyebrow label</p><p>Body text in Slate. <a href="#">A link in Signal Blue</a>.</p><p class="small">Small secondary text.</p></section>
  <section><h2>Buttons</h2><div class="btn-row">${Button(ctx, { label: 'Primary' })}${Button(ctx, { label: 'Secondary', variant: 'secondary' })}${TextLink(ctx, { label: 'Tertiary link', href: '#' })}</div><div class="section--navy on-navy" style="padding:1rem;margin-top:1rem;border-radius:24px"><div class="btn-row" style="margin:0">${Button(ctx, { label: 'Secondary on navy', variant: 'secondary' })}</div></div></section>
  <section><h2>Section header</h2>${SectionHeader({ eyebrow: 'Eyebrow', title: 'Section header title', intro: 'Short intro sentence.' })}</section>
  <section><h2>Card</h2><div class="cards cards--3">${Card({ title: 'Card title', body: 'Card body text.' })}${Card({ title: 'Featured', body: 'Featured card.', featured: true })}</div></section>
  <section><h2>Check list</h2><ul class="checklist"><li>${ICON.check}<span>First benefit</span></li><li>${ICON.check}<span>Second benefit</span></li></ul></section>
  <section><h2>Accordion</h2>${Accordion([{ q: 'Sample question one?', a: 'Sample answer.' }, { q: 'Sample question two?', a: 'Another sample answer.' }], 'sg')}</section>
  <section><h2>Form fields</h2><form class="form" style="max-width:26rem" onsubmit="return false" novalidate>${Field({ id: 'sg-a', name: 'a', label: 'Text field' })}${Field({ id: 'sg-b', name: 'b', label: 'Select', required: false, options: [['1', 'One'], ['2', 'Two']] })}<div class="field has-error"><label for="sg-c">Field with an error</label><input id="sg-c" type="text" aria-describedby="sg-c-err" value="Oops"><p class="field-error" id="sg-c-err">This is what an inline error looks like.</p></div>${Checkbox({ id: 'sg-d', name: 'd', label: 'Checkbox with visible label' })}</form></section>
  </div>`;
  return { page, html: layout(ctx, page, html) };
}
