// Browser checks (Playwright + Chromium). Usage: node tests/e2e.mjs
// A mock "GoHighLevel" webhook records every POST. The two real payment links are intercepted (no network), so we can see where the browser is sent.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { serve } from '../scripts/serve.mjs';
import { TIERS, PAYMENT_LINKS } from '../src/config/offer.js';

const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium, devices } = require('playwright');
const axeSrc = fs.readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const root = new URL('..', import.meta.url).pathname;

const results = []; let failed = 0;
const ok = (name, cond, detail = '') => { results.push({ name, pass: Boolean(cond), detail }); if (!cond) failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail && !cond ? '  -> ' + detail : ''}`); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- mock GoHighLevel webhook (records every POST, allows cross-origin calls like GHL does)
const received = [];
let hookMode = 'ok'; // ok | fail | slow
const hook = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', '*'); res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  let b = ''; req.on('data', (c) => (b += c));
  req.on('end', () => {
    try { received.push({ url: req.url, body: JSON.parse(b) }); } catch { received.push({ url: req.url, body: b }); }
    const reply = () => { res.writeHead(hookMode === 'fail' ? 500 : 200, { 'Content-Type': 'application/json' }); res.end('{"ok":true}'); };
    if (hookMode === 'slow') setTimeout(reply, 4500); else reply();
  });
});
await new Promise((r) => hook.listen(4190, r));
const H_ENV = { GHL_TALK_WEBHOOK_URL: 'http://localhost:4190/talk', GHL_REFER_WEBHOOK_URL: 'http://localhost:4190/refer', GHL_JOIN_WEBHOOK_URL: 'http://localhost:4190/join', GA4_ID: 'G-TEST123', META_PIXEL_ID: '1234567890' };
const NO_ENV = { GHL_TALK_WEBHOOK_URL: '', GHL_REFER_WEBHOOK_URL: '', GHL_JOIN_WEBHOOK_URL: '', GHL_FUNNEL_KEY: '', GHL_WEBHOOK_URL: '', GA4_ID: '', META_PIXEL_ID: '' };
const build = (args, env = {}) => execSync(`node build.mjs ${args}`, { cwd: root, env: { ...process.env, ...NO_ENV, ...env }, stdio: 'pipe' });
build('--out dist'); build('--offer-off --out dist-off'); build('--out dist-test', H_ENV);

const servers = {};
for (const [k, d, p] of [['plain', 'dist', 4181], ['off', 'dist-off', 4182], ['t', 'dist-test', 4184]]) servers[k] = { s: await serve(path.join(root, d), p), url: `http://localhost:${p}` };
const browser = await chromium.launch();

