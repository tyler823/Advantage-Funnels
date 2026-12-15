import { captureUtms, initAnalytics } from './tracking.js';
import { initForms } from './forms.js';
import { initMenu, initTalkPagePrefill, initAccordion, initVideo, initViewPlans, initCallTracking } from './ui.js';
import { initJoin } from './join.js';
import './payment.js';

// Safety net: if the old subdomain still serves this site, send people to the main address.
if (location.hostname === 'mrrestore.takeadvantage.app') location.replace('https://takeadvantage.app' + location.pathname);

captureUtms();
initMenu();
initTalkPagePrefill();
initAccordion();
initVideo();
initViewPlans();
initCallTracking();
initForms();
initJoin();
initAnalytics();
