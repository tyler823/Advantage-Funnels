import { cfg, $ } from './util.js';
import { captureUtms, initAnalytics } from './tracking.js';
import { initForms } from './forms.js';
import { initModals, initTalkPagePrefill, initAccordion, initSticky, initVideo, initCalculator, initViewPlans, initCallTracking } from './ui.js';
import { initJoin } from './join.js';

// Safety net: if the old subdomain still serves this site, send people to the main address.
if (location.hostname === 'mrrestore.takeadvantage.app') location.replace('https://takeadvantage.app' + location.pathname);

captureUtms();
initModals();
initTalkPagePrefill();
initAccordion();
initSticky();
initVideo();
initCalculator();
initViewPlans();
initCallTracking();
initForms();
initJoin();
initAnalytics();
void cfg; void $;
