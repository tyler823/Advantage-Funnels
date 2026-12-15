// FAQ copy, exactly as supplied. Items with liveOnly:true are hidden while OFFER_LIVE is false.
// Numbers in the live-only items come from the offer config so they can never drift.
import { TIERS } from '../config/offer.js';
import { money } from '../lib/html.js';

const A = TIERS.advantage;
const H = TIERS.homeManager;

export const FAQ = [
  { q: 'What is the Advantage Program?', a: 'A membership for DFW homeowners. A Mr. Restore restoration pro inspects your home on a schedule, and every dollar you pay builds restoration credit you can use when something goes wrong.' },
  { liveOnly: true, q: "What's the difference between Advantage and Home Manager?", a: `Advantage is ${money(A.monthly)} a month with ${A.inspectionsPerYear} inspections a year. Home Manager is ${money(H.yearly)} a year, or ${money(H.monthly)} a month, with ${H.inspectionsPerYear} inspections a year. It also adds top priority, a direct line to our co-founder Clint Junell, and one-call home maintenance: we arrange the plumber, HVAC tech or other trade for you.` },
  { liveOnly: true, q: 'Where does my money go?', a: `Every dollar becomes restoration credit on your account. Pay ${money(A.monthly)}, and ${money(A.monthly)} is added.` },
  { q: 'What can I use credit on?', a: 'Any restoration work Mr. Restore does: water, fire and storm damage, contents cleaning and storage, repairs and reconstruction. You can use it on an insurance claim job or a job you pay for yourself.' },
  { q: 'Can I use credit for plumbing, HVAC or other repairs?', a: 'No. Credit is for restoration work only. Home Manager members can call us to arrange those trades, but credit doesn\'t pay for them.' },
  { q: 'How does credit work with my insurance?', a: 'If you have a claim and we do the work, your credit goes toward your share of the restoration bill. Whatever you don\'t use stays on your account. We work for the property owner and bill the insurance company.' },
  { q: 'Do I have to wait before I can use my credit?', a: 'No. You can use whatever credit you\'ve paid in, starting from your first payment.' },
  { q: 'Does my credit expire?', a: 'No. It keeps growing as long as you\'re a member.' },
  { q: 'What happens if I cancel?', a: 'You can cancel Advantage anytime. Home Manager is an annual membership, so you can cancel at the end of your 12-month term. Your restoration credit ends when your membership does. Credit has no cash value and isn\'t refundable.' },
  { q: 'What if I move?', a: 'Your credit moves with you to a new home in our service area. Let us know you\'re moving and we\'ll inspect the new place.' },
  { q: 'What happens during an inspection?', a: 'A restoration pro spends about two hours walking your home and checking the spots where water, fire and storm damage usually start. We use thermal imaging where it helps. You get a written report with photos, what needs attention and which trade to call. Next visit, we check that it got fixed.' },
  { q: 'Is this a home inspection or a home warranty?', a: 'Neither. It\'s not a real estate inspection, and it doesn\'t repair or replace appliances. It\'s regular restoration check-ups plus credit you build for the day you need us.' },
  { q: 'Is this insurance?', a: 'No. It doesn\'t replace your homeowners insurance. It\'s a membership that builds credit for restoration work with Mr. Restore.' },
  { q: 'What does priority response mean?', a: 'When you call with damage, members go ahead of non-members in our schedule, and Home Manager members go first.' },
  { q: 'Who is eligible?', a: 'Owners of single-family homes in the Dallas–Fort Worth Metroplex.' },
  { liveOnly: true, q: 'Can I get a discount?', a: 'No. Every dollar you pay becomes credit, so prices are the same for everyone, including for paying a year up front.' },
];

export const visibleFaq = (live) => FAQ.filter((f) => live || !f.liveOnly);
export const faqSchema = (live) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: visibleFaq(live).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
