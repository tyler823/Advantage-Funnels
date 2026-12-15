import { cfg, digits } from './util.js';
// Accepts "75034" or "75034-1234". Ranges come from src/config/service-area.js (placeholder list).
export function zip5(v) { const d = digits(v); return d.length >= 5 ? d.slice(0, 5) : ''; }
export function inServiceArea(v) {
  const z = zip5(v);
  if (!z) return false;
  const n = Number(z);
  return cfg.zips.some((e) => (Array.isArray(e) ? n >= Number(e[0]) && n <= Number(e[1]) : Number(e) === n));
}
