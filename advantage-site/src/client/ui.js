import { cfg, $, $$, path, money } from './util.js';
import { track } from './tracking.js';

export function initModals() {
  const dialogs = {};
  $$('dialog[data-modal]').forEach((d) => {
    dialogs[d.dataset.modal] = d;
    $('[data-close]', d).addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); // click on the dark backdrop
  });
  const open = (name, plan) => {
    const d = dialogs[name];
    if (!d || typeof d.showModal !== 'function') return false;
    const form = $('form', d);
    if (form) { form._t0 = Date.now(); if (plan) { const p = $('[name=plan]', form); const i = $('[name=interest]', form); if (p) p.value = plan; if (i) i.value = plan; } }
    d.showModal();
    const first = $('input:not([type=hidden]):not([tabindex="-1"]),select', d); if (first) first.focus();
    return true;
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open]'); if (!t) return;
    const name = t.dataset.open;
    if (open(name, t.dataset.plan)) { e.preventDefault(); return; }
    if (name === 'waitlist') { e.preventDefault(); location.href = path('/join'); } // very old browsers
  });
}

export function initTalkPagePrefill() {
  const q = new URLSearchParams(location.search).get('plan');
  if (!q) return;
  $$('form[data-form="talk"]').forEach((f) => { const p = $('[name=plan]', f); const i = $('[name=interest]', f); if (p && !p.value) p.value = q; if (i && [...i.options].some((o) => o.value === q)) i.value = q; });
}

export function initAccordion() {
  $$('[data-accordion] .acc-btn').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', String(!open));
    document.getElementById(b.getAttribute('aria-controls')).hidden = open;
  }));
}

export function initSticky() {
  const bar = $('[data-sticky-bar]'); const hero = $('[data-hero]') || $('main > section');
  if (!bar || !hero || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([en]) => {
    const show = !en.isIntersecting && en.boundingClientRect.bottom < 0;
    bar.classList.toggle('is-visible', show);
    document.body.classList.toggle('has-sticky', show);
  }).observe(hero);
}

export function initVideo() {
  $$('[data-video]').forEach((box) => {
    const btn = $('[data-video-play]', box); if (!btn) return;
    btn.addEventListener('click', () => {
      const v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'auto'; v.src = box.dataset.videoSrc;
      v.setAttribute('aria-label', btn.getAttribute('aria-label').replace('Play video: ', ''));
      box.replaceChildren(v); // the poster and button are removed; the file is only requested now
      v.play().catch(() => {});
      v.focus();
      track('video_play', { video_id: box.dataset.videoId });
    });
  });
}

export function initCalculator() {
  const root = $('[data-calculator]'); if (!root || !cfg.tiers) return;
  const slider = $('#calc-months', root); const num = $('#calc-number', root); const cap = $('#calc-caption', root); const val = $('#calc-months-val', root);
  let used = false;
  const update = (fromUser) => {
    const plan = $('input[name=calc-plan]:checked', root).value;
    const months = Number(slider.value);
    const monthly = cfg.tiers[plan].monthly;
    num.textContent = money(monthly * months);
    cap.textContent = `in restoration credit after ${months} ${months === 1 ? 'month' : 'months'}`;
    val.textContent = months;
    if (fromUser && !used) {
      used = true;
      try { if (sessionStorage.getItem('adv_calc')) return; sessionStorage.setItem('adv_calc', '1'); } catch (e) {}
      track('calculator_used', { plan });
    }
  };
  slider.addEventListener('input', () => update(true));
  $$('input[name=calc-plan]', root).forEach((r) => r.addEventListener('change', () => update(true)));
}

export function initViewPlans() {
  const el = $('[data-view-plans]'); if (!el || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { track('view_plans'); io.disconnect(); } }, { threshold: 0.3 });
  io.observe(el);
}

export function initCallTracking() {
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="tel:"]'); if (a) track('click_call'); });
}
