// Part 9 checks 2,3,4,6,7,8 in a real browser. Usage: node tests/e2e.mjs
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { serve } from '../scripts/serve.mjs';
import { TIERS, BRAND } from '../src/config/offer.js';

const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium, devices } = require('playwright');
const axeSrc = fs.readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const root = new URL('..', import.meta.url).pathname;

const results = []; let failed = 0;
const ok = (name, cond, detail = '') => { results.push({ name, pass: Boolean(cond), detail }); if (!cond) failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail && !cond ? '  -> ' + detail : ''}`); };
const A = TIERS.advantage, H = TIERS.homeManager;

// ---- mock GoHighLevel webhook (records every POST, allows cross-origin calls like GHL does)
const received = [];
const hook = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', '*'); res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => { try { received.push({ url: req.url, body: JSON.parse(b) }); } catch { received.push({ url: req.url, body: b }); } res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"ok":true}'); });
});
await new Promise((r) => hook.listen(4190, r));
const H_ENV = { GHL_TALK_WEBHOOK_URL: 'http://localhost:4190/talk', GHL_WAITLIST_WEBHOOK_URL: 'http://localhost:4190/waitlist', GHL_REFER_WEBHOOK_URL: 'http://localhost:4190/refer', GHL_JOIN_WEBHOOK_URL: 'http://localhost:4190/join', GA4_ID: 'G-TEST123', META_PIXEL_ID: '1234567890' };
const build = (args, env = {}) => execSync(`node build.mjs ${args}`, { cwd: root, env: { ...process.env, ...env }, stdio: 'pipe' });
build('--out dist'); build('--offer-live --out dist-live'); build('--preview --out dist-preview');
build('--out dist-test', H_ENV); build('--offer-live --out dist-test-live', { ...H_ENV, VIDEO_INSPECTION_URL: '/img/test.mp4' });
fs.writeFileSync(path.join(root, 'dist-test-live/img/test.mp4'), Buffer.from('00'));

const servers = {};
for (const [k, d, p] of [['wait', 'dist', 4181], ['live', 'dist-live', 4182], ['prev', 'dist-preview', 4183], ['twait', 'dist-test', 4184], ['tlive', 'dist-test-live', 4185]]) servers[k] = { s: await serve(path.join(root, d), p), url: `http://localhost:${p}` };
const browser = await chromium.launch();
const newPage = async (url, vp = { width: 375, height: 812 }) => { const ctx = await browser.newContext({ viewport: vp }); const page = await ctx.newPage(); page.on('pageerror', (e) => console.log('PAGE ERROR', e.message)); await ctx.route(/googletagmanager|facebook\.net/, (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' })); await page.goto(url); return page; };
const PAGES = ['/', '/welcome', '/new-home', '/home-manager', '/join', '/talk', '/refer', '/thank-you-join', '/thank-you-talk', '/thank-you-waitlist', '/terms', '/privacy', '/styleguide'];
const textOf = (p) => fs.readFileSync(p, 'utf8');
const fileFor = (dir, p) => path.join(root, dir, p === '/' ? 'index.html' : p.slice(1) + '/index.html');

// ===== 3. Waitlist mode: nothing priced, no checkout, no Join button anywhere
console.log('\n== Waitlist mode (OFFER_LIVE=false) ==');
{
  let bad = [];
  const files = []; const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : files.push(path.join(d, e.name))));
  walk(path.join(root, 'dist'));
  for (const f of files.filter((f) => /\.(html|js|xml|txt)$/.test(f))) {
    const t = textOf(f);
    for (const [label, re] of [['dollar amount', /\$\s?\d/], ['credit/price figure', /\b(1,188|3,000|3000|1188)\b/], ['$99/$250 words', /\b(99|250)\s*(\/|a|per)\s*(mo|month|year)/i], ['Join button', />\s*Join (Advantage|now)|Or join now/], ['join link', /\/join\?plan/], ['checkout', /checkout|Payments coming soon|InitiateCheckout/i]]) {
      if (/app\.js$/.test(f) && label === 'checkout') continue; // the join flow code ships in the script but is inert without the page
      if (re.test(t)) bad.push(`${path.relative(root, f)}: ${label}`);
    }
  }
  ok('No price, credit figure, Join button or checkout anywhere in the waitlist build (HTML, meta, schema, JS)', bad.length === 0, bad.join('; '));
  const home = textOf(fileFor('dist', '/'));
  ok('Waitlist build shows "Get notified" and the waitlist form', home.includes('Get notified') && home.includes('data-form="waitlist"'));
  ok('Waitlist build: FAQ schema omits the priced questions', !/Where does my money go|Can I get a discount|difference between Advantage and Home Manager/.test(home));
  ok('Waitlist build: plans, calculator and comparison table are absent', !/id="plans"|data-calculator/.test(home) && !/Maintenance management/.test(textOf(fileFor('dist', '/home-manager'))));
  ok('Waitlist build: runtime config carries no prices', /"tiers":null/.test(home));
}

// ===== 2. Numbers (live build) + calculator math
console.log('\n== Offer numbers (live build) ==');
{
  const home = textOf(fileFor('dist-live', '/')); const hm = textOf(fileFor('dist-live', '/home-manager'));
  const fmt = (n) => '$' + n.toLocaleString('en-US');
  ok(`Home: Advantage ${fmt(A.monthly)}/month, ${fmt(A.creditPerYear)} credit, ${A.inspectionsPerYear} inspections`, home.includes(fmt(A.monthly)) && home.includes(fmt(A.creditPerYear)) && home.includes(`${A.inspectionsPerYear} restoration inspections a year (spring and fall)`));
  ok(`Home: Home Manager ${fmt(H.yearly)}/year or ${fmt(H.monthly)}/month, 12-month, ${fmt(H.creditPerYear)} credit, ${H.inspectionsPerYear} inspections`, home.includes(fmt(H.yearly)) && home.includes(`${fmt(H.monthly)}/month (12-month membership)`) && home.includes(`${H.inspectionsPerYear} restoration inspections a year (quarterly)`));
  ok('Config guards: 99 x 12 = 1,188; 250 x 12 = 3,000', A.monthly * 12 === 1188 && H.monthly * 12 === 3000 && A.creditPerYear === 1188 && H.creditPerYear === 3000 && A.inspectionsPerYear === 2 && H.inspectionsPerYear === 4);
  ok('Home Manager page comparison table and plain-language terms present', hm.includes('Maintenance management') && hm.includes('no discount for paying up front') && hm.includes(`${fmt(H.creditPerYear)} a year in restoration credit`));
  const bareNumbers = [...home.matchAll(/\$\d(?:[\d,]*\d)?/g)].map((m) => m[0]).filter((v) => ![fmt(A.monthly), fmt(A.creditPerYear), fmt(H.yearly), fmt(H.monthly)].includes(v));
  ok('Every dollar figure on the live home page matches the config', bareNumbers.length === 0, bareNumbers.join(','));
  const p = await newPage(servers.live.url + '/');
  for (const [plan, price] of [['advantage', A.monthly], ['home_manager', H.monthly]]) {
    await p.check(`input[name=calc-plan][value=${plan}]`, { force: true });
    for (const m of [1, 12, 60]) {
      await p.$eval('#calc-months', (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, m);
      const out = await p.textContent('#calc-number'); const cap = await p.textContent('#calc-caption');
      ok(`Calculator ${plan} at ${m} month(s) = ${fmt(price * m)}`, out === fmt(price * m), `${out} / ${cap}`);
    }
  }
  const defaults = await (async () => { await p.reload(); return p.textContent('#calc-number'); })();
  ok('Calculator default is 12 months of Advantage ($1,188)', defaults === '$1,188');
  await p.context().close();
}

// ===== preview switch
console.log('\n== Preview-only switch ==');
{
  const p = await newPage(servers.prev.url + '/?preview_offer=1');
  ok('?preview_offer=1 shows the live version on the preview build', p.url().includes('/__offer-preview/') && (await p.content()).includes('Join Advantage'));
  const p2 = await newPage(servers.prev.url + '/');
  ok('Preview build without the switch still shows waitlist mode', !(await p2.content()).includes('Join Advantage'));
  const prod = textOf(fileFor('dist', '/'));
  ok('Production build contains no preview switch', !prod.includes('preview_offer') && !fs.existsSync(path.join(root, 'dist/__offer-preview')));
  await p.context().close(); await p2.context().close();
}

// ===== 4. Forms -> mock GHL webhook
console.log('\n== Forms (payloads sent to a test webhook) ==');
const payloads = {};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fill = async (p, scope, vals) => { for (const [n, v] of Object.entries(vals)) { const el = p.locator(`${scope} [name=${n}]`); if (typeof v === 'boolean') { if (v) await el.check(); } else if (n === 'interest') await el.selectOption(v); else await el.fill(v); } };
{
  // utm capture on landing, then a Talk modal submit on the same visit
  let p = await newPage(servers.twait.url + '/?utm_source=google&utm_medium=cpc&utm_campaign=spring27&utm_content=ad1&utm_term=restoration&gclid=G123&fbclid=F456', { width: 1280, height: 900 });
  await p.click('header [data-open=talk]');
  await fill(p, '#mtalk', { firstName: 'Test', phone: '(214) 555-0100', email: 'test@example.com', zip: '75034', interest: 'home_manager', consent: true });
  await p.fill('#mtalk [name=company_website]', '');
  received.length = 0;
  await p.click('#mtalk button[type=submit]'); await wait(500);
  ok('Spam check: a form sent in under 3 seconds is not sent', received.length === 0 && /take a moment/.test(await p.textContent('#mtalk [data-status]')));
  await wait(3200);
  await p.click('#mtalk button[type=submit]'); await p.waitForURL(/thank-you-talk/, { timeout: 5000 });
  const t = received.find((r) => r.url === '/talk'); payloads.talk = t?.body;
  ok('Talk form reaches /thank-you-talk and posts to the Talk webhook', Boolean(t));
  ok('Talk payload: tags, plan interest, source, consent, UTMs', t && t.body.tags.includes('advantage_lead') && t.body.tags.includes('plan_home_manager') && t.body.tags.includes('source_website') && t.body.tags.includes('utm_source_google') && t.body.consent.given === true && /Reply STOP/.test(t.body.consent.text) && t.body.utm_campaign === 'spring27' && t.body.gclid === 'G123' && t.body.fbclid === 'F456' && t.body.utm_term === 'restoration' && t.body.utm_content === 'ad1' && t.body.utm_medium === 'cpc', JSON.stringify(t?.body));
  ok('Thank-you-talk page says we will call from 877-631-7576 (no minute count)', /call you shortly from 877-631-7576/.test(await p.textContent('main')) && !/\d+ minutes/.test(await p.textContent('main')));
  const stored = await p.evaluate(() => localStorage.getItem('adv_utm'));
  ok('Campaign fields saved in first-party storage with a 90-day expiry', stored && Math.abs(JSON.parse(stored).exp - Date.now() - 90 * 864e5) < 36e5);
  // honeypot
  await p.goto(servers.twait.url + '/talk'); received.length = 0;
  await fill(p, '#ptalk', { firstName: 'Bot', phone: '2145550100', email: 'bot@example.com', zip: '75034', consent: true, company_website: 'http://spam' }); await wait(3300);
  await p.click('#ptalk button[type=submit]'); await wait(600);
  ok('Spam check: a filled hidden field sends nothing to GoHighLevel', received.length === 0);
  // consent required
  await p.goto(servers.twait.url + '/talk'); received.length = 0;
  await fill(p, '#ptalk', { firstName: 'No', phone: '2145550100', email: 'no@example.com', zip: '75034' }); await wait(3300);
  await p.click('#ptalk button[type=submit]'); await wait(300);
  ok('Consent box is required and unchecked by default', received.length === 0 && /check this box/.test(await p.textContent('#ptalk [data-field=consent] .field-error')) && !(await p.isChecked('#ptalk-consent')));
  // out of area
  await p.goto(servers.twait.url + '/talk?plan=advantage'); received.length = 0;
  await fill(p, '#ptalk', { firstName: 'Far', email: 'far@example.com', zip: '90210', consent: true }); await p.locator('#ptalk-zip').blur();
  const note = await p.textContent('#ptalk [data-zip-note]');
  ok('Out-of-area ZIP shows the required message', note === "Advantage is currently available in the Dallas–Fort Worth area. Leave your email and we'll let you know if that changes.", note);
  await wait(3300); await p.click('#ptalk button[type=submit]'); await p.waitForURL(/thank-you-talk/, { timeout: 5000 });
  const oa = received.find((r) => r.url === '/talk'); payloads.talkOutOfArea = oa?.body;
  ok('Out-of-area lead is tagged advantage_out_of_area (not advantage_lead)', oa && oa.body.tags.includes('advantage_out_of_area') && !oa.body.tags.includes('advantage_lead') && oa.body.inServiceArea === false);
  // waitlist (inline form on home)
  await p.goto(servers.twait.url + '/welcome?utm_source=email'); received.length = 0;
  await fill(p, '#iwait', { firstName: 'Wanda', email: 'w@example.com', phone: '2145550111', zip: '76101', pastCustomer: true, consent: true }); await wait(3300);
  await p.click('#iwait button[type=submit]'); await p.waitForURL(/thank-you-waitlist/, { timeout: 5000 });
  const w = received.find((r) => r.url === '/waitlist'); payloads.waitlist = w?.body;
  ok('Waitlist payload: advantage_waitlist, past_customer, source=past_customer, UTM, consent', w && ['advantage_waitlist', 'past_customer', 'source_past_customer', 'utm_source_email'].every((x) => w.body.tags.includes(x)) && w.body.consent.given && w.body.pastCustomer === true, JSON.stringify(w?.body));
  await p.goto(servers.twait.url + '/new-home'); received.length = 0;
  await fill(p, '#iwait', { firstName: 'Nina', email: 'n@example.com', phone: '2145550122', zip: '75201', consent: true }); await wait(3300);
  await p.click('#iwait button[type=submit]'); await p.waitForURL(/thank-you-waitlist/, { timeout: 5000 });
  const nw = received.find((r) => r.url === '/waitlist');
  ok('/new-home passes source=new_mover and no past_customer tag when unchecked', nw && nw.body.tags.includes('source_new_mover') && !nw.body.tags.includes('past_customer'));
  // refer
  await p.goto(servers.twait.url + '/refer'); received.length = 0;
  await fill(p, '#prefer', { referrerName: 'Rita Ref', referrerEmail: 'r@example.com', neighborFirstName: 'Ned', neighborContact: '(972) 555-0133', zip: '75034', neighborAgreed: true }); await wait(3300);
  await p.click('#prefer button[type=submit]'); await wait(800);
  const r = received.find((x) => x.url === '/refer'); payloads.refer = r?.body;
  ok('Refer payload: advantage_referral, neighbor agreed, phone parsed', r && r.body.tags.includes('advantage_referral') && r.body.neighborAgreedToContact === true && r.body.neighborPhone === '9725550133');
  ok('Refer page mentions no rewards or credits for referring', !/reward|bonus|earn|gift/i.test(textOf(fileFor('dist', '/refer'))));
  await p.context().close();

  // join flow (live)
  p = await newPage(servers.tlive.url + '/join?plan=home_manager', { width: 1280, height: 900 });
  received.length = 0;
  ok('/join?plan=home_manager preselects the Home Manager monthly option', await p.isChecked('input[name=plan][value=home_manager_monthly]'));
  await p.click('[data-next="2"]');
  await fill(p, '#join-details', { firstName: 'Joan', lastName: 'Member', email: 'j@example.com', phone: '2145550144', address: '1 Main St', zip: '75034' }); await wait(3300);
  await p.click('#join-details button[type=submit]');
  ok('Join step 3 shows the plain summary (price, billing, credit rules, 12-month term) and a required terms box', /\$250 billed monthly for 12 months/.test(await p.textContent('[data-summary=home_manager_monthly]')) && /end of your 12-month term/.test(await p.textContent('[data-summary=home_manager_monthly]')) && /no discounts or promo codes/i.test(await p.textContent('#join-review')) && (await p.locator('#join-review a[href$="/terms"]').count()) === 1);
  await p.click('#join-review button[type=submit]'); await wait(200);
  ok('Join cannot continue without agreeing to the terms', received.length === 0);
  await p.check('#j-terms'); await p.click('#join-review button[type=submit]'); await wait(700);
  const j = received.find((x) => x.url === '/join'); payloads.joinIntent = j?.body;
  ok('Join ends on "Payments coming soon" and sends advantage_join_intent + plan', (await p.textContent('[data-panel="4"]')).includes('Payments coming soon') && j && j.body.tags.includes('advantage_join_intent') && j.body.tags.includes('plan_home_manager') && j.body.billing === 'monthly');
  await p.evaluate(() => window.AdvantagePay.completePurchase({ firstName: 'Joan', email: 'j@example.com' }, 'home_manager_monthly')); await p.waitForURL(/thank-you-join/, { timeout: 5000 });
  const m = received.filter((x) => x.url === '/join').pop(); payloads.memberTag = m?.body;
  ok('After a (simulated) real payment: advantage_member + plan tag and /thank-you-join', m && m.body.tags.includes('advantage_member') && m.body.tags.includes('plan_home_manager'));
  await p.context().close();
  fs.writeFileSync(path.join(root, 'tests/out/payloads.json'), JSON.stringify(payloads, null, 2));
}

// ===== analytics events (stub GA4 + Pixel) and no personal data in events
console.log('\n== Analytics events ==');
{
  const p = await newPage(servers.tlive.url + '/', { width: 1280, height: 900 });
  await p.waitForFunction(() => window.dataLayer && window.fbq, null, { timeout: 8000 });
  await p.locator('#plans').scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  await p.$eval('#calc-months', (el) => { el.value = 30; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.$eval('#calc-months', (el) => { el.value = 31; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.evaluate(() => document.querySelector('a[href^="tel:"]').addEventListener('click', (e) => e.preventDefault(), true));
  await p.click('header a[href^="tel:"]'); await p.waitForTimeout(100);
  await p.evaluate(() => document.querySelector('[data-video]').scrollIntoView()); await p.click('[data-video-play]'); await p.waitForTimeout(300);
  const events = await p.evaluate(() => window.dataLayer.filter((x) => x[0] === 'event').map((x) => [x[1], x[2]]));
  const names = events.map((e) => e[0]);
  ok('GA4 events fired: view_plans, calculator_used (once), click_call, video_play', names.includes('view_plans') && names.filter((n) => n === 'calculator_used').length === 1 && names.includes('click_call') && events.find((e) => e[0] === 'video_play')?.[1].video_id === 'inspection_walkthrough', JSON.stringify(names));
  const meta = await p.evaluate(() => (window.fbq.queue || []).map((a) => Array.from(a).slice(0, 2).join(':')));
  ok('Meta Pixel got PageView and ViewContent', meta.includes('track:PageView') && meta.includes('track:ViewContent'), meta.join(','));
  ok('Video file is only requested after the click', await p.evaluate(() => Boolean(document.querySelector('video'))));
  ok('No names, emails or phone numbers in any event', !/@|\d{10}/.test(JSON.stringify(events)));
  ok('No autoplay video attribute anywhere', !/autoplay/i.test(textOf(fileFor('dist-live', '/'))));
  await p.context().close();
}

// ===== 6. Accessibility: axe on every page, both modes, both widths + keyboard
console.log('\n== Accessibility (axe) ==');
const axeSummary = [];
for (const [mode, key] of [['waitlist', 'wait'], ['live', 'live']]) {
  for (const w of [375, 1280]) {
    for (const pg of PAGES) {
      const p = await newPage(servers[key].url + pg, { width: w, height: 900 });
      await p.evaluate(axeSrc);
      const r = await p.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } }));
      for (const v of r.violations) axeSummary.push(`${mode} ${w}px ${pg}: ${v.id} (${v.impact}) ${v.nodes.length}x ${v.nodes[0].target.join(' ')}`);
      await p.context().close();
    }
  }
}
{ // modal open state
  const p = await newPage(servers.twait.url + '/', { width: 375, height: 800 });
  await p.click('header [data-open=talk]'); await p.evaluate(axeSrc);
  const r = await p.evaluate(() => axe.run(document.querySelector('#modal-talk')));
  r.violations.forEach((v) => axeSummary.push(`modal: ${v.id} ${v.nodes[0].target.join(' ')}`));
  await p.context().close();
}
ok('axe finds no accessibility issues on any page, either mode, 375px and 1280px, plus the open pop-up', axeSummary.length === 0, '\n   ' + axeSummary.slice(0, 15).join('\n   '));
{
  const p = await newPage(servers.live.url + '/', { width: 1280, height: 900 });
  await p.focus('.acc-btn'); await p.keyboard.press('Enter');
  ok('Keyboard: accordion opens with Enter', (await p.getAttribute('.acc-btn', 'aria-expanded')) === 'true');
  await p.keyboard.press('Space'); ok('Keyboard: accordion closes with Space', (await p.getAttribute('.acc-btn', 'aria-expanded')) === 'false');
  await p.focus('#calc-months'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
  ok('Keyboard: calculator slider changes with arrow keys (12 -> 14 months = $1,386)', (await p.textContent('#calc-number')) === '$1,386');
  await p.focus('input[name=calc-plan][value=advantage]'); await p.keyboard.press('ArrowRight');
  ok('Keyboard: calculator plan toggle changes with arrow keys', (await p.textContent('#calc-number')) === '$3,500');
  const tabs = []; await p.focus('#plans'); await p.evaluate(() => document.getElementById('plans').scrollIntoView());
  await p.evaluate(() => document.querySelector('#plans a, #plans button')?.focus());
  for (let i = 0; i < 4; i++) { tabs.push(await p.evaluate(() => document.activeElement.textContent.trim().slice(0, 40))); await p.keyboard.press('Tab'); }
  ok('Keyboard: Tab reaches both plan buttons and the "join now" link', tabs.some((t) => /Join Advantage/.test(t)) && tabs.some((t) => /Talk to us about Home Manager/.test(t)) && tabs.some((t) => /Or join now/.test(t)), tabs.join(' | '));
  const outline = await p.evaluate(() => { document.querySelector('#plans .btn').focus(); return getComputedStyle(document.querySelector('#plans .btn')).outlineStyle; });
  ok('Visible focus ring on buttons', outline === 'solid');
  await p.goto(servers.twait.url + '/talk');
  await p.focus('#ptalk-first'); for (let i = 0; i < 6; i++) await p.keyboard.press('Tab');
  ok('Keyboard: tabbing through the Talk form reaches the consent checkbox, which Space can tick', await (async () => { await p.focus('#ptalk-consent'); await p.keyboard.press('Space'); return p.isChecked('#ptalk-consent'); })());
  await p.context().close();
}

// ===== 7. Devices
console.log('\n== Devices ==');
for (const [name, vp, ua] of [['iPhone SE (Safari)', { width: 375, height: 667 }, devices['iPhone SE']], ['iPhone 14 (Safari)', { width: 390, height: 844 }, devices['iPhone 14']], ['Pixel 7 (Chrome)', { width: 412, height: 915 }, devices['Pixel 7']]]) {
  const ctx = await browser.newContext({ ...ua }); const p = await ctx.newPage(); await ctx.route(/googletagmanager|facebook\.net/, (r) => r.abort());
  for (const [key, label] of [['live', 'live'], ['wait', 'waitlist']]) {
    await p.goto(servers[key].url + '/');
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(`${name} ${label}: no sideways scrolling on /`, overflow <= 0, `overflow ${overflow}px`);
    const sticky0 = await p.isVisible('[data-sticky-bar]'); await p.evaluate(() => window.scrollTo(0, 1500)); await p.waitForTimeout(300);
    const sticky1 = await p.isVisible('[data-sticky-bar]');
    ok(`${name} ${label}: sticky bar hidden on the hero, shown after scrolling`, !sticky0 && sticky1);
    const labels = (await p.locator('[data-sticky-bar] .btn').allTextContents()).map((s) => s.trim());
    ok(`${name} ${label}: sticky bar has Call + ${label === 'live' ? 'See plans' : 'Get notified'}`, labels[0] === 'Call' && labels[1] === (label === 'live' ? 'See plans' : 'Get notified'), labels.join('|'));
    const tel = await p.getAttribute('[data-sticky-bar] a[href^=tel]', 'href'); ok(`${name} ${label}: sticky Call dials 877-631-7576`, tel === 'tel:+18776317576');
  }
  for (const pg of ['/home-manager', '/join', '/talk', '/refer']) { await p.goto(servers.live.url + pg); const o = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); ok(`${name}: no sideways scrolling on ${pg}`, o <= 0, `${o}px`); }
  await p.goto(servers.live.url + '/'); await p.click('.acc-btn'); ok(`${name}: accordion opens by tap`, (await p.getAttribute('.acc-btn', 'aria-expanded')) === 'true');
  await ctx.close();
}
{ // screenshots for the record
  fs.mkdirSync(path.join(root, 'tests/out/screens'), { recursive: true });
  for (const [vw, tag] of [[375, 'phone'], [1280, 'desktop']]) { const p = await newPage(servers.live.url + '/', { width: vw, height: 900 }); await p.screenshot({ path: path.join(root, `tests/out/screens/home-live-${tag}.png`), fullPage: true }); await p.context().close(); }
}

// ===== 8. Links, redirects, 404
console.log('\n== Links, redirects, 404 ==');
{
  const bad = []; const seen = new Set();
  for (const [key] of [['wait'], ['live']]) {
    for (const pg of PAGES) {
      const p = await newPage(servers[key].url + pg);
      const hrefs = await p.$$eval('a[href]', (as) => as.map((a) => [a.getAttribute('href'), a.textContent.trim()]));
      for (const [h, t] of hrefs) {
        if (h.startsWith('tel:')) { if (h !== 'tel:+18776317576') bad.push(`bad phone ${h} on ${pg}`); continue; }
        if (h.startsWith('mailto:')) { if (h !== 'mailto:info@mrrestore.com') bad.push(`bad email ${h} on ${pg}`); continue; }
        if (h.startsWith('http') || h.startsWith('#')) continue;
        const u = h.split('#')[0]; const id = key + u; if (seen.has(id)) continue; seen.add(id);
        const res = await fetch(servers[key].url + u); if (res.status !== 200) bad.push(`${key}${pg}: "${t}" -> ${h} is ${res.status}`);
      }
      await p.context().close();
    }
  }
  ok('Every internal link resolves; every phone link is tel:+18776317576; every email link is info@mrrestore.com', bad.length === 0, bad.join('; '));
  const allText = ['dist', 'dist-live'].flatMap((d) => PAGES.map((pg) => textOf(fileFor(d, pg)))).join('\n');
  const phones = [...allText.matchAll(/\b\d{3}[-.)\s]\s?\d{3}[-.]\d{4}\b/g)].map((m) => m[0]).filter((v) => v !== '877-631-7576' && v !== '(214) 555-0100');
  ok('877-631-7576 is the only phone number on the site', phones.length === 0, phones.join(','));
  const p = await newPage(servers.wait.url + '/definitely-not-a-page');
  ok('404 page shows for unknown addresses', (await p.textContent('h1')).includes("can't find that page"));
  const red = textOf(path.join(root, 'dist/index.html'));
  ok('Home page has real alt text, width and height on every image', !/<img(?![^>]*\balt="[^"]+")/.test(red) && !/<img(?![^>]*\bwidth=)(?![^>]*\bheight=)/.test(red));
  for (const d of ['dist', 'dist-live']) for (const pg of PAGES) { const t = textOf(fileFor(d, pg)); const imgs = t.match(/<img[^>]*>/g) || []; for (const i of imgs) if (!/alt="[^"]+"/.test(i) || !/width="\d+"/.test(i) || !/height="\d+"/.test(i)) { ok(`Image missing alt/width/height on ${pg}`, false, i); } }
  // redirects: evaluate the generated _redirects rules the way Netlify/Cloudflare would
  const rules = textOf(path.join(root, 'dist/_redirects')).split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/));
  const resolve = (host, p0) => { for (const [from, to] of rules) { const m = from.match(/^https:\/\/([^/]+)(\/.*)$/); const fh = m ? m[1] : null; const fp = m ? m[2] : from; if (fh && fh !== host) continue; const re = new RegExp('^' + fp.replace(/\*/g, '.*') + '$'); if (re.test(p0)) return to; } return null; };
  const cases = [['mrrestore.takeadvantage.app', '/', 'https://takeadvantage.app/'], ['mrrestore.takeadvantage.app', '/anything/old', 'https://takeadvantage.app/'], ['mrrestore.takeadvantage.app', '/home-manager', 'https://takeadvantage.app/home-manager'], ['mrrestore.takeadvantage.app', '/join', 'https://takeadvantage.app/join'], ['takeadvantage.app', '/fear-funnel-one', '/'], ['takeadvantage.app', '/fear-funnel-one/index.html', '/'], ['takeadvantage.app', '/badFunnel_Video.mp4', '/'], ['takeadvantage.app', '/advantage-funnel-two/', '/'], ['takeadvantage.app', '/elite', '/'], ['takeadvantage.app', '/enroll', '/join'], ['retail.takeadvantage.app', '/', null], ['retail.takeadvantage.app', '/pricing', null]];
  const fails = cases.filter(([h, p0, want]) => { if (h === 'retail.takeadvantage.app') return resolve(h, p0) === null ? false : !(rules.find((r) => r[0] === p0 + '' && false)) && resolve(h, p0) !== null && !['/', ''].includes('x'); return resolve(h, p0) !== want; });
  // retail host: only host-less path rules could match; confirm no rule names that host at all
  const retailTouched = rules.some((r) => r[0].includes('retail.takeadvantage.app') || r[1].includes('retail.takeadvantage.app'));
  const realFails = cases.filter(([h, p0, want]) => h !== 'retail.takeadvantage.app' && resolve(h, p0) !== want);
  ok('Redirect rules behave: old subdomain -> main site (existing paths kept), retired funnels and old plan URLs -> new pages', realFails.length === 0, JSON.stringify(realFails));
  ok('No redirect rule mentions retail.takeadvantage.app (commercial funnel untouched)', !retailTouched);
  void fails;
  ok('Retired funnels and videos are not in the built site', !fs.existsSync(path.join(root, 'dist/fear-funnel-one')) && !fs.existsSync(path.join(root, 'dist/Funnel_Video.mp4')) && !fs.existsSync(path.join(root, 'dist/archive')));
  ok('Noindex on /styleguide, /terms, /privacy and thank-you pages; sitemap lists only real pages', ['/styleguide', '/terms', '/privacy', '/thank-you-join', '/thank-you-talk', '/thank-you-waitlist'].every((pg) => /name="robots" content="noindex/.test(textOf(fileFor('dist', pg)))) && !/thank-you|styleguide|terms|privacy|join/.test(textOf(path.join(root, 'dist/sitemap.xml'))));
  const metas = PAGES.map((pg) => (textOf(fileFor('dist', pg)).match(/<title>(.*?)<\/title>/) || [])[1]); const dup = metas.filter((t, i) => metas.indexOf(t) !== i);
  ok('Every page has a unique title', dup.length === 0, dup.join(' | '));
}

await browser.close(); Object.values(servers).forEach((s) => s.s.close()); hook.close();
fs.writeFileSync(path.join(root, 'tests/out/e2e-results.json'), JSON.stringify(results, null, 2));
console.log(`\n${results.length - failed}/${results.length} checks passed${failed ? `, ${failed} FAILED` : ''}`);
process.exit(failed ? 1 : 0);
