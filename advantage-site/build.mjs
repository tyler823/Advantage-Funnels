// Static site builder. No framework: pages are functions that return HTML strings.
//   node build.mjs                   production build from the config (OFFER_LIVE in src/config/offer.js)
//   node build.mjs --offer-live      build as if the offer were live (for testing only)
//   node build.mjs --preview         preview build: both versions, ?preview_offer=1 shows the live one
// Output goes to dist/ (or --out <dir>).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { OFFER_LIVE } from './src/config/offer.js';
import { LIVE_PATHS, OLD_HOST, NEW_ORIGIN, PATH_REDIRECTS } from './src/config/redirects.js';
import { homePage } from './src/pages/home.js';
import { homeManagerPage } from './src/pages/homeManager.js';
import { joinPage } from './src/pages/join.js';
import { talkPage, referPage, thankYouTalk, thankYouWaitlist, thankYouJoin, termsPage, privacyPage, notFoundPage } from './src/pages/simple.js';
import { styleguidePage } from './src/pages/styleguide.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(n);
const arg = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);

// ---- environment (a local .env file is read if present; real env vars win)
const envFile = path.join(root, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const E = process.env;
const fallbackHook = E.GHL_FUNNEL_KEY || E.GHL_WEBHOOK_URL || '';
const env = {
  webhooks: {
    talk: E.GHL_TALK_WEBHOOK_URL || fallbackHook,
    waitlist: E.GHL_WAITLIST_WEBHOOK_URL || fallbackHook,
    refer: E.GHL_REFER_WEBHOOK_URL || fallbackHook,
    join: E.GHL_JOIN_WEBHOOK_URL || fallbackHook,
  },
  ga4: E.GA4_ID || '',
  metaPixel: E.META_PIXEL_ID || '',
  payment: E.PAYMENT_PROVIDER || 'placeholder',
  videos: { inspection: E.VIDEO_INSPECTION_URL || '', homeManager: E.VIDEO_HOME_MANAGER_URL || '' },
};
const siteUrl = (E.SITE_URL || 'https://takeadvantage.app').replace(/\/$/, '');

const out = path.resolve(root, arg('--out', 'dist'));
const isPreview = flag('--preview');
const baseLive = flag('--offer-live') ? true : OFFER_LIVE;

// ---- assets
const css = (await esbuild.transform(fs.readFileSync(path.join(root, 'src/styles/main.css'), 'utf8'), { loader: 'css', minify: true })).code;
const js = (await esbuild.build({ entryPoints: [path.join(root, 'src/client/main.js')], bundle: true, minify: true, format: 'iife', target: 'es2019', write: false })).outputFiles[0].text;
const previewJs = `(function(){var p='/__offer-preview',q=new URLSearchParams(location.search);if(q.get('preview_offer')==='1'){q.delete('preview_offer');var s=q.toString();location.replace(p+location.pathname.replace(/\\/$/,'')+'/'+(s?'?'+s:''));}})();`;

const ROUTES = [
  ['/', (c) => homePage(c, 'main')],
  ['/welcome', (c) => homePage(c, 'welcome')],
  ['/new-home', (c) => homePage(c, 'newHome')],
  ['/home-manager', homeManagerPage],
  ['/join', joinPage],
  ['/talk', talkPage],
  ['/refer', referPage],
  ['/thank-you-join', thankYouJoin],
  ['/thank-you-talk', thankYouTalk],
  ['/thank-you-waitlist', thankYouWaitlist],
  ['/terms', termsPage],
  ['/privacy', privacyPage],
  ['/styleguide', styleguidePage],
];

const write = (file, data) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, data); };
const copyDir = (from, to) => fs.cpSync(from, to, { recursive: true });

function buildVariant(dir, ctx) {
  copyDir(path.join(root, 'public'), dir);
  write(path.join(dir, 'assets/app.js'), js);
  const finish = (html) => html.replace('/*__CSS__*/', () => css).replace('/*__PREVIEW__*/', () => previewJs);
  for (const [p, fn] of ROUTES) {
    const { html } = fn(ctx);
    write(path.join(dir, p === '/' ? 'index.html' : `${p.slice(1)}/index.html`), finish(html));
  }
  write(path.join(dir, '404.html'), finish(notFoundPage(ctx).html));
}

