import { cfg, $, $$, path, clean, slug, uuid, digits } from './util.js';
import { inServiceArea, zip5 } from './zip.js';
import { getUtms, track } from './tracking.js';

const LABELS = { firstName: 'your first name', lastName: 'your last name', phone: 'your mobile phone number', email: 'your email', zip: 'a ZIP code', address: 'your service address', referrerName: 'your name', referrerEmail: 'your email', neighborFirstName: "your neighbor's first name", neighborContact: "your neighbor's email or phone" };

export const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
export const phoneOk = (v) => digits(v).length === 10 || (digits(v).length === 11 && digits(v)[0] === '1');

function setError(field, msg) {
  const wrap = field.closest('[data-field]'); if (!wrap) return;
  const err = $('.field-error', wrap); const ctl = $('input,select', wrap);
  err.textContent = msg || '';
  wrap.classList.toggle('has-error', Boolean(msg));
  if (ctl) { if (msg) ctl.setAttribute('aria-invalid', 'true'); else ctl.removeAttribute('aria-invalid'); }
}

// Returns an array of {el, msg} problems; shows inline errors.
export function validate(form, { outOfArea = false } = {}) {
  const problems = [];
  $$('[data-field]', form).forEach((wrap) => {
    const el = $('input,select', wrap); if (!el) return;
    const name = el.name; const required = el.required && !(outOfArea && name === 'phone');
    let msg = '';
    if (el.type === 'checkbox') { if (required && !el.checked) msg = name === 'consent' ? 'Please check this box so we can contact you.' : 'Please check this box to continue.'; }
    else {
      const v = clean(el.value);
      if (!v) { if (required) msg = `Enter ${LABELS[name] || 'this field'}.`; }
      else if (el.type === 'email' || name === 'referrerEmail') { if (!emailOk(v)) msg = 'Enter an email like name@example.com.'; }
      else if (name === 'phone') { if (!phoneOk(v)) msg = 'Enter a 10-digit phone number.'; }
      else if (name === 'zip') { if (zip5(v).length !== 5) msg = 'Enter a 5-digit ZIP code.'; }
      else if (name === 'neighborContact') { if (!emailOk(v) && !phoneOk(v)) msg = 'Enter an email or a 10-digit phone number.'; }
    }
    setError(el, msg);
    if (msg) problems.push({ el, msg });
  });
  return problems;
}

export function zipState(form) {
  const z = $('[name=zip]', form); if (!z) return { checked: false, inArea: true };
  const v = zip5(z.value);
  if (v.length !== 5) return { checked: false, inArea: true };
  return { checked: true, inArea: inServiceArea(v) };
}
function showZipNote(form) {
  const note = $('[data-zip-note]', form); if (!note) return zipState(form);
  const s = zipState(form);
  note.textContent = s.checked && !s.inArea ? cfg.outOfArea : '';
  return s;
}

export function tagList(extra, utms, source) {
  const t = [...extra];
  if (source) t.push('source_' + slug(source));
  Object.entries(utms).forEach(([k, v]) => { if (v) t.push(k + '_' + slug(v)); });
  return t;
}

export function commonFields(form, source) {
  const utms = getUtms();
  return {
    ...utms,
    source,
    page: location.pathname.replace(cfg.base || '', '') || '/',
    consent: form.querySelector('[name=consent]') ? { given: Boolean($('[name=consent]', form).checked), text: cfg.consentText, timestamp: new Date().toISOString() } : undefined,
    timestamp: new Date().toISOString(),
  };
}

export async function postWebhook(url, payload) {
  if (!url) throw new Error('no-webhook');
  const body = JSON.stringify(payload);
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    if (!r.ok) throw new Error('status-' + r.status);
    return 'ok';
  } catch (e) {
    if (String(e.message).startsWith('status-')) throw e;
    // Blocked by the browser (cross-origin)? Fall back to a "simple" request that needs no permission check.
    await fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body });
    return 'opaque';
  }
}

function status(form, msg, isError) { const s = $('[data-status]', form); if (s) { s.textContent = msg || ''; s.classList.toggle('is-error', Boolean(isError)); } }

const THANKS = { talk: '/thank-you-talk', waitlist: '/thank-you-waitlist' };