// Opens a page. Payment links, Vimeo and analytics are intercepted; analytics events are recorded in `events`.
const newPage = async (url, vp = { width: 375, height: 812 }, opts = {}) => {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  page.events = []; page.checkout = []; page.requests = [];
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await ctx.exposeFunction('__ev', (s) => page.events.push(JSON.parse(s)));
  await ctx.addInitScript(() => { const dl = []; const op = dl.push.bind(dl); dl.push = function (a) { try { window.__ev(JSON.stringify(Array.from(a))); } catch (e) {} return op(a); }; window.dataLayer = dl; });
  await ctx.route(/googletagmanager|facebook\.net/, (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  await ctx.route('https://links.stratoscrm.io/**', (r) => { page.checkout.push(r.request().url()); return r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Checkout</title><h1>Checkout</h1>' }); });
  await ctx.route(/player\.vimeo\.com/, (r) => { page.requests.push(r.request().url()); return r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>player</title>' }); });
  if (opts.consent !== false) await ctx.addInitScript(() => { try { localStorage.setItem('adv_consent', 'yes'); } catch (e) {} });
  await page.goto(url);
  return page;
};
const PAGES = ['/', '/welcome', '/new-home', '/home-manager', '/join', '/talk', '/refer', '/thank-you-join', '/thank-you-talk', '/terms', '/privacy', '/styleguide'];
const textOf = (p) => fs.readFileSync(p, 'utf8');
const fileFor = (dir, p) => path.join(root, dir, p === '/' ? 'index.html' : p.slice(1) + '/index.html');
const fill = async (p, scope, vals) => { for (const [n, v] of Object.entries(vals)) { const el = p.locator(`${scope} [name=${n}]`); if (typeof v === 'boolean') { if (v) await el.check(); } else if (n === 'interest') await el.selectOption(v); else await el.fill(v); } };
const joinVals = (o = {}) => ({ firstName: 'Joan', lastName: 'Member', email: 'joan@example.com', phone: '(214) 555-0144', address: '1 Main St', zip: '75034', consent: true, ...o });
const submitJoin = async (p, vals) => { await fill(p, '#join-form', vals); await wait(3200); await p.click('#join-form button[type=submit]'); };

// ===================================================================== sign-up form: plan selection
console.log('\n== Sign-up form: plan selection ==');
{
  let p = await newPage(servers.t.url + '/', { width: 1280, height: 900 });
  ok('Home #join: Advantage card is selected by default', await p.isChecked('#join-form input[value=advantage]'));
  const cards = (await p.locator('#join-form .plan-radio').allInnerTexts()).map((t) => t.replace(/\s+/g, ' '));
  ok('Plan cards read "Advantage $99/month · Month to month · 2 inspections a year" and "Home Manager $3,000/year · Paid yearly · 4 inspections a year"', /Advantage \$99\/month Month to month · 2 inspections a year/.test(cards[0]) && /Home Manager \$3,000\/year Paid yearly · 4 inspections a year/.test(cards[1]), cards.join(' | '));
  const legends = (await p.locator('#join-form legend').allInnerTexts()).map((t) => t.trim().toLowerCase());
  ok('Step 1 "Choose your plan" and Step 2 "Your details"', /choose your plan/.test(legends[0]) && /your details/.test(legends[1]));
  const fields = await p.$$eval('#join-form input:not([type=hidden]):not([tabindex="-1"]), #join-form select', (els) => els.map((e) => e.name));
  ok('Fields: plan, first name, last name, email, phone, address, ZIP, past customer, consent', ['plan', 'firstName', 'lastName', 'email', 'phone', 'address', 'zip', 'pastCustomer', 'consent'].every((n) => fields.includes(n)), fields.join(','));
  ok('Past-customer box is unchecked and optional; consent box is required, unchecked, and uses the existing consent text', !(await p.isChecked('#jf-past')) && !(await p.isChecked('#jf-consent')) && (await p.getAttribute('#jf-consent', 'required')) !== null && /Reply STOP to opt out/.test(await p.textContent('#join-form [data-field=consent] label')));
  const btn = await p.textContent('#join-form button[type=submit]');
  ok('Button reads "Start building credit" with the secure-checkout line and a terms link under it', btn.trim() === 'Start building credit' && /Next, you'll go to our secure checkout to finish signing up\. By joining you agree to the membership terms\./.test((await p.textContent('#join-form .form-fine')).replace(/\s+/g, ' ')) && (await p.getAttribute('#join-form .form-fine a', 'href')) === '/terms');
  await p.click('#plans a[data-plan=home_manager]');
  ok('"Join Home Manager" plan button selects the Home Manager card and jumps to #join', (await p.isChecked('#join-form input[value=home_manager]')) && p.url().endsWith('#join'));
  await p.click('#plans a[data-plan=advantage]');
  ok('"Become a member" plan button selects the Advantage card', await p.isChecked('#join-form input[value=advantage]'));
  await p.context().close();
  p = await newPage(servers.t.url + '/join?plan=home_manager', { width: 375, height: 812 });
  ok('/join?plan=home_manager preselects the Home Manager card', await p.isChecked('#join-form input[value=home_manager]'));
  ok('/join page is a single H1 and uses the same form', (await p.locator('h1').count()) === 1 && (await p.locator('#join-form').count()) === 1);
  await p.context().close();
  p = await newPage(servers.t.url + '/?plan=home_manager', { width: 375, height: 812 });
  ok('/?plan=home_manager preselects Home Manager on the home page too', await p.isChecked('#join-form input[value=home_manager]'));
  await p.context().close();
  p = await newPage(servers.t.url + '/join?plan=bogus');
  ok('An unknown ?plan= value is ignored (Advantage stays selected)', await p.isChecked('#join-form input[value=advantage]'));
  await p.context().close();
}

// ===================================================================== sign-up flow: webhook then checkout
console.log('\n== Sign-up flow: GoHighLevel webhook, then the right checkout page ==');
const payloads = {};
{
  // Advantage, with campaign parameters in the address
  let p = await newPage(servers.t.url + '/?utm_source=google&utm_medium=cpc&utm_campaign=spring27&gclid=G123', { width: 1280, height: 900 });
  received.length = 0; hookMode = 'ok';
  await fill(p, '#join-form', joinVals({ pastCustomer: false })); await p.fill('#join-form [name=company_website]', '');
  await p.click('#join-form button[type=submit]'); await wait(400);
  ok('Spam check: a form sent in under 3 seconds is not sent and does not go to checkout', received.length === 0 && p.checkout.length === 0 && /take a moment/.test(await p.textContent('#join-form [data-status]')));
  await wait(3000);
  await p.click('#join-form button[type=submit]');
  await p.waitForURL(/links\.stratoscrm\.io/, { timeout: 6000 });
  const j = received.find((r) => r.url === '/join'); payloads.advantage = j?.body;
  ok('Advantage: browser lands on the Advantage payment link exactly (no extra query parameters)', p.url() === PAYMENT_LINKS.advantage, p.url());
  const b = j?.body || {};
  ok('Webhook payload: formName advantage_join, plan advantage, price 99, billing monthly', b.formName === 'advantage_join' && b.plan === 'advantage' && b.price === 99 && b.billing === 'monthly', JSON.stringify(b).slice(0, 300));
  ok('Webhook payload: name, email, digits-only phone, address, ZIP, past-customer flag', b.firstName === 'Joan' && b.lastName === 'Member' && b.email === 'joan@example.com' && b.phone === '2145550144' && b.address === '1 Main St' && b.zip === '75034' && b.pastCustomer === false);
  ok('Webhook payload: consent given + exact consent text + timestamp, page, eventId, UTMs', b.consent?.given === true && /Reply STOP to opt out/.test(b.consent.text) && !isNaN(Date.parse(b.consent.timestamp)) && b.page === '/' && /\S{8,}/.test(b.eventId || '') && b.utm_source === 'google' && b.utm_campaign === 'spring27' && b.gclid === 'G123');
  ok('Webhook payload tags: advantage_join_started, plan_advantage, source_website, utm_source_google (no past_customer)', ['advantage_join_started', 'plan_advantage', 'source_website', 'utm_source_google', 'utm_medium_cpc'].every((t) => b.tags?.includes(t)) && !b.tags.includes('past_customer') && !b.tags.includes('advantage_out_of_area'), JSON.stringify(b.tags));
  ok('Analytics: begin_checkout fired with plan and value before leaving', p.events.some((e) => e[0] === 'event' && e[1] === 'begin_checkout' && e[2].plan === 'advantage' && e[2].value === 99), JSON.stringify(p.events));
  ok('Analytics events carry no names, emails or phone numbers', !/@|\d{10}/.test(JSON.stringify(p.events)));
  await p.context().close();

  // Home Manager from /join?plan=, past customer ticked
  p = await newPage(servers.t.url + '/join?plan=home_manager&utm_source=email', { width: 375, height: 812 });
  received.length = 0;
  await submitJoin(p, joinVals({ pastCustomer: true, email: 'hm@example.com' }));
  await p.waitForURL(/links\.stratoscrm\.io/, { timeout: 6000 });
  const h = received.find((r) => r.url === '/join'); payloads.homeManager = h?.body; const hb = h?.body || {};
  ok('Home Manager: browser lands on the Home Manager payment link exactly', p.url() === PAYMENT_LINKS.home_manager, p.url());
  ok('Home Manager payload: plan home_manager, price 3000, billing yearly, past customer, tags', hb.plan === 'home_manager' && hb.price === 3000 && hb.billing === 'yearly' && hb.pastCustomer === true && ['advantage_join_started', 'plan_home_manager', 'past_customer', 'utm_source_email'].every((t) => hb.tags?.includes(t)) && !hb.tags.includes('plan_advantage'), JSON.stringify(hb.tags));
  ok('Analytics: begin_checkout carries the Home Manager value (3000)', p.events.some((e) => e[1] === 'begin_checkout' && e[2].plan === 'home_manager' && e[2].value === 3000));
  await p.context().close();

  // Choose HM on the radio card from the home page
  p = await newPage(servers.t.url + '/', { width: 1280, height: 900 }); received.length = 0;
  await p.check('#join-form input[value=home_manager]', { force: true });
  await submitJoin(p, joinVals());
  await p.waitForURL(/links\.stratoscrm\.io/, { timeout: 6000 });
  ok('Picking the Home Manager card on the home page sends the Home Manager link', p.url() === PAYMENT_LINKS.home_manager && received.find((r) => r.url === '/join')?.body.plan === 'home_manager');
  await p.context().close();

  // Webhook returns an error: still goes to checkout, logs a tracking event
  p = await newPage(servers.t.url + '/join', { width: 375, height: 812 }); received.length = 0; hookMode = 'fail';
  await submitJoin(p, joinVals());
  await p.waitForURL(/links\.stratoscrm\.io/, { timeout: 6000 });
  ok('Webhook error (HTTP 500): visitor is STILL sent to checkout, and a checkout_webhook_failed event is logged', p.url() === PAYMENT_LINKS.advantage && p.events.some((e) => e[1] === 'checkout_webhook_failed'), JSON.stringify(p.events));
  await p.context().close();

  // Webhook hangs: gives up after 2.5 seconds
  p = await newPage(servers.t.url + '/join?plan=home_manager', { width: 375, height: 812 }); received.length = 0; hookMode = 'slow';
  await fill(p, '#join-form', joinVals()); await wait(3200);
  const t0 = Date.now(); await p.click('#join-form button[type=submit]');
  await p.waitForURL(/links\.stratoscrm\.io/, { timeout: 8000 }); const dt = Date.now() - t0;
  ok('Webhook that never answers: visitor is sent to checkout after about 2.5 seconds (not before, not much later)', dt >= 2300 && dt <= 3800 && p.url() === PAYMENT_LINKS.home_manager, `${dt}ms`);
  await p.context().close(); hookMode = 'ok'; await wait(2500);

  // No webhook configured at all (plain build): still goes to checkout
  p = await newPage(servers.plain.url + '/join', { width: 375, height: 812 });
  await submitJoin(p, joinVals());
  await p.waitForURL(/links\.stratoscrm\.io/, { timeout: 6000 });
  ok('No webhook configured: visitor is still sent to checkout', p.url() === PAYMENT_LINKS.advantage);
  await p.context().close();

  // Out-of-area ZIP never reaches checkout
  p = await newPage(servers.t.url + '/', { width: 1280, height: 900 }); received.length = 0;
  await fill(p, '#join-form', joinVals({ zip: '90210', phone: '' })); await p.locator('#jf-zip').blur();
  const note = await p.textContent('#join-form [data-zip-note]');
  ok('Out-of-area ZIP shows the existing out-of-area message', note === "Advantage is currently available in the Dallas–Fort Worth area. Leave your email and we'll let you know if that changes.", note);
  await wait(3200); await p.click('#join-form button[type=submit]'); await wait(1200);
  const oa = received.find((r) => r.url === '/join'); payloads.outOfArea = oa?.body;
  ok('Out-of-area: lead is sent to the webhook tagged advantage_out_of_area (not advantage_join_started)', oa && oa.body.tags.includes('advantage_out_of_area') && !oa.body.tags.includes('advantage_join_started') && oa.body.inServiceArea === false && oa.body.formName === 'advantage_join', JSON.stringify(oa?.body.tags));
  ok('Out-of-area: browser is NOT sent to checkout and stays on the page', p.checkout.length === 0 && !/stratoscrm/.test(p.url()) && /saved your details/.test(await p.textContent('#join-form [data-status]')));
  ok('Out-of-area: no begin_checkout event', !p.events.some((e) => e[1] === 'begin_checkout'));
  await p.context().close();

  // Validation and spam
  p = await newPage(servers.t.url + '/join', { width: 375, height: 812 }); received.length = 0;
  await wait(3200); await p.click('#join-form button[type=submit]'); await wait(300);
  const errs = await p.$$eval('#join-form .field-error', (e) => e.map((x) => x.textContent).filter(Boolean));
  ok('Empty form: every required field shows an error, nothing is sent, no checkout', errs.length >= 6 && received.length === 0 && p.checkout.length === 0, errs.length + ' errors');
  await fill(p, '#join-form', joinVals({ consent: false })); await p.click('#join-form button[type=submit]'); await wait(300);
  ok('Consent box is required (nothing is sent without it)', received.length === 0 && /check this box/.test(await p.textContent('#join-form [data-field=consent] .field-error')));
  await p.fill('#jf-phone', '123'); await p.check('#jf-consent'); await p.click('#join-form button[type=submit]'); await wait(300);
  ok('A bad phone number is rejected', /10-digit/.test(await p.textContent('#join-form [data-field=phone] .field-error')) && received.length === 0);
  await p.context().close();
  p = await newPage(servers.t.url + '/join', { width: 375, height: 812 }); received.length = 0;
  await fill(p, '#join-form', joinVals({ company_website: 'http://spam' })); await wait(3300); await p.click('#join-form button[type=submit]'); await wait(800);
  ok('Spam check: a filled hidden field sends nothing and never reaches checkout', received.length === 0 && p.checkout.length === 0);
  await p.context().close();
  fs.mkdirSync(path.join(root, 'tests/out'), { recursive: true });
}

// ===================================================================== Talk + Refer still work
console.log('\n== "Request a call" and Refer forms ==');
{
  let p = await newPage(servers.t.url + '/talk?plan=home_manager', { width: 1280, height: 900 }); received.length = 0;
  ok('/talk form is there with the interest preselected from ?plan=', (await p.inputValue('#ptalk [name=interest]')) === 'home_manager');
  await fill(p, '#ptalk', { firstName: 'Test', phone: '(214) 555-0100', email: 'test@example.com', zip: '75034', consent: true }); await wait(3300);
  await p.click('#ptalk button[type=submit]'); await p.waitForURL(/thank-you-talk/, { timeout: 5000 });
  const t = received.find((r) => r.url === '/talk');
  ok('Talk form posts to the Talk webhook and ends on /thank-you-talk (tags advantage_lead, plan_home_manager, consent)', t && ['advantage_lead', 'plan_home_manager', 'source_website'].every((x) => t.body.tags.includes(x)) && t.body.consent.given === true && t.body.formName === 'advantage_talk');
  ok('Thank-you-talk page says the team will call, without naming the calling number', /Someone from our team will call you/.test(await p.textContent('main')));
  await p.context().close();
  p = await newPage(servers.t.url + '/refer', { width: 1280, height: 900 }); received.length = 0;
  await fill(p, '#prefer', { referrerName: 'Rita Ref', referrerEmail: 'r@example.com', neighborFirstName: 'Ned', neighborContact: '(972) 555-0133', zip: '75034', neighborAgreed: true }); await wait(3300);
  await p.click('#prefer button[type=submit]'); await wait(800);
  const r = received.find((x) => x.url === '/refer');
  ok('Refer form still posts (advantage_referral, neighbor phone parsed)', r && r.body.tags.includes('advantage_referral') && r.body.neighborPhone === '9725550133');
  await p.context().close();
}

// ===================================================================== page behaviour
console.log('\n== Video, menu, sticky bar, buttons ==');
{
  let p = await newPage(servers.t.url + '/', { width: 1280, height: 900 });
  ok('Video: no iframe and no Vimeo request before the click', (await p.locator('#video iframe').count()) === 0 && p.requests.length === 0);
  const play = await p.locator('.video-play svg').boundingBox();
  ok('Video: play button is a white 96px circle on desktop', Math.round(play.width) === 96 && (await p.locator('.video-play circle').getAttribute('fill')) === '#fff' && (await p.locator('.video-play path').getAttribute('fill')) === '#0D2442');
  const vr = await p.locator('.video').boundingBox(); ok('Video: 16:9', Math.abs(vr.width / vr.height - 16 / 9) < 0.02);
  await p.evaluate(() => document.querySelector('#video').scrollIntoView()); await p.click('.video-play'); await p.waitForTimeout(400);
  const src = await p.getAttribute('#video iframe', 'src');
  ok('Video: click loads the Vimeo player (autoplay) and fires video_play', /^https:\/\/player\.vimeo\.com\/video\/1170335388\?h=fb8ec62380&title=0&byline=0&portrait=0&autoplay=1$/.test(src) && p.events.some((e) => e[1] === 'video_play'), src);
  await p.click('.nav-desktop a[href="#how"]').catch(() => {});
  await p.click('a[data-track=watch_video_hero]').catch(() => {});
  ok('Hero "Watch the video" link points at #video', (await p.getAttribute('a[data-track=watch_video_hero]', 'href')) === '#video');
  ok('Header: How it works, Plans, About, phone and primary "Start building credit"', (await p.locator('.nav-desktop').innerText()).replace(/\s+/g, ' ').includes('How it works Plans About 877-631-7576 Start building credit'));
  await p.context().close();

  p = await newPage(servers.t.url + '/', { width: 375, height: 812 });
  ok('Mobile: header shows logo and a menu button (desktop nav hidden)', (await p.isVisible('[data-menu]')) && !(await p.isVisible('.nav-desktop')));
  ok('Mobile: menu drawer is closed to start, button says collapsed', (await p.getAttribute('[data-menu]', 'aria-expanded')) === 'false' && !(await p.isVisible('[data-drawer]')));
  await p.click('[data-menu]');
  ok('Mobile: menu button opens the drawer (links + phone + primary button)', (await p.getAttribute('[data-menu]', 'aria-expanded')) === 'true' && (await p.isVisible('[data-drawer]')) && (await p.locator('[data-drawer] a').count()) >= 5);
  await p.keyboard.press('Escape');
  ok('Mobile: Escape closes the drawer and returns focus to the menu button', !(await p.isVisible('[data-drawer]')) && (await p.evaluate(() => document.activeElement.hasAttribute('data-menu'))));
  await p.click('[data-menu]'); await p.click('[data-drawer] a[href="#plans"]');
  ok('Mobile: tapping a drawer link closes it and scrolls', !(await p.isVisible('[data-drawer]')) && p.url().endsWith('#plans'));
  const bar = await p.locator('[data-sticky-bar] .btn').evaluateAll((els) => els.map((e) => ({ t: e.textContent.trim(), w: e.getBoundingClientRect().width, c: e.className })));
  ok('Mobile sticky bar: secondary "Call" (1/3) + primary "Start building credit" (2/3)', bar.length === 2 && bar[0].t === 'Call' && /btn--secondary/.test(bar[0].c) && bar[1].t === 'Start building credit' && /btn--primary/.test(bar[1].c) && Math.abs(bar[1].w / bar[0].w - 2) < 0.25, JSON.stringify(bar));
  ok('Mobile sticky bar dials 877-631-7576 and is visible straight away', (await p.getAttribute('[data-sticky-bar] a[href^=tel]', 'href')) === 'tel:+18776317576' && (await p.isVisible('[data-sticky-bar]')));
  for (const pg of ['/home-manager', '/join', '/talk', '/refer', '/terms', '/privacy', '/nope']) { await p.goto(servers.t.url + pg); ok(`Sticky bar is on ${pg}`, await p.isVisible('[data-sticky-bar]')); }
  await p.context().close();
  p = await newPage(servers.t.url + '/', { width: 1280, height: 900 });
  ok('Desktop: sticky bar is hidden', !(await p.isVisible('[data-sticky-bar]')));
  // buttons
  const info = await p.$$eval('.btn--primary', (els) => els.filter((e) => e.offsetParent).map((e) => ({ t: e.textContent.trim(), cs: getComputedStyle(e) })).map((x) => ({ t: x.t, bg: x.cs.backgroundColor, fs: x.cs.fontSize, fw: x.cs.fontWeight, br: x.cs.borderRadius, pad: x.cs.padding })));
  ok('Primary buttons: solid Signal Red, white text label, 17px bold pill', info.length >= 3 && info.every((x) => x.bg === 'rgb(200, 16, 46)' && x.fs === '17px' && Number(x.fw) >= 700 && parseFloat(x.br) >= 28), JSON.stringify(info[0]));
  ok('Primary labels: only "Start building credit" and "Become a member"', info.every((x) => ['Start building credit', 'Become a member'].includes(x.t)), info.map((x) => x.t).join('|'));
  const sections = await p.$$eval('main > section', (secs) => secs.map((s) => ({ id: s.id, n: [...s.querySelectorAll('.btn--primary')].filter((b) => b.offsetParent && !b.closest('[hidden]')).length })));
  ok('One primary action per section (the plans section has the single "Become a member" button; others have at most one)', sections.every((s) => s.n <= 1), JSON.stringify(sections));
  const redText = await p.evaluate(() => [...document.querySelectorAll('main *, header *, footer *')].filter((e) => e.offsetParent && !e.closest('svg')).filter((e) => { const c = getComputedStyle(e); return [c.color, c.backgroundColor, c.borderTopColor].some((x) => x === 'rgb(200, 16, 46)'); }).filter((e) => !e.closest('.btn--primary')).map((e) => e.tagName + '.' + e.className));
  ok('Nothing on the page outside primary buttons is Signal Red (text, background or border)', redText.length === 0, redText.slice(0, 5).join(','));
  const eyebrow = await p.$eval('#plans .eyebrow', (e) => { const c = getComputedStyle(e); return [c.color, c.fontSize, c.fontWeight, c.textTransform, c.letterSpacing]; });
  ok('Eyebrow: Signal Blue, 14px bold uppercase with wide tracking', eyebrow[0] === 'rgb(28, 107, 186)' && eyebrow[1] === '14px' && Number(eyebrow[2]) >= 700 && eyebrow[3] === 'uppercase' && parseFloat(eyebrow[4]) > 1.5, eyebrow.join(' '));
  const h1 = await p.$eval('h1', (e) => getComputedStyle(e).fontSize);
  ok('H1 is 64px at desktop widths', h1 === '64px', h1);
  const sec = await p.$eval('#how', (e) => getComputedStyle(e).paddingTop);
  ok('Section padding is 112px on desktop', sec === '112px', sec);
  await p.context().close();
  p = await newPage(servers.t.url + '/', { width: 375, height: 812 });
  ok('Section padding is 64px on mobile', (await p.$eval('#how', (e) => getComputedStyle(e).paddingTop)) === '64px');
  const hero = await p.evaluate(() => ({ eyebrow: getComputedStyle(document.querySelector('.hero-card--scan .m-only')).display, long: getComputedStyle(document.querySelector('.hero-card--scan .d-only')).display }));
  ok('Mobile hero: thermal card shortens to "Found it / Hidden leak, kitchen wall"', hero.eyebrow !== 'none' && hero.long === 'none');
  await p.context().close();
}

// ===================================================================== emergency switch
console.log('\n== Emergency switch (OFFER_LIVE=false build) ==');
{
  const p = await newPage(servers.off.url + '/join', { width: 375, height: 812 });
  ok('Sign-up form is replaced by a "Talk to us" card; no checkout, no form', (await p.locator('#join-form').count()) === 0 && (await p.locator('.join-card a[href="/talk"]').count()) === 1);
  await p.context().close();
}

// ===================================================================== accessibility
console.log('\n== Accessibility (axe) ==');
const axeSummary = [];
for (const w of [375, 768, 1280]) {
  for (const pg of PAGES) {
    const p = await newPage(servers.t.url + pg, { width: w, height: 900 });
    await p.evaluate(axeSrc);
    const r = await p.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } }));
    for (const v of r.violations) axeSummary.push(`${w}px ${pg}: ${v.id} (${v.impact}) ${v.nodes.length}x ${v.nodes[0].target.join(' ')}`);
    await p.context().close();
  }
}
{
  let p = await newPage(servers.t.url + '/', { width: 375, height: 800 });
  await p.click('[data-menu]'); await p.evaluate(axeSrc);
  let r = await p.evaluate(() => axe.run(document));
  r.violations.forEach((v) => axeSummary.push(`menu open: ${v.id} ${v.nodes[0].target.join(' ')}`));
  await p.context().close();
  p = await newPage(servers.t.url + '/join', { width: 375, height: 800 });
  await wait(3200); await p.click('#join-form button[type=submit]'); await p.evaluate(axeSrc);
  r = await p.evaluate(() => axe.run(document));
  r.violations.forEach((v) => axeSummary.push(`form errors: ${v.id} ${v.nodes[0].target.join(' ')}`));
  await p.context().close();
}
ok('axe finds no accessibility issues (incl. colour contrast) on any page at 375, 768 and 1280px, with the menu open, and with form errors showing', axeSummary.length === 0, '\n   ' + axeSummary.slice(0, 15).join('\n   '));
{
  const p = await newPage(servers.t.url + '/', { width: 1280, height: 900 });
  await p.focus('.acc-btn'); await p.keyboard.press('Enter');
  ok('Keyboard: accordion opens with Enter', (await p.getAttribute('.acc-btn', 'aria-expanded')) === 'true');
  await p.keyboard.press('Space'); ok('Keyboard: accordion closes with Space', (await p.getAttribute('.acc-btn', 'aria-expanded')) === 'false');
  await p.focus('#join-form input[value=advantage]'); await p.keyboard.press('ArrowDown');
  ok('Keyboard: arrow keys switch plan cards', await p.isChecked('#join-form input[value=home_manager]'));
  const outline = await p.evaluate(() => { document.querySelector('#plans .btn').focus(); return getComputedStyle(document.querySelector('#plans .btn')).outlineStyle; });
  ok('Visible focus ring on buttons', outline === 'solid');
  await p.context().close();
}
{ // touch targets
  const p = await newPage(servers.t.url + '/', { width: 375, height: 812 });
  await p.click('[data-menu]');
  const small = await p.evaluate(() => [...document.querySelectorAll('.btn, button, input:not([type=hidden]):not([tabindex="-1"]), select, .text-link, .acc-btn, .footer-links a, .drawer a, .nav-desktop a')].filter((e) => e.offsetParent && !e.closest('.hp')).map((e) => { const r = e.getBoundingClientRect(); return { t: (e.textContent || e.name || '').trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height), type: e.type }; }).filter((x) => (x.h < 44 || x.w < 44) && x.type !== 'radio' && x.type !== 'checkbox'));
  ok('Touch targets are at least 44px tall on a phone (buttons, links, fields, menu)', small.length === 0, JSON.stringify(small.slice(0, 6)));
  await p.context().close();
}

// ===================================================================== layout at four widths
console.log('\n== Layout: no sideways scrolling at 375 / 768 / 1280 / 1440 ==');
{
  const over = [];
  for (const w of [375, 768, 1280, 1440]) for (const pg of PAGES.concat(['/nope'])) { const p = await newPage(servers.t.url + pg, { width: w, height: 900 }); const o = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 0) over.push(`${w}px ${pg}: ${o}px`); await p.context().close(); }
  ok('No horizontal scroll on any page at 375, 768, 1280 and 1440px', over.length === 0, over.join('; '));
  for (const [name, ua] of [['iPhone SE', devices['iPhone SE']], ['Pixel 7', devices['Pixel 7']]]) {
    const ctx = await browser.newContext({ ...ua }); const p = await ctx.newPage(); await ctx.route(/googletagmanager|facebook\.net/, (r) => r.abort());
    await p.goto(servers.t.url + '/'); const o = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(`${name}: no sideways scrolling and the sticky bar shows`, o <= 0 && (await p.isVisible('[data-sticky-bar]')), `${o}px`);
    await ctx.close();
  }
  fs.mkdirSync(path.join(root, 'tests/out/screens'), { recursive: true });
  for (const [vw, tag] of [[375, 'phone'], [768, 'tablet'], [1280, 'desktop'], [1440, 'wide']]) for (const pg of ['/', '/join', '/home-manager']) { const p = await newPage(servers.t.url + pg, { width: vw, height: 900 }); await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } window.scrollTo(0, 0); }); await p.screenshot({ path: path.join(root, `tests/out/screens/${pg === '/' ? 'home' : pg.slice(1)}-${tag}.png`), fullPage: true }); await p.context().close(); }
}