fs.rmSync(out, { recursive: true, force: true });
const baseCtx = { live: baseLive, base: '', env, siteUrl, preview: isPreview };
buildVariant(out, baseCtx);

if (isPreview) {
  // Same site, offer switched on, kept under /__offer-preview/ and marked noindex via headers.
  buildVariant(path.join(out, '__offer-preview'), { live: true, base: '/__offer-preview', env, siteUrl, preview: false });
}

// ---- sitemap, robots, redirects, headers
const indexable = ['/', '/home-manager', '/talk', '/refer', ...(baseLive ? ['/join'] : [])];
write(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
write(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);

const hostRules = [...LIVE_PATHS.map((p) => [`https://${OLD_HOST}${p}`, `${NEW_ORIGIN}${p}`]), [`https://${OLD_HOST}/*`, `${NEW_ORIGIN}/`]];
const netlify = [
  '# Generated by build.mjs from src/config/redirects.js. Works on Netlify and Cloudflare Pages.',
  ...hostRules.map(([f, t]) => `${f} ${t} 301!`),
  ...PATH_REDIRECTS.map(([f, t]) => `${f} ${t} 301`),
].join('\n') + '\n';
write(path.join(out, '_redirects'), netlify);
write(path.join(out, '_headers'), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n/assets/*\n  Cache-Control: public, max-age=3600\n/img/*\n  Cache-Control: public, max-age=604800\n${['/styleguide', '/terms', '/privacy', '/thank-you-join', '/thank-you-talk', '/thank-you-waitlist', '/__offer-preview/*'].map((p) => `${p}\n  X-Robots-Tag: noindex, follow\n`).join('')}`);

// Other hosts: ready-made rule files kept outside dist/ so they are never public.
const deploy = path.join(root, 'deploy');
fs.mkdirSync(deploy, { recursive: true });
const apache = ['# Apache .htaccess version of the redirects (generated by build.mjs)', 'RewriteEngine On',
  `RewriteCond %{HTTP_HOST} ^${OLD_HOST.replace(/\./g, '\\.')}$ [NC]`,
  ...LIVE_PATHS.map((p) => `RewriteRule ^${p.slice(1)}/?$ ${NEW_ORIGIN}${p} [R=301,L]`).map((r, i) => (i === 0 ? r : r)),
].join('\n');
const apacheFull = [apache, `RewriteCond %{HTTP_HOST} ^${OLD_HOST.replace(/\./g, '\\.')}$ [NC]`, `RewriteRule ^ ${NEW_ORIGIN}/ [R=301,L]`,
  ...PATH_REDIRECTS.map(([f, t]) => `RewriteRule ^${f.slice(1).replace('/*', '(/.*)?')}$ ${t} [R=301,L]`)].join('\n') + '\n';
fs.writeFileSync(path.join(deploy, 'htaccess.txt'), apacheFull);
fs.writeFileSync(path.join(deploy, '_redirects.txt'), netlify);
const vercel = {
  redirects: [
    ...LIVE_PATHS.map((p) => ({ source: p, has: [{ type: 'host', value: OLD_HOST }], destination: `${NEW_ORIGIN}${p}`, permanent: true })),
    { source: '/:path*', has: [{ type: 'host', value: OLD_HOST }], destination: `${NEW_ORIGIN}/`, permanent: true },
    ...PATH_REDIRECTS.map(([f, t]) => ({ source: f.replace('/*', '/:path*'), destination: t, permanent: true })),
  ],
};
fs.writeFileSync(path.join(deploy, 'vercel.redirects.json'), JSON.stringify(vercel, null, 2) + '\n');

console.log(`Built ${isPreview ? 'preview ' : ''}site to ${path.relative(root, out)} (OFFER_LIVE=${baseLive}).`);
