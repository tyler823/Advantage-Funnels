// "/join": the same navy sign-up section as the home page (#join), on its own page.
import { joinSection } from './home.js';
import { layout } from '../lib/layout.js';

export function joinPage(ctx) {
  const page = { path: '/join', title: 'Join the Advantage Program | Mr. Restore', description: 'Choose your Mr. Restore Advantage membership and get your DFW home on a restoration inspection schedule.', source: 'website' };
  return { page, html: layout(ctx, page, joinSection(ctx, { h1: true })) };
}
