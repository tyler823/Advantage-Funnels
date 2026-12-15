// Every redirect, in one place. build.mjs turns this into Netlify/Cloudflare, Apache and Vercel formats,
// and docs/advantage/redirects.md lists them in plain language.
// NOTE: nothing here touches retail.takeadvantage.app (the commercial funnel).

export const OLD_HOST = 'mrrestore.takeadvantage.app';
export const NEW_ORIGIN = 'https://takeadvantage.app';

// Pages that exist on the new site. The old subdomain keeps these paths.
export const LIVE_PATHS = ['/home-manager', '/join', '/talk', '/welcome', '/new-home', '/refer', '/terms', '/privacy'];

// [from, to, note]
export const PATH_REDIRECTS = [
  // The two retired residential funnels and their videos (the old fear-led page must not be reachable).
  ['/fear-funnel-one', '/', 'Retired fear-led funnel'],
  ['/fear-funnel-one/*', '/', 'Retired fear-led funnel and its files'],
  ['/advantage-funnel-two', '/', 'Retired credit-math funnel'],
  ['/advantage-funnel-two/*', '/', 'Retired credit-math funnel and its files'],
  ['/archive', '/', 'Archive folder is never public'],
  ['/archive/*', '/', 'Archive folder is never public'],
  ['/Funnel_Video.mp4', '/', 'Old video'],
  ['/badFunnel_Video.mp4', '/', 'Old fear-led video'],
  ['/fear', '/', 'Likely old shortcut'],
  ['/funnel-1', '/', 'Likely old shortcut'],
  ['/funnel-2', '/', 'Likely old shortcut'],
  ['/credit-math', '/', 'Likely old shortcut'],
  // The waitlist is over: the offer is live
  ['/thank-you-waitlist', '/', 'Waitlist retired, offer is live'],
  // Old plan and section pages
  ['/plans', '/', 'Old plans section'],
  ['/pricing', '/', 'Old plans section'],
  ['/plan', '/', 'Old plans section'],
  ['/essential', '/', 'Old Essential tier'],
  ['/advanced', '/', 'Old Advanced tier'],
  ['/elite', '/', 'Old Elite tier'],
  ['/calculator', '/', 'Old calculator section'],
  ['/credit', '/', 'Old credit section'],
  ['/faq', '/', 'Old FAQ section'],
  ['/enroll', '/join', 'Old enroll step'],
  ['/signup', '/join', 'Old enroll step'],
  ['/sign-up', '/join', 'Old enroll step'],
  ['/activate', '/join', 'Old enroll step'],
  ['/membership', '/join', 'Old enroll step'],
  ['/concierge', '/home-manager', 'Closest new page'],
  ['/home-management', '/home-manager', 'Closest new page'],
  ['/referral', '/refer', 'Likely old shortcut'],
  ['/contact', '/talk', 'Likely old shortcut'],
  ['/contact-us', '/talk', 'Likely old shortcut'],
  ['/thank-you', '/thank-you-talk', 'Likely old shortcut'],
  ['/thanks', '/thank-you-talk', 'Likely old shortcut'],
];
