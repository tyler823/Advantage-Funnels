// The sign-up form (home #join section and /join page): plan cards + details, then the GoHighLevel webhook, then the payment link.
import { cfg, $, $$, path, clean, digits, uuid } from './util.js';
import { validate, zipState, tagList, commonFields, status } from './forms.js';
import { zip5 } from './zip.js';
import { getUtms, track, flushNow } from './tracking.js';
import { planInfo, sendWithTimeout, goToCheckout } from './payment.js';

const PLANS = ['advantage', 'home_manager'];

export function selectPlan(plan) {
  if (!PLANS.includes(plan)) return;
  const r = $(`#join-form input[name=plan][value=${plan}]`);
  if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
}

export function initJoin() {
  const form = $('#join-form'); if (!form) return;
  form._t0 = Date.now();
  const q = new URLSearchParams(location.search).get('plan');
  if (q) selectPlan(q);
  // Buttons and links with data-plan (the plan cards) pick the matching card, then scroll to #join like any link.
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-plan]'); if (t) selectPlan(t.dataset.plan); });

  const z = $('[name=zip]', form); const note = $('[data-zip-note]', form);
  const check = () => { const s = zipState(form); note.textContent = s.checked && !s.inArea ? cfg.outOfArea : ''; return s; };
  z.addEventListener('blur', check);
  z.addEventListener('input', () => { if (zip5(z.value).length === 5) check(); else note.textContent = ''; });
  $$('input,select', form).forEach((el) => el.addEventListener('input', () => {
    const w = el.closest('[data-field]');
    if (w && w.classList.contains('has-error')) { const er = $('.field-error', w); if (er) er.textContent = ''; w.classList.remove('has-error'); el.removeAttribute('aria-invalid'); }
  }));

  const btn = $('button[type=submit]', form); const label = btn.textContent;
  const reset = () => { form._busy = false; btn.disabled = false; btn.textContent = label; };
  window.addEventListener('pageshow', (e) => { if (e.persisted) reset(); }); // back from checkout with the Back button

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form._busy) return;
    const s = check();
    const outOfArea = s.checked && !s.inArea;
    const problems = validate(form, { outOfArea });
    if (problems.length) { status(form, 'Please fix the highlighted fields.', true); problems[0].el.focus(); return; }
    if ($('[name=company_website]', form).value) { location.href = path('/'); return; } // hidden field filled in: a bot
    if ((Date.now() - form._t0) / 1000 < cfg.minSeconds) { status(form, 'Please take a moment to review your details, then press the button again.', true); return; }
    form._busy = true; btn.disabled = true; status(form, '');

    const g = (n) => clean(($(`[name=${n}]`, form) || {}).value);
    const plan = ($('input[name=plan]:checked', form) || {}).value || 'advantage';
    const info = planInfo(plan);
    const utms = getUtms();
    const source = document.body.dataset.source || 'website';
    const eventId = uuid();
    const past = Boolean(($('[name=pastCustomer]', form) || {}).checked);
    const payload = {
      ...commonFields(form, source), eventId,
      formName: 'advantage_join', plan, planInterest: plan, price: info.price, billing: info.billing,
      firstName: g('firstName'), lastName: g('lastName'), email: g('email'), phone: digits(g('phone')), address: g('address'), zip: zip5(g('zip')),
      inServiceArea: !outOfArea, pastCustomer: past,
    };
    const extra = past ? ['past_customer'] : [];

    if (outOfArea) { // never sent to checkout: the lead goes to GoHighLevel and the visitor sees the out-of-area message
      payload.tags = tagList(['advantage_out_of_area', 'plan_' + plan, ...extra], utms, source);
      btn.textContent = 'Sending…';
      const r = await sendWithTimeout(cfg.webhooks.join, payload);
      reset();
      if (r.ok) status(form, "Thanks. We've saved your details and will be in touch if that changes.");
      else status(form, `We couldn't send that. Please try again, or call ${cfg.phone}.`, true);
      return;
    }

    payload.tags = tagList(['advantage_join_started', 'plan_' + plan, ...extra], utms, source);
    btn.textContent = 'Taking you to checkout…';
    track('begin_checkout', { plan, value: info.price, currency: 'USD' }, eventId);
    const r = await sendWithTimeout(cfg.webhooks.join, payload);
    if (!r.ok) {
      try { console.warn('The GoHighLevel webhook did not confirm (' + r.reason + '). Continuing to checkout.'); } catch (_) { /* ignore */ }
      track('checkout_webhook_failed', { plan, reason: r.reason });
    }
    flushNow(); // send any waiting analytics events before the page changes
    if (!goToCheckout(plan)) { reset(); status(form, `We couldn't open checkout. Please call ${cfg.phone} and we'll finish signing you up.`, true); }
  });
}
