// =============================================================================
// HOMETOWN TC — FREE AGENT TOOLKIT
// Single source of truth for the free tools and downloads at
// /resources/free-guides-downloads/. Only real, working resources go here.
// To add one: copy an item, fill in the fields, and set `gated`:
//   gated: false  -> anyone can open it (good for SEO pages and on-site tools)
//   gated: true   -> visitor unlocks it once with name, email and phone
// =============================================================================

export interface ToolkitLink {
  label: string;
  url: string;
  note?: string;
}

export type ToolkitTag = 'buyer' | 'seller' | 'contracts' | 'condo' | 'shortsale' | 'business';

export const TOOLKIT_FILTERS: { id: 'all' | ToolkitTag; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'buyer', label: 'Buyer side' },
  { id: 'seller', label: 'Seller side' },
  { id: 'contracts', label: 'Contracts & deadlines' },
  { id: 'condo', label: 'Condos & HOAs' },
  { id: 'shortsale', label: 'Short sales' },
  { id: 'business', label: 'Your business' },
];

export interface ToolkitItem {
  id: string;
  title: string;
  description: string;
  format: string;
  gated: boolean;
  tags: ToolkitTag[];
  links: ToolkitLink[];
  /** Optional line naming companion files (e.g. bonus printables) that come with the main download. */
  includes?: string;
}

export interface ToolkitSection {
  id: string;
  title: string;
  intro: string;
  items: ToolkitItem[];
}

