export const cfg = JSON.parse(document.getElementById('adv-config').textContent);
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
export const path = (p) => (cfg.base || '') + p;
export const clean = (v) => String(v == null ? '' : v).trim();
export const slug = (v) => clean(v).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
export const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2));
export const money = (n) => '$' + Number(n).toLocaleString('en-US');
export const digits = (v) => clean(v).replace(/\D/g, '');
