// ============================================================================
// THE OFFER: single source of truth.
// Every price, credit figure, inspection count, phone number and email on the
// site comes from this file. Never type those numbers anywhere else.
// ============================================================================

// The offer is live. Sign-up goes to the GoHighLevel payment links below.
// Emergency switch: set to false to hide the sign-up form and send visitors to the
// "Talk to us" page instead (prices stay visible, nobody is sent to checkout).
export const OFFER_LIVE = true;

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
  // Texas license text for the footer. Leave empty until the real text is supplied: the footer line only shows when this is filled in.
  licenseText: '',
};

export const TIERS = {
  advantage: {
    id: 'advantage',
    name: 'Advantage',
    monthly: 99,
    billing: 'monthly',
    creditPerYear: 99 * 12, // every dollar becomes credit
    inspectionsPerYear: 2,
    commitment: 'Month to month',
  },
  homeManager: {
    id: 'home_manager',
    name: 'Advantage Home Manager',
    yearly: 3000, // paid yearly only: there is no monthly option
    billing: 'yearly',
    termMonths: 12,
    creditPerYear: 3000,
    inspectionsPerYear: 4,
    commitment: 'Paid once a year',
  },
};

// Guard: the credit rule is "every dollar paid becomes credit".
if (TIERS.advantage.creditPerYear !== TIERS.advantage.monthly * 12) throw new Error('Advantage credit must equal 12 x monthly price');
if (TIERS.homeManager.creditPerYear !== TIERS.homeManager.yearly) throw new Error('Home Manager credit must equal the yearly price');
if ('monthly' in TIERS.homeManager) throw new Error('Home Manager is paid yearly only: remove any monthly price');

// GoHighLevel payment links. Visitors are sent here after the sign-up form.
// Override at build time with PAYMENT_LINK_ADVANTAGE / PAYMENT_LINK_HOME_MANAGER.
export const PAYMENT_PROVIDER = 'ghl_payment_link';
export const PAYMENT_LINKS = {
  advantage: process.env.PAYMENT_LINK_ADVANTAGE || 'https://links.stratoscrm.io/payment-link/6b216049a0430165313ae7f8',
  home_manager: process.env.PAYMENT_LINK_HOME_MANAGER || 'https://links.stratoscrm.io/payment-link/6b2160782904a980b888832a',
};

// Founder quote shown in the "Meet the founder" section. Leave empty and no quote block is shown.
export const CLINT_QUOTE = '';

// Videos. Vimeo player URL; override at build time with VIDEO_DAMAGE_URL.
// The inspection and Home Manager slots stay empty: their sections are hidden until a file is supplied
// (VIDEO_INSPECTION_URL / VIDEO_HOME_MANAGER_URL).
export const VIDEOS = {
  damage: { id: 'damage_story', src: process.env.VIDEO_DAMAGE_URL || 'https://player.vimeo.com/video/1170335388?h=fb8ec62380&title=0&byline=0&portrait=0', poster: '/img/poster-damage.webp' },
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