// ===================================================================== links, redirects, 404
console.log('\n== Links, redirects, 404 ==');
{
  const bad = []; const seen = new Set();
  for (const pg of PAGES) {
    const p = await newPage(servers.t.url + pg);
    const hrefs = await p.$$eval('a[href]', (as) => as.map((a) => [a.getAttribute('href'), a.textContent.trim()]));
    for (const [h, t] of hrefs) {
      if (h.startsWith('tel:')) { if (h !== 'tel:+18776317576') bad.push(`bad phone ${h} on ${pg}`); continue; }
      if (h.startsWith('mailto:')) { if (h !== 'mailto:info@mrrestore.com') bad.push(`bad email ${h} on ${pg}`); continue; }
      if (h.startsWith('http')) continue;
      const u = h.split('#')[0] || pg; if (seen.has(u)) continue; seen.add(u);
      const res = await fetch(servers.t.url + u); if (res.status !== 200) bad.push(`${pg}: "${t}" -> ${h} is ${res.status}`);
      if (h.includes('#')) { const id = h.split('#')[1]; const html = u === pg || u === '' ? await p.content() : await (await fetch(servers.t.url + u)).text(); if (id && !html.includes(`id="${id}"`)) bad.push(`${pg}: "${t}" -> ${h}: no element with id ${id}`); }
    }
    await p.context().close();
  }
  ok('Every internal link and #anchor resolves; every phone link is tel:+18776317576; every email link is info@mrrestore.com', bad.length === 0, bad.join('; '));
  const allText = PAGES.map((pg) => textOf(fileFor('dist', pg))).join('\n');
  const phones = [...allText.matchAll(/\b\d{3}[-.)\s]\s?\d{3}[-.]\d{4}\b/g)].map((m) => m[0]).filter((v) => v !== '877-631-7576' && v !== '(214) 555-0100');
  ok('877-631-7576 is the only phone number on the site', phones.length === 0, phones.join(','));
  const p = await newPage(servers.t.url + '/definitely-not-a-page');
  ok('404 page shows for unknown addresses', (await p.textContent('h1')).includes("can't find that page"));
  await p.context().close();
  for (const d of ['dist']) for (const pg of PAGES) { const t = textOf(fileFor(d, pg)); const imgs = t.match(/<img[^>]*>/g) || []; for (const i of imgs) if (!/ alt="/.test(i) || !/width="\d+"/.test(i) || !/height="\d+"/.test(i)) ok(`Image missing alt/width/height on ${pg}`, false, i); }
  ok('Every image has alt text, width and height', true);
  const imgsBelow = (textOf(fileFor('dist', '/')).match(/<img[^>]*>/g) || []).filter((i) => !/loading="lazy"/.test(i) && !/brand|logo/.test(i));
  ok('Home page images are lazy-loaded (only the header logo loads eagerly)', imgsBelow.length === 0, imgsBelow.join(' '));
  const rules = textOf(path.join(root, 'dist/_redirects')).split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/));
  const resolve = (host, p0) => { for (const [from, to] of rules) { const m = from.match(/^https:\/\/([^/]+)(\/.*)$/); const fh = m ? m[1] : null; const fp = m ? m[2] : from; if (fh && fh !== host) continue; const re = new RegExp('^' + fp.replace(/\*/g, '.*') + '$'); if (re.test(p0)) return to; } return null; };
  const cases = [['takeadvantage.app', '/thank-you-waitlist', '/'], ['mrrestore.takeadvantage.app', '/', 'https://takeadvantage.app/'], ['mrrestore.takeadvantage.app', '/anything/old', 'https://takeadvantage.app/'], ['mrrestore.takeadvantage.app', '/home-manager', 'https://takeadvantage.app/home-manager'], ['takeadvantage.app', '/fear-funnel-one', '/'], ['takeadvantage.app', '/enroll', '/join'], ['takeadvantage.app', '/archive/x', '/']];
  const realFails = cases.filter(([h, p0, want]) => resolve(h, p0) !== want);
  ok('Redirect rules behave (incl. /thank-you-waitlist -> /)', realFails.length === 0, JSON.stringify(realFails));
  ok('No redirect rule mentions retail.takeadvantage.app (commercial funnel untouched)', !rules.some((r) => r[0].includes('retail.takeadvantage.app') || r[1].includes('retail.takeadvantage.app')));
  const metas = PAGES.map((pg) => (textOf(fileFor('dist', pg)).match(/<title>(.*?)<\/title>/) || [])[1]); const dup = metas.filter((t, i) => metas.indexOf(t) !== i);
  ok('Every page has a unique title', dup.length === 0, dup.join(' | '));
}

await browser.close(); Object.values(servers).forEach((s) => s.s.close()); hook.close();
fs.mkdirSync(path.join(root, 'tests/out'), { recursive: true });
fs.writeFileSync(path.join(root, 'tests/out/payloads.json'), JSON.stringify(payloads, null, 2));
fs.writeFileSync(path.join(root, 'tests/out/e2e-results.json'), JSON.stringify(results, null, 2));
console.log(`\n${results.length - failed}/${results.length} checks passed${failed ? `, ${failed} FAILED` : ''}`);
void TIERS;
process.exit(failed ? 1 : 0);
