// Part 9.1: scan the built site (HTML, meta, alt text, JSON-LD, JavaScript) and the source for banned words and claims.
// Usage: node tests/compliance.mjs <dir> [<dir> ...]
import fs from 'node:fs';
import path from 'node:path';

const BANNED = [
  ['deductible', /deductible/i], ['coverage/covered', /\bcover(age|ed)\b/i], ['policy', /\bpolic(y|ies)\b/i], ['premium', /\bpremium\b/i],
  ['warranty', /warrant(y|ies)/i], ['guarantee', /guarantee/i], ['protected/protection', /\bprotect(ed|ion|s|ing)?\b/i], ['pay nothing', /pay nothing/i],
  ['zero out-of-pocket', /zero out-of-pocket|out of pocket/i], ['mold', /\bmold\b/i], ['remediation', /remediat/i], ['unlimited', /unlimited/i],
  ['response-time promise', /\b\d+[- ]?minute|within the hour|within an hour|within 24 hours|\bwithin \d+ (minutes|hours)/i],
  ['Best of Denton County', /best of denton/i], ['4.9 stars', /4\.9\s*(stars?|\/)/i], ['1,000+ reviews', /1,000\+|1000\+/], ['60+ years', /60\+\s*years|sixty years/i],
  ['Oklahoma/Amarillo/Panhandle', /oklahoma|amarillo|panhandle|\bOKC\b/i], ['discount/promo (only as a "no")', /promo code|coupon/i],
  ['review/testimonial', /testimonial|\bstar rating|★/i], ['insurance (unapproved use)', /insurance/i],
];
// Approved uses: these exact phrases are removed before searching.
const ALLOWED = [
  /Advantage is not insurance( or a home warranty)?/gi, /Is this insurance\?/gi, /Keep your homeowners insurance/gi, /insurance claim job/gi,
  /doesn\\'t replace your homeowners insurance/gi, /doesn&#39;t replace your homeowners insurance|doesn't replace your homeowners insurance/gi,
  /How does credit work with my insurance\?/gi, /bill the insurance company/gi, /not a home warranty/gi,
  /Is this a home inspection or a home warranty\?/gi, /It&#39;s not a real estate inspection/gi, /No\. It doesn/gi,
  /Neither\. It/gi, /not insurance/gi, /Not insurance/g,
  /,"Home warranty"/g,
  // Headline copy supplied for the redesign (approved wording, used exactly):
  /What we(&#39;|')re protecting you from/gi, /Real protection\./g,
];
// "no discounts or promo codes" is a required statement on /join, so promo is allowed only there.
const SKIP_DIRS = new Set(['node_modules', '.git', 'tests', 'deploy']);
const EXT = new Set(['.html', '.js', '.css', '.svg', '.xml', '.txt', '.json', '.mjs']);

function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (EXT.has(path.extname(e.name))) out.push(p);
  }
  return out;
}

let hits = 0;
for (const dir of process.argv.slice(2)) {
  const files = walk(path.resolve(dir));
  for (const f of files) {
    let text = fs.readFileSync(f, 'utf8');
    for (const a of ALLOWED) text = text.replace(a, ' ');
    for (const [name, re] of BANNED) {
      if (/promo/.test(name) && /join/.test(f)) continue;
      if (name.startsWith('review') && /[\\/]src[\\/]/.test(f)) continue; // the commented-out quote component lives in source on purpose
      const lines = text.split('\n');
      lines.forEach((ln, i) => {
        const m = ln.match(re);
        if (m) { hits++; const at = ln.indexOf(m[0]); console.log(`HIT [${name}] ${path.relative(process.cwd(), f)}:${i + 1}: …${ln.slice(Math.max(0, at - 50), at + 60).replace(/\s+/g, ' ')}…`); }
      });
    }
  }
  console.log(`scanned ${files.length} files in ${dir}`);
}
console.log(hits ? `\n${hits} hit(s) to review` : '\nNo banned words or claims found.');
process.exit(hits ? 1 : 0);
