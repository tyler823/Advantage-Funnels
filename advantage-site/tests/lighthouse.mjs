// Part 9.5: Lighthouse (mobile, simulated 4G) for / and /home-manager. Usage: node tests/lighthouse.mjs <dir> [label]
import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import { serve } from '../scripts/serve.mjs';
import path from 'node:path';
const dir = path.resolve(process.argv[2] || 'dist'); const label = process.argv[3] || '';
const s = await serve(dir, 4195);
const chrome = await launch({ chromePath: process.env.CHROME_PATH, chromeFlags: ['--headless', '--no-sandbox'] });
for (const p of ['/', '/home-manager']) {
  const r = await lighthouse('http://localhost:4195' + p, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] });
  const c = r.lhr.categories; const a = r.lhr.audits;
  console.log(`${label} ${p}: Performance ${Math.round(c.performance.score * 100)} · Accessibility ${Math.round(c.accessibility.score * 100)} · Best Practices ${Math.round(c['best-practices'].score * 100)} · SEO ${Math.round(c.seo.score * 100)} · LCP ${a['largest-contentful-paint'].displayValue} · CLS ${a['cumulative-layout-shift'].displayValue} · TBT ${a['total-blocking-time'].displayValue}`);
  for (const [k, v] of Object.entries(r.lhr.audits)) if (v.score !== null && v.score < 0.9 && v.scoreDisplayMode !== 'informative' && v.scoreDisplayMode !== 'manual' && v.scoreDisplayMode !== 'notApplicable') console.log(`   - ${k}: ${v.score} ${v.displayValue || ''}`);
}
await chrome.kill(); s.close();
