import { cfg, $, $$, path, clean, digits } from './util.js';
import { validate, zipState } from './forms.js';
import { zip5 } from './zip.js';
import { track } from './tracking.js';
import { PLAN_INFO, provider } from './payment.js';

export function initJoin() {
  const root = $('[data-join]'); if (!root) return;
  const panels = $$('[data-panel]', root); const dots = $$('[data-step-dot]', root);
  const t0 = Date.now(); let began = false; let details = {};
  const q = new URLSearchParams(location.search).get('plan');
  const initial = q === 'home_manager' ? 'home_manager_monthly' : q === 'advantage' ? 'advantage' : null;
  if (initial) { const r = $(`input[name=plan][value=${initial}]`, root); if (r) r.checked = true; }
  const selected = () => $('input[name=plan]:checked', root).value;
  const show = (n) => {
    panels.forEach((p) => { p.hidden = p.dataset.panel !== String(n); });
    dots.forEach((d) => { const i = Number(d.dataset.stepDot); d.classList.toggle('is-current', i === Math.min(n, 3)); d.classList.toggle('is-done', i < n); });
    if (n === 3) $$('[data-summary]', root).forEach((s) => { s.hidden = s.dataset.summary !== selected(); });
    const h = n === 4 ? $('[data-panel="4"]', root) : $('h1', root); if (h) { h.tabIndex = -1; h.focus(); }
  };
  $$('[data-next]', root).forEach((b) => b.addEventListener('click', () => {
    const to = Number(b.dataset.next);
    if (to === 2 && !began) { began = true; track('begin_join', { plan: PLAN_INFO[selected()].tier, billing: PLAN_INFO[selected()].billing }); }
    show(to);
  }));
  const f2 = $('#join-details', root);
  const z = $('[name=zip]', f2); const note = $('[data-zip-note]', f2);
  const check = () => { const s = zipState(f2); note.textContent = s.checked && !s.inArea ? cfg.outOfArea : ''; return s; };
  z.addEventListener('blur', check);
  f2.addEventListener('submit', (e) => {
    e.preventDefault();
    const s = check();
    const problems = validate(f2, { outOfArea: false });
    if (problems.length) { problems[0].el.focus(); return; }
    if (s.checked && !s.inArea) { z.focus(); return; } // not available outside the service area
    const g = (n) => clean($(`[name=${n}]`, f2).value);
    details = { firstName: g('firstName'), lastName: g('lastName'), email: g('email'), phone: digits(g('phone')), address: g('address'), zip: zip5(g('zip')) };
    if ($('[name=company_website]', f2).value || Date.now() - t0 < cfg.minSeconds * 1000) { show(4); return; }
    track('join_details', { plan: PLAN_INFO[selected()].tier });
    show(3);
  });
  const f3 = $('#join-review', root);
  f3.addEventListener('submit', async (e) => {
    e.preventDefault();
    const problems = validate(f3); if (problems.length) { problems[0].el.focus(); return; }
    const btn = $('button[type=submit]', f3); const label = btn.textContent; btn.disabled = true; btn.textContent = 'One moment…';
    try {
      await provider().start(details, selected());
      show(4);
    } catch (err) {
      btn.disabled = false; btn.textContent = label;
      const s = $('[data-status]', f3); s.textContent = `We couldn't finish that. Please try again, or call ${cfg.phone}.`; s.classList.add('is-error');
    }
  });
}
