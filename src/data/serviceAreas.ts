import { LOCATION_PAGES } from './locationData';

/** Every local page, for the footer. New pages in locationData.ts appear here on their own. */
export const SERVICE_AREA_LINKS: { label: string; href: string }[] = [
  { label: 'Miami', href: '/miami-transaction-coordinator/' },
  { label: 'Miami-Dade County', href: '/miami-dade-transaction-coordinator/' },
  { label: 'Broward County', href: '/broward-transaction-coordinator/' },
  ...Object.values(LOCATION_PAGES).map((p) => ({ label: p.breadcrumbLabel, href: `/${p.slug}/` })),
  { label: 'South Florida', href: '/south-florida-transaction-coordinator/' },
];
