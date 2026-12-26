// The call to action at the end of each Hometown Brief post (Dec 26, 2026).
// Set `cta: "broker-desk"` (or another key below) in the post's frontmatter.
// A post with no cta shows the "Run the Numbers" box.
// Do not post Broker Support Desk rates: they are quoted by phone.

export const POST_CTA_KEYS = [
  'broker-desk',
  'signature',
  'listing-launch',
  'lamp',
  'nest',
  'farbar-calculator',
  'short-sale',
  'fit-call',
  'numbers',
] as const;

export type PostCtaKey = (typeof POST_CTA_KEYS)[number];

export interface PostCta {
  eyebrow: string;
  heading: string;
  body: string;
  button: string;
  href: string;
}

export const POST_CTAS: Record<PostCtaKey, PostCta> = {
  'broker-desk': {
    eyebrow: 'For Florida brokers',
    heading: 'Could your files pass an audit tomorrow?',
    body: 'We check your agents’ files for missing papers, signatures and initials. Your agent fixes them. You keep the final say. Call for a quote: (954) 377-8330.',
    button: 'See how it works',
    href: '/broker-support-desk/',
  },
  signature: {
    eyebrow: 'The Hometown Signature',
    heading: 'Want this handled on your next contract?',
    body: 'HTC tracks the dates, the documents and the follow-up from contract to close. You lead the client. $495 per closed side, paid at closing.',
    button: 'See what’s included',
    href: '/pricing/#contract-to-close',
  },
  'listing-launch': {
    eyebrow: 'Listing Launch',
    heading: 'Start your next listing with a clean file.',
    body: 'HTC prepares the listing paperwork and disclosures, and drafts your MLS input. You stay with your seller. From $125 per listing.',
    button: 'See Listing Launch',
    href: '/listing-coordination/',
  },
  lamp: {
    eyebrow: 'L.A.M.P. weekly seller reports',
    heading: 'Give your seller an update every week.',
    body: 'We monitor the activity. You lead the strategy. HTC prepares the weekly report and you approve it. $99 per active listing for 4 weekly reports.',
    button: 'See L.A.M.P.',
    href: '/lamp/',
  },
  nest: {
    eyebrow: 'N.E.S.T. post-closing care',
    heading: 'Stay in touch after closing, without the work.',
    body: 'HTC sends personal touches in your name through the first year after closing. $29 per closing.',
    button: 'See N.E.S.T.',
    href: '/nest/',
  },
  'farbar-calculator': {
    eyebrow: 'Free, no sign-on',
    heading: 'Count your deadlines in seconds.',
    body: 'Enter your dates in our free FAR/BAR timeline calculator. It shows every deadline on one page.',
    button: 'Open the calculator',
    href: '/farbar-timeline-calculator/',
  },
  'short-sale': {
    eyebrow: 'Free field guide',
    heading: 'Working a short sale?',
    body: 'Get the free 15-page Florida Short Sale Field Guide, with checklists and a weekly follow-up log.',
    button: 'Get the free guide',
    href: '/resources/free-guides-downloads/florida-short-sale-field-guide/',
  },
  'fit-call': {
    eyebrow: '15-minute Fit Call',
    heading: 'See if HTC fits the way you work.',
    body: 'Tell us about your business. We’ll tell you plainly whether we can help.',
    button: 'Book a 15-minute Fit Call',
    href: '/book/',
  },
  numbers: {
    eyebrow: 'Next step',
    heading: 'Run the Numbers',
    body: 'See what your time, support and growth could be worth.',
    button: 'Run the numbers',
    href: '/agent-business-calculator/#time-worth',
  },
};
