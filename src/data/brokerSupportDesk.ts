// Broker Support Desk (Dec 26, 2026): HTC as the brokerage's own audit team. Review only.
// NOT the Broker Compliance service, which an agent hires for their own file.
// Rates are quoted by phone and never posted (Michelle, Dec 26, 2026). Do not add prices here,
// in the structured data, in postCtas.ts or in llms.txt.

export const BROKER_DESK_URL = 'https://hometowntc.com/broker-support-desk/';

export const BROKER_DESK_META = {
  title: 'Broker File Review Service in Florida | Hometown TC',
  description:
    'We check your agents’ transaction files against your brokerage’s checklist and tell them what is missing. Broker file review for Florida. Call for a quote.',
};

// Used in the page's first answer block and in the structured data, so they always match.
export const BROKER_DESK_ANSWER =
  'Broker file review means someone checks every transaction file before the brokerage approves it. They look for missing papers, signatures and initials. In Florida, a broker can hire an outside team to do this. The broker still has the final say.';

export const BROKER_DESK_FAQS: { q: string; a: string }[] = [
  {
    q: 'Can a Florida broker hire someone outside the office to review files?',
    a: 'Yes. An outside team can check files against the brokerage’s checklist and report what is missing. The broker stays responsible for the brokerage and has the final say.',
  },
  {
    q: 'How much does broker file review cost?',
    a: 'It depends on how many files you open each month and what is on your checklist. You pay for each file we review. Call (954) 377-8330 for a quote.',
  },
  {
    q: 'Do you fix the file if something is missing?',
    a: 'No. We only check it. We tell the agent, or their transaction coordinator, what is missing. They fix it. Then we check it again. The file stays on hold until it is complete.',
  },
  {
    q: 'What if the sale falls through?',
    a: 'You pay for the review, not for the closing. We send an invoice on the 1st and the 15th of each month for the files we reviewed, so you do not carry a balance.',
  },
  {
    q: 'How long must a Florida brokerage keep its files?',
    a: 'At least 5 years. That is Florida law, section 475.5015. If a file was part of a lawsuit, you may need to keep it longer.',
  },
  {
    q: 'Can the state look at my brokerage’s files?',
    a: 'Yes. Under Florida law, section 475.5016, the Department of Business and Professional Regulation can inspect and audit a brokerage office during reasonable hours. Many people call this a FREC audit.',
  },
  {
    q: 'I am opening a new brokerage. Is this for me?',
    a: 'Yes. You pay per file, so you can have your files checked from your first contract, before you are ready to hire staff.',
  },
];

export function buildBrokerDeskSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${BROKER_DESK_URL}#webpage`,
        url: BROKER_DESK_URL,
        name: BROKER_DESK_META.title,
        description: BROKER_DESK_META.description,
        inLanguage: 'en',
        about: { '@id': `${BROKER_DESK_URL}#service` },
        dateModified: '2026-12-26',
      },
      {
        '@type': 'Service',
        '@id': `${BROKER_DESK_URL}#service`,
        name: 'Broker Support Desk',
        alternateName: ['Broker file review', 'Brokerage compliance file review'],
        serviceType: 'Real estate broker file review',
        url: BROKER_DESK_URL,
        description: BROKER_DESK_META.description,
        areaServed: { '@type': 'State', name: 'Florida' },
        audience: { '@type': 'BusinessAudience', name: 'Florida real estate brokers and brokerages' },
        provider: {
          '@type': 'Organization',
          name: 'Hometown Transaction Coordinators',
          url: 'https://hometowntc.com/',
          telephone: '(954) 377-8330',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://hometowntc.com/' },
          { '@type': 'ListItem', position: 2, name: 'Broker Support Desk', item: BROKER_DESK_URL },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${BROKER_DESK_URL}#faq`,
        mainEntity: [{ q: 'What is broker file review?', a: BROKER_DESK_ANSWER }, ...BROKER_DESK_FAQS].map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };
}