function buildPayload(form, kind) {
  const f = (n) => clean(($(`[name=${n}]`, form) || {}).value);
  const zs = zipState(form);
  const source = f('source') || 'website';
  const utms = getUtms();
  const eventId = uuid();
  const base = { ...commonFields(form, source), eventId, inServiceArea: zs.inArea, zip: zip5(f('zip')) };
  if (kind === 'talk') {
    const interest = f('interest') || f('plan') || 'not_sure';
    const plan = f('plan') || interest;
    return { ...base, formName: 'advantage_talk', firstName: f('firstName'), phone: digits(f('phone')), email: f('email'), planInterest: plan,
      tags: tagList([zs.inArea ? 'advantage_lead' : 'advantage_out_of_area', 'plan_' + slug(plan)], utms, source) };
  }
  if (kind === 'waitlist') {
    const past = Boolean(($('[name=pastCustomer]', form) || {}).checked);
    return { ...base, formName: 'advantage_waitlist', firstName: f('firstName'), phone: digits(f('phone')), email: f('email'), pastCustomer: past,
      tags: tagList(['advantage_waitlist', ...(zs.inArea ? [] : ['advantage_out_of_area']), ...(past ? ['past_customer'] : [])], utms, source) };
  }
  // refer
  const nc = f('neighborContact');
  return { ...base, consent: undefined, formName: 'advantage_refer', referrerName: f('referrerName'), referrerEmail: f('referrerEmail'), neighborFirstName: f('neighborFirstName'),
    neighborEmail: emailOk(nc) ? nc : '', neighborPhone: emailOk(nc) ? '' : digits(nc), neighborAgreedToContact: Boolean(($('[name=neighborAgreed]', form) || {}).checked),
    tags: tagList(['advantage_referral', ...(zs.inArea ? [] : ['advantage_out_of_area'])], utms, 'referral') };
}

export function initForms() {
  $$('form[data-form="talk"],form[data-form="waitlist"],form[data-form="refer"]').forEach((form) => {
    const kind = form.dataset.form;
    form._t0 = Date.now();
    const zip = $('[name=zip]', form);
    if (zip) { zip.addEventListener('blur', () => showZipNote(form)); zip.addEventListener('input', () => { if (zip5(zip.value).length === 5) showZipNote(form); else $('[data-zip-note]', form).textContent = ''; }); }
    $$('input,select', form).forEach((el) => el.addEventListener('input', () => { if (el.closest('[data-field]')?.classList.contains('has-error')) setError(el, ''); }));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form._busy) return;
      const zs = showZipNote(form);
      const problems = validate(form, { outOfArea: zs.checked && !zs.inArea });
      if (problems.length) { status(form, 'Please fix the highlighted fields.', true); problems[0].el.focus(); return; }
      // Spam check: a filled hidden field, or a form sent faster than a person could fill it.
      const hp = $('[name=company_website]', form);
      if (hp && hp.value) { location.href = path(THANKS[kind] || '/'); return; }
      if ((Date.now() - form._t0) / 1000 < cfg.minSeconds) { status(form, 'Please take a moment to review your details, then press the button again.', true); return; }
      form._busy = true;
      const btn = $('button[type=submit]', form); const label = btn.textContent; btn.disabled = true; btn.textContent = 'Sending…'; status(form, '');
      const payload = buildPayload(form, kind);
      try {
        await postWebhook(cfg.webhooks[kind], payload);
      } catch (err) {
        form._busy = false; btn.disabled = false; btn.textContent = label;
        status(form, `We couldn't send that. Please try again, or call ${cfg.phone}.`, true);
        return;
      }
      if (kind === 'talk') track('lead_talk', { source: payload.source, plan_interest: payload.planInterest }, payload.eventId);
      if (kind === 'waitlist') track('lead_waitlist', { source: payload.source, past_customer: payload.pastCustomer }, payload.eventId);
      if (kind === 'refer') {
        form.outerHTML = `<div role="status" tabindex="-1" id="refer-done"><h2 style="font-size:var(--fs-2)">Thank you.</h2><p>We'll reach out to your neighbor. We only contact people who agreed to hear from us.</p></div>`;
        const d = document.getElementById('refer-done'); if (d) d.focus();
        return;
      }
      setTimeout(() => { location.href = path(THANKS[kind]); }, 350);
    });
  });
}
