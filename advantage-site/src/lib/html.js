// Tiny HTML helpers. No framework: pages are plain functions that return strings.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = (n) => '$' + Number(n).toLocaleString('en-US');
export const attrs = (o = {}) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`))
    .join(' ');
// Internal link that respects the preview base path (see build.mjs).
export const link = (ctx, path) => (ctx.base || '') + path;
