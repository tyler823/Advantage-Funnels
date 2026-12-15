// ============================================================================
// THE OFFER: single source of truth.
// Every price, credit figure, inspection count, phone number and email on the
// site comes from this file. Never type those numbers anywhere else.
// ============================================================================

// Turn the offer on by changing this to true (see docs/advantage/launch-checklist.md).
// While false: no prices, no credit numbers and no checkout appear anywhere,
// and every "Join" button becomes "Get notified".
export const OFFER_LIVE = false;

export const BRAND = {
  programName: 'Mr. Restore Advantage Program',
  company: 'Mr. Restore',
  legalName: 'Core Group Restoration, Inc.',
  phoneDisplay: '877-631-7576',
  phoneHref: 'tel:+18776317576',
  email: 'info@mrrestore.com',
  mainSite: 'https://mrrestore.com',
  serviceAreaShort: 'Dallas–Fort Worth',
  serviceAreaLong: 'the Dallas–Fort Worth Metroplex',
  founded: 2008,
  year: 2027,
  // PLACEHOLDER: Tyler to supply the Texas license information.
  licenseText: '[Texas license information to come]',
};

export const TIERS = {
  advantage: {
    id: 'advantage',
    name: 'Advantage',
    monthly: 99,
    creditPerYear: 99 * 12, // every dollar becomes credit
    inspectionsPerYear: 2,
    commitment: 'Month to month, cancel anytime',
  },
  homeManager: {
    id: 'home_manager',
    name: 'Advantage Home Manager',
    yearly: 3000,
    monthly: 250, // 12-month membership; same total, no discount
    termMonths: 12,
    creditPerYear: 3000,
    inspectionsPerYear: 4,
    commitment: '12-month membership',
  },
};

// Guard: the credit rule is "every dollar paid becomes credit".
if (TIERS.advantage.creditPerYear !== TIERS.advantage.monthly * 12) throw new Error('Advantage credit must equal 12 x monthly price');
if (TIERS.homeManager.creditPerYear !== TIERS.homeManager.yearly) throw new Error('Home Manager credit must equal the yearly price');
if (TIERS.homeManager.monthly * TIERS.homeManager.termMonths !== TIERS.homeManager.yearly) throw new Error('Home Manager monthly x 12 must equal the yearly price (no discount)');

// Videos. Leave blank until a real file is supplied; the slot then shows "coming soon".
// Can also be set at build time with VIDEO_INSPECTION_URL / VIDEO_HOME_MANAGER_URL.
export const VIDEOS = {
  inspection: { id: 'inspection_walkthrough', src: '', poster: '/img/poster-inspection.svg' },
  homeManager: { id: 'home_manager_clint', src: '', poster: '/img/poster-home-manager.svg' },
};

// Copy that differs between the three landing-page versions.
export const LANDING_VARIANTS = {
  main: { path: '/', source: 'website', h1: 'Every dollar you pay comes back to you as restoration credit.' },
  welcome: { path: '/welcome', source: 'past_customer', title: 'Welcome back | Mr. Restore Advantage Program', description: 'For past Mr. Restore customers: set money aside as restoration credit and have a restoration pro inspect your DFW home on a schedule.', h1: "You've been through it once. Next time starts with money set aside." },
  newHome: { path: '/new-home', source: 'new_mover', title: 'New homeowner? | Mr. Restore Advantage Program', description: 'New to your DFW home? A Mr. Restore restoration pro inspects it on a schedule and shows you what needs attention.', h1: 'New house. Learn its weak spots before they find you.' },
};

export const FORM_RULES = {
  minSecondsToSubmit: 3, // faster than this is treated as a bot
  outOfAreaMessage:
    'Advantage is currently available in the Dallas–Fort Worth area. Leave your email and we\'ll let you know if that changes.',
  consentTalk:
    'I agree to be contacted by Mr. Restore by phone, text and email about the Advantage Program. Message and data rates may apply. Reply STOP to opt out.',
  utmDays: 90,
};
