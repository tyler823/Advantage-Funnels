import { $, $$ } from './util.js';
import { track } from './tracking.js';

// Mobile menu drawer: button toggles it, Escape and any link close it.
export function initMenu() {
  const btn = $('[data-menu]'); const drawer = $('[data-drawer]'); if (!btn || !drawer) return;
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    drawer.hidden = !open;
    document.documentElement.classList.toggle('menu-open', open);
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  drawer.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
  window.matchMedia('(min-width:900px)').addEventListener('change', (m) => { if (m.matches) set(false); });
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

// Lite video: only a poster and a play button load with the page. The Vimeo player is added after the click.
export function initVideo() {
  $$('[data-video]').forEach((box) => {
    const btn = $('[data-video-play]', box); if (!btn) return;
    btn.addEventListener('click', () => {
      const src = box.dataset.videoSrc;
      const f = document.createElement('iframe');
      f.src = src + (src.includes('?') ? '&' : '?') + 'autoplay=1';
      f.title = box.dataset.videoTitle || 'Video';
      f.allow = 'autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media';
      f.setAttribute('allowfullscreen', '');
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      box.replaceChildren(f); // the poster and button are removed; the player is only requested now
      f.focus();
      track('video_play', { video_id: box.dataset.videoId });
    });
  });
}

export function initViewPlans() {
  const el = $('[data-view-plans]'); if (!el || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { track('view_plans'); io.disconnect(); } }, { threshold: 0.3 });
  io.observe(el);
}

export function initCallTracking() {
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="tel:"]'); if (a) track('click_call'); });
}