export const TOOLKIT_SECTIONS: ToolkitSection[] = [
  {
    id: 'free-tools',
    title: 'Free tools (no sign-up)',
    intro: 'Open these right away.',
    items: [
      {
        // Dec 17, 2026: the online calculator is open to everyone (only its PDF + calendar ask for an email),
        // so it lives here, not inside the locked Google Sheet card below.
        id: 'farbar-timeline-calculator-online',
        title: 'FAR/BAR Contract Deadline Calculator',
        description:
          'Enter your Effective Date and answer a few questions about your contract. You get every deadline in seconds, with weekend and holiday rules built in. Download it as a PDF and a calendar file.',
        format: 'Interactive tool',
        gated: false,
        tags: ['contracts', 'buyer', 'seller'],
        links: [{ label: 'Open the calculator', url: '/farbar-timeline-calculator/' }],
      },
      {
        id: 'service-guide-2027',
        title: 'HTC 2027 Service Guide',
        description:
          'Every HTC service and 2027 price in one 12-page PDF: The Hometown Signature, Listing Launch, Broker Compliance, SCALE and Teams + Brokerages. In English and Spanish.',
        format: 'PDF brochure',
        gated: false,
        tags: ['business'],
        links: [
          { label: 'Download (English)', url: '/downloads/htc-2027-service-guide-en.pdf' },
          { label: 'Descargar (Español)', url: '/downloads/htc-2027-guia-de-servicios-es.pdf' },
        ],
      },
      {
        id: 'condo-coop-hoa-guide',
        title: 'Condo, Co-op & HOA Resource Guide',
        description:
          'Florida statutes, Miami-Dade and Broward association rules, DBPR forms, the Condominium Ombudsman and the scripts we use to request association documents, all on one page.',
        format: 'Web page',
        gated: false,
        tags: ['condo', 'buyer', 'seller'],
        links: [{ label: 'Open the guide', url: '/resources/free-guides-downloads/condo-coop-hoa-guide/' }],
      },
      {
        // Approved by Michelle Nov 20, 2026. The page itself asks for name, email and phone.
        id: 'short-sale-field-guide',
        title: 'Florida Short Sale Field Guide',
        description:
          'A 15-page guide for short sales pending approval: FHA, VA, Fannie Mae and Freddie Mac rules, a Rider G cheat sheet, checklists, title red flags and a weekly follow-up log. Free with your name, email and phone.',
        format: 'PDF guide (US Letter)',
        gated: false,
        tags: ['shortsale', 'seller', 'buyer', 'contracts'],
        links: [{ label: 'Get the free guide', url: '/resources/free-guides-downloads/florida-short-sale-field-guide/' }],
      },
      {
        // Publication Ready Nov 22, 2026 (EN + ES). The page asks for name, email and phone.
        id: '2-question-advantage-field-guide',
        title: 'The 2-Question Advantage (Field Guide + Tracker)',
        description:
          'A 12-page field guide for listing agents: the two showing-feedback questions, copy-and-send scripts, a weekly seller report and a free Google Sheets tracker. In English and Spanish. Free with your name, email and phone.',
        format: 'PDF guide + Google Sheets tracker',
        gated: false,
        tags: ['seller', 'business'],
        links: [
          { label: 'Get the free guide', url: '/resources/free-guides-downloads/2-question-advantage-field-guide/' },
          { label: 'Guía en español', url: '/es/guia-2-preguntas/' },
        ],
      },
      {
        // Approved by Michelle Nov 25, 2026 (EN + ES). The page asks for name, email and phone, same as the 2-Question Advantage.
        // The 3 bonuses unlock on the landing page with the guide; they are named here, not linked, so the gate holds.
        id: '365-day-advantage',
        title: 'The 365-Day Advantage: How to Stay Remembered Long After Closing',
        description:
          'A practical first-year plan for Florida agents covering the 7 moments to reach out, how to personalize by customer type, and how to ask for referrals without being "that" agent.',
        format: '18-page PDF + 3 printable bonuses (English and Spanish)',
        gated: false,
        tags: ['buyer', 'seller', 'business'],
        includes:
          'Includes the 365-Day Relationship Checklist, the Referral Conversation Cheat Sheet and The 12 Moments That Matter.',
        links: [
          { label: 'Get the free guide + bonuses', url: '/resources/free-guides-downloads/365-day-advantage/' },
          { label: 'Guía en español + bonos', url: '/es/guia-365-dias/' },
        ],
      },
      {
        // Second entry point (Nov 20, 2026): an agent who wants the tracker may have a file pending now.
        id: 'short-sale-weekly-log',
        title: 'Short Sale Weekly Follow-Up Log',
        description:
          'One printable page for a short sale pending approval: the five questions to ask every week and a log for who answered, what is missing and when you check next. Free with your name, email and phone.',
        format: 'PDF (US Letter)',
        gated: false,
        tags: ['shortsale', 'seller', 'buyer'],
        links: [{ label: 'Get the free log', url: '/resources/free-guides-downloads/short-sale-weekly-follow-up-log/' }],
      },
      {
        id: 'agent-business-calculator',
        title: 'Agent Business Calculator',
        description: 'See what your admin hours cost you and what more files would mean for your business.',
        format: 'Interactive tool',
        gated: false,
        tags: ['business'],
        links: [{ label: 'Run the numbers', url: '/agent-business-calculator/' }],
      },
    ],
  },
  {
    id: 'downloads',
    title: 'Free downloads',
    intro: 'Unlock once with your name, email and phone. Everything below opens right away.',
    items: [
      {
        // Job A (approved Nov 6, 2026): undated, all-season one-pager.
        id: 'pre-leave-coverage-list',
        title: 'Pre-Leave Coverage List',
        description:
          'Five lines to write before you leave — so coverage has names, not hope. Name the lane, the owner, and what still belongs to you. Offers and showings stay with a licensed teammate.',
        format: 'PDF (US Letter)',
        gated: true,
        tags: ['business'],
        links: [
          { label: 'Download the coverage list', url: '/downloads/htc-pre-leave-coverage-list.pdf' },
        ],
      },
      {
        // Added Nov 11, 2026: 21-page Florida 2026 workbook from Michelle.
        id: 'hiring-a-tc-guide',
        title: "The Smart Agent's Guide to Hiring a Transaction Coordinator",
        description:
          'A 21-page Florida workbook: compare support models, ask ten interview questions, test candidates with three real-world scenarios, score them side by side, and review your first 30 days.',
        format: 'PDF workbook (US Letter)',
        gated: true,
        tags: ['business'],
        links: [
          {
            label: 'Download the hiring guide',
            url: '/downloads/HTC-Smart-Agents-Guide-to-Hiring-a-Transaction-Coordinator.pdf',
          },
        ],
      },
      {
        id: 'farbar-timeline-calculator',
        title: 'FAR/BAR Timeline Calculator (Google Sheets version)',
        description:
          'Your own copy to use on every file. A Google Sheet that calculates every contract deadline from the Effective Date, accounts for federal holidays, builds a client-ready summary PDF and syncs deadlines to Google Calendar.',
        format: 'Google Sheet + guide + video',
        gated: true,
        tags: ['contracts'],
        links: [
          {
            label: 'Make your copy of the calculator',
            url: 'https://docs.google.com/spreadsheets/d/1Sx7jR2AsxT5YcC39wDtoROvVD_zgEoY4P0SBxotPgzM/copy',
            note: 'Requires a Google account',
          },
          { label: 'Read Me First (PDF)', url: 'https://drive.google.com/file/d/1M6JwbdjOjKVvXt2DpQexmFOMJVz5R6Ex/view' },
          { label: 'Getting started video', url: 'https://www.loom.com/share/037353f31546482c936b9733ebaecaa1' },
        ],
      },
      {
        id: 'buyer-email-templates',
        title: 'Buyer Email Templates',
        description:
          'Four milestone emails for your buyer: accepted offer, end of the inspection period, loan approval, and two weeks from closing. Edit the brackets and send.',
        format: 'Word document (.docx)',
        gated: true,
        tags: ['buyer'],
        links: [{ label: 'Download buyer templates', url: '/downloads/htc-buyer-email-templates.docx' }],
      },
      {
        id: 'seller-email-templates',
        title: 'Seller Email Templates',
        description:
          'Four milestone emails for your seller: accepted offer, end of the inspection period, buyer loan approval, and two weeks from closing. Edit the brackets and send.',
        format: 'Word document (.docx)',
        gated: true,
        tags: ['seller'],
        links: [{ label: 'Download seller templates', url: '/downloads/htc-seller-email-templates.docx' }],
      },
      {
        id: 'canva-buyer-guide',
        title: 'Buyer Guide',
        description: 'A guide to hand your buyers at the first meeting, ready for your branding.',
        format: 'Canva template',
        gated: true,
        tags: ['buyer'],
        links: [
          { label: 'Open in Canva', url: 'https://www.canva.com/design/DAFYrwzTxJs/UKfsCr_1NMFIsNv3GTShag/view?utm_content=DAFYrwzTxJs&utm_campaign=designshare&utm_medium=link&utm_source=publishsharelink&mode=preview', note: 'Save a copy in your free Canva account, then add your branding.' },
        ],
      },
      {
        id: 'canva-seller-guide',
        title: 'Seller Guide',
        description: 'A guide for your sellers on what to expect from listing to closing.',
        format: 'Canva template',
        gated: true,
        tags: ['seller'],
        links: [
          { label: 'Open in Canva', url: 'https://www.canva.com/design/DAFYrzVlnFE/AZzbewddfhIgc7tYPS9ZuA/view?utm_content=DAFYrzVlnFE&utm_campaign=designshare&utm_medium=link&utm_source=publishsharelink&mode=preview', note: 'Save a copy in your free Canva account, then add your branding.' },
        ],
      },
      {
        id: 'canva-listing-presentation',
        title: 'Listing Presentation',
        description: 'A presentation for your listing appointments.',
        format: 'Canva template',
        gated: true,
        tags: ['seller'],
        links: [
          { label: 'Open in Canva', url: 'https://www.canva.com/design/DAFZVsHI07o/V_LmA8Y4YLHVTp2sCLNyKA/view?utm_content=DAFZVsHI07o&utm_campaign=designshare&utm_medium=link&utm_source=publishsharelink&mode=preview', note: 'Save a copy in your free Canva account, then add your branding.' },
        ],
      },
      {
        id: 'canva-offer-presentation',
        title: 'Offer Presentation',
        description: 'A presentation to walk your sellers through the offers they receive.',
        format: 'Canva template',
        gated: true,
        tags: ['seller'],
        links: [
          { label: 'Open in Canva', url: 'https://www.canva.com/design/DAFYBwfJBtI/0dSJa5LMFrowp69kJyM8Aw/view?utm_content=DAFYBwfJBtI&utm_campaign=designshare&utm_medium=link&utm_source=publishsharelink&mode=preview', note: 'Save a copy in your free Canva account, then add your branding.' },
        ],
      },
      {
        id: 'canva-home-buying-process',
        title: 'Home Buying Process',
        description: 'The steps from search to keys, laid out for your buyers.',
        format: 'Canva template',
        gated: true,
        tags: ['buyer'],
        links: [
          { label: 'Open in Canva', url: 'https://www.canva.com/design/DAFYr_R-leM/qRMzCzgw9Op8jSTIWcjfgQ/view?utm_content=DAFYr_R-leM&utm_campaign=designshare&utm_medium=link&utm_source=publishsharelink&mode=preview', note: 'Save a copy in your free Canva account, then add your branding.' },
        ],
      },
      {
        id: 'canva-buyer-closing-checklist',
        title: 'Buyer Closing Checklist',
        description: 'A checklist to help your buyers get ready for closing day.',
        format: 'Canva template',
        gated: true,
        tags: ['buyer'],
        links: [
          { label: 'Open in Canva', url: 'https://www.canva.com/design/DAFZQCTIMzM/-FHqgPCSqp0M3u7KnDj2XA/view?utm_content=DAFZQCTIMzM&utm_campaign=designshare&utm_medium=link&utm_source=publishsharelink&mode=preview', note: 'Save a copy in your free Canva account, then add your branding.' },
        ],
      },
      {
        id: 'canva-closing-costs',
        title: 'Closing Costs',
        description: 'A client-friendly explainer on closing costs.',
        format: 'Canva template',
        gated: true,
        tags: ['buyer', 'seller'],
        links: [
          { label: 'Open in Canva', url: 'https://www.canva.com/design/DAFZQRQj_6Q/B1PaxUmUX9vqHK7hhrFEFA/view?utm_content=DAFZQRQj_6Q&utm_campaign=designshare&utm_medium=link&utm_source=publishsharelink&mode=preview', note: 'Save a copy in your free Canva account, then add your branding.' },
        ],
      },
      {
        id: 'canva-new-home-binder',
        title: 'New Home Binder',
        description: 'A binder for your buyers to keep after closing.',
        format: 'Canva template',
        gated: true,
        tags: ['buyer'],
        links: [
          { label: 'Open in Canva', url: 'https://www.canva.com/design/DAFYr5A9CGE/uiLIvXkXbSeTVDKvHSLSwQ/view?utm_content=DAFYr5A9CGE&utm_campaign=designshare&utm_medium=link&utm_source=publishsharelink&mode=preview', note: 'Save a copy in your free Canva account, then add your branding.' },
        ],
      },
      {
        id: 'canva-benefits-of-a-tc',
        title: 'Benefits of Having a TC',
        description: 'Shows your clients what a transaction coordinator does on their file.',
        format: 'Canva template',
        gated: true,
        tags: ['business'],
        links: [
          { label: 'Open in Canva', url: 'https://www.canva.com/design/DAFYsrXAZs0/beRCu_1Plmd9MjrJy8dOaA/view?utm_content=DAFYsrXAZs0&utm_campaign=designshare&utm_medium=link&utm_source=publishsharelink&mode=preview', note: 'Save a copy in your free Canva account, then add your branding.' },
        ],
      },
      {
        id: 'condo-guide-pdf',
        title: 'Condo, Co-op & HOA Resource Guide (PDF)',
        description: 'The printable version of the guide, to keep in your files.',
        format: 'PDF',
        gated: true,
        tags: ['condo'],
        links: [{ label: 'Download the PDF', url: '/downloads/htc-condo-coop-hoa-resource-guide.pdf' }],
      },
    ],
  },
];

// -----------------------------------------------------------------------------
// Unlock state: kept only in the visitor's own browser. Never store the
// visitor's name, email or phone here.
// -----------------------------------------------------------------------------
const UNLOCK_KEY = 'htc_toolkit_unlocked_v1';

export function readToolkitUnlocked(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(UNLOCK_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveToolkitUnlocked(): void {
  try {
    window.localStorage.setItem(UNLOCK_KEY, '1');
  } catch {
    /* storage blocked: unlock lasts for this visit only */
  }
}
