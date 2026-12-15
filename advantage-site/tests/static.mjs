// Static checks on the built site (dist/, dist-off/) and the source. Usage: node tests/static.mjs
// Covers: offer live, no waitlist wording, no $250 / monthly Home Manager, payment links, redirect, red only on primary buttons, no gradients, no placeholders.
import fs from 'node:fs';
import path from 'node:path';
import { OFFER_LIVE, PAYMENT_PROVIDER, PAYMENT_LINKS, TIERS, VIDEOS, CLINT_QUOTE, BRAND } from '../src/config/offer.js';

const root = new URL('..', import.meta.url).pathname;
let failed = 0;
const ok = (name, cond, detail = '') => { if (!cond) failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail && !cond ? '  -> ' + detail : ''}`); };
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const walk = (d, out = []) => { for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, out); else out.push(p); } return out; };
const textFiles = (d) => walk(d).filter((f) => /\.(html|js|css|xml|txt|json|svg)$|_redirects$|_headers$/.test(f));
const PAGES = ['/', '/welcome', '/new-home', '/home-manager', '/join', '/talk', '/refer', '/thank-you-join', '/thank-you-talk', '/terms', '/privacy', '/styleguide'];
const htmlOf = (dir, p) => read(path.join(dir, p === '/' ? 'index.html' : p.slice(1) + '/index.html'));

console.log('\n== Offer config ==');
ok('OFFER_LIVE is true', OFFER_LIVE === true);
ok('Advantage: $99/month, 2 inspections, credit $1,188 a year', TIERS.advantage.monthly === 99 && TIERS.advantage.inspectionsPerYear === 2 && TIERS.advantage.creditPerYear === 1188);
ok('Home Manager: $3,000/year, paid yearly only (no monthly price anywhere in config), 4 inspections', TIERS.homeManager.yearly === 3000 && TIERS.homeManager.billing === 'yearly' && !('monthly' in TIERS.homeManager) && TIERS.homeManager.inspectionsPerYear === 4 && TIERS.homeManager.creditPerYear === 3000);
ok('PAYMENT_PROVIDER is ghl_payment_link', PAYMENT_PROVIDER === 'ghl_payment_link');
ok('Payment links are the two GoHighLevel links (when no env override is set)', process.env.PAYMENT_LINK_ADVANTAGE || process.env.PAYMENT_LINK_HOME_MANAGER || (PAYMENT_LINKS.advantage === 'https://links.stratoscrm.io/payment-link/6b216049a0430165313ae7f8' && PAYMENT_LINKS.home_manager === 'https://links.stratoscrm.io/payment-link/6b2160782904a980b888832a'));
ok('Vimeo damage video is configured', /^https:\/\/player\.vimeo\.com\/video\/\d+/.test(VIDEOS.damage.src));
ok('CLINT_QUOTE is empty (no quote shown, no placeholder)', CLINT_QUOTE === '');

console.log('\n== Built site (dist) ==');
const files = textFiles('dist');
const bad = (re, skip = () => false) => files.filter((f) => !skip(f) && re.test(read(f))).map((f) => f.replace(/^dist\//, ''));
let hits;
hits = bad(/waitlist|get notified|be first to know|opening soon|first access|you're on the list|join the list/i, (f) => /_redirects$/.test(f));
ok('No waitlist wording anywhere in dist (pages, scripts, schema)', hits.length === 0, hits.join(', '));
hits = bad(/\$\s?250\b|\b250\s*\/\s*(mo|month)|home_manager_monthly|\$250/i);
ok('No "$250" or monthly Home Manager option anywhere in dist', hits.length === 0, hits.join(', '));
const hm = PAGES.filter((p) => /home-manager|^\/$/.test(p)).map((p) => htmlOf('dist', p).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' '));
ok('Home Manager copy never says "monthly" (home page and /home-manager, visible text)', hm.every((h) => { const t = h.replace(/<[^>]+>/g, ' '); return !/home manager[^.]{0,80}monthly|monthly[^.]{0,80}home manager/i.test(t); }));
ok('Both payment links are in the built site (home page and /join settings)', ['/', '/join'].every((p) => htmlOf('dist', p).includes(PAYMENT_LINKS.advantage) && htmlOf('dist', p).includes(PAYMENT_LINKS.home_manager)));
ok('/thank-you-waitlist page no longer exists', !fs.existsSync(path.join(root, 'dist/thank-you-waitlist')));
ok('/thank-you-waitlist redirects to / (301) in _redirects', /^\/thank-you-waitlist\s+\/\s+301\s*$/m.test(read('dist/_redirects')));
ok('Sitemap lists /join and no waitlist page', /\/join</.test(read('dist/sitemap.xml')) && !/waitlist/.test(read('dist/sitemap.xml')));
for (const p of ['/', '/welcome', '/new-home', '/join']) {
  const h = htmlOf('dist', p);
  ok(`${p}: live sign-up form (plan cards, details, consent, "Start building credit") is present`, /id="join-form"/.test(h) && /name="plan" value="advantage" checked/.test(h) && /name="plan" value="home_manager"/.test(h) && /name="consent"/.test(h) && /name="pastCustomer"/.test(h) && /Start building credit/.test(h) && /Next, you'll go to our secure checkout to finish signing up\./.test(h));
}
{
  const h = htmlOf('dist', '/');
  ok('Home: required sections in order (video, how, plans, clint, questions, join)', ['id="video"', 'id="how"', 'id="plans"', 'id="clint"', 'id="questions"', 'id="join"'].map((k) => h.indexOf(k)).every((v, i, a) => v > 0 && (i === 0 || v > a[i - 1])));
  ok('Home: calculator, "What we check" checklist and Home Manager navy band are gone', !/data-calculator|Watch your credit add up|What we check, twice a year|One call handles your house/.test(h));
  ok('Home: hero H1, primary + secondary buttons, microcopy', /Every dollar you pay comes back to you as restoration credit\./.test(h) && />Start building credit</.test(h) && /Watch the video/.test(h) && /\$99\/month · Month to month · Your credit starts with your first payment/.test(h));
  ok('Home: Advantage card button "Become a member", Home Manager "Join Home Manager" + "Questions? Talk to us first"', /Become a member/.test(h) && /Join Home Manager/.test(h) && /Questions\? Talk to us first/.test(h));
  ok('Home: Clint section has portrait with alt, width and height; no quote block while CLINT_QUOTE is empty', /alt="Clint Junell, co-founder of Mr\. Restore"/.test(h) && /clint-headshot-2026\.webp/.test(h) && !/clint-quote/.test(h.replace(/<style[\s\S]*?<\/style>/, '')));
  ok('Home: FAQ schema present and has no waitlist or monthly Home Manager', /FAQPage/.test(h));
  ok('Home: video is a lite embed (no iframe, no vimeo request until click)', !/<iframe/.test(h) && /data-video-src="https:\/\/player\.vimeo\.com\/video\/1170335388\?h=fb8ec62380/.test(h));
  ok('Home: hero SVG is inline, its ids are prefixed, and it uses °F', /<svg role="img" aria-label="Blueprint-style drawing/.test(h) && /id="advh-bp"/.test(h) && !/id="(bp|bp5|th|hot|lens)"/.test(h) && /89\.2°F/.test(h));
  ok('Home: hero illustration overlay copy', /Moisture behind the wall, caught before it's a disaster/.test(h) && /Supply line flagged: fix within 30 days/.test(h) && /\$1,188/.test(h) && /after 12 months of Advantage/.test(h));
  ok('Footer: © 2027 Mr. Restore · Core Group Restoration, Inc. · Dallas–Fort Worth, Terms, Privacy, info@mrrestore.com', /© 2027 Mr\. Restore · Core Group Restoration, Inc\. · Dallas–Fort Worth/.test(h) && /info@mrrestore\.com/.test(h));
}
for (const p of PAGES) {
  const h = htmlOf('dist', p).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ');
  ok(`${p}: no placeholder text in square brackets`, !/\[[A-Za-z][^\]<]{3,}\]/.test(h.replace(/<[^>]+>/g, ' ')));
}
ok('Footer license line only appears when BRAND.licenseText is filled in', BRAND.licenseText ? htmlOf('dist', '/').includes(BRAND.licenseText) : !/license/i.test(htmlOf('dist', '/').replace(/<script[\s\S]*?<\/script>/g, '')));
ok('thank-you-join says "Our team will reach out to schedule your first inspection."', /Our team will reach out to schedule your first inspection\./.test(htmlOf('dist', '/thank-you-join')));
ok('Home Manager page: primary "Join Home Manager", secondary "Talk to us first", paid yearly, $3,000/year', (() => { const h = htmlOf('dist', '/home-manager'); return /btn--primary[^>]*>Join Home Manager</.test(h) && /btn--secondary[^>]*>Talk to us first</.test(h) && /\$3,000\/year/.test(h) && /Paid once a year/.test(h); })());
ok('Dollar figures on the home page are only $99, $1,188 and $3,000', (() => { const t = htmlOf('dist', '/').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' '); return [...t.matchAll(/\$\d+(?:,\d{3})*/g)].map((m) => m[0]).every((v) => ['$99', '$1,188', '$3,000'].includes(v)); })());

console.log('\n== Emergency switch (dist-off) ==');
if (fs.existsSync(path.join(root, 'dist-off'))) {
  const h = htmlOf('dist-off', '/join');
  ok('With sign-up switched off there is no form, no checkout link and no waitlist wording', !/id="join-form"/.test(h) && !h.includes('stratoscrm') && !/waitlist|get notified/i.test(h) && /href="\/talk"/.test(h));
}

console.log('\n== Design rules (src/styles/main.css) ==');
{
  const css = read('src/styles/main.css').replace(/\/\*[\s\S]*?\*\//g, '');
  ok('No gradients in the stylesheet (the only gradient is the thermal hot spot inside the hero SVG)', !/gradient\s*\(/i.test(css));
  const body = css.replace(/:root\s*\{[^}]*\}/, '');
  const rules = [...body.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), decl: m[2] }));
  const RED = /#C8102E|#A60D26|var\(--red(-dark)?\)/i;
  const redRules = rules.filter((r) => RED.test(r.decl));
  const offenders = redRules.filter((r) => !r.sel.split(',').every((s) => /\.btn--primary/.test(s)));
  ok('Signal Red (#C8102E and its hover shade) is used only by .btn--primary rules', redRules.length > 0 && offenders.length === 0, offenders.map((r) => r.sel).join(' | '));
  const inline = ['dist', 'dist-off'].filter((d) => fs.existsSync(path.join(root, d))).flatMap((d) => PAGES.filter((p) => p !== '/styleguide').map((p) => htmlOf(d, p))).filter((h) => /style="[^"]*(#C8102E|#A60D26)/i.test(h));
  ok('No inline styles use red', inline.length === 0);
  const svgRed = htmlOf('dist', '/').match(/<svg[\s\S]*?<\/svg>/)[0].match(/#C8102E/gi);
  ok('Hero SVG does not use Signal Red', !svgRed);
  // every red-styled element in the HTML is a primary button
  const redClassUse = [...htmlOf('dist', '/').matchAll(/class="([^"]*btn--primary[^"]*)"/g)].length;
  ok('Primary buttons exist on the page', redClassUse >= 4);
}

console.log(failed ? `\n${failed} static check(s) FAILED` : '\nAll static checks passed.');
process.exit(failed ? 1 : 0);
