import React, { createContext, useContext } from 'react';
import type { Language } from '../types';

/**
 * Real, crawlable links for on-site navigation.
 *
 * Search engines only follow <a href>. Buttons that call navigateTo() work for
 * people but hide every page behind them from Google. NavLink renders a real
 * <a href>, and on a normal click still runs the same handler the button ran
 * (fast in-app navigation, analytics, modals). Ctrl/Cmd/middle-click opens the
 * page in a new tab, as people expect from a link.
 */
const PATHS = {
  home: { en: '/', es: '/es/' },
  book: { en: '/book/', es: '/es/agendar/' },
  submit: { en: '/submit-deal/', es: '/es/enviar-transaccion/' },
  pricing: { en: '/pricing/', es: '/es/precios/' },
  how: { en: '/how-htc-works/', es: '/es/como-funciona/' },
  why: { en: '/why-htc/', es: '/es/por-que-htc/' },
  about: { en: '/about/', es: '/es/michelle/' },
  team: { en: '/team/', es: '/es/equipo/' },
  whoWeSupport: { en: '/who-we-support/' },
  calculator: { en: '/agent-business-calculator/' },
  transactionCoordination: { en: '/transaction-coordination/' },
  listingCoordination: { en: '/listing-coordination/' },
  contractToClose: { en: '/contract-to-close/' },
  realtorTc: { en: '/transaction-coordinator-for-realtors/' },
  miami: { en: '/miami-transaction-coordinator/' },
  miamiDade: { en: '/miami-dade-transaction-coordinator/' },
  broward: { en: '/broward-transaction-coordinator/' },
  southFlorida: { en: '/south-florida-transaction-coordinator/' },
  faq: { en: '/faq/' },
  reviews: { en: '/reviews/' },
  brief: { en: '/resources/' },
  guides: { en: '/resources/free-guides-downloads/' },
  workshop: { en: '/tcworkshop/' },
} as const satisfies Record<string, { en: string; es?: string }>;

export type NavTarget = keyof typeof PATHS;

const NavLanguageContext = createContext<Language>('en');
export const NavLanguageProvider = NavLanguageContext.Provider;

export const navPath = (to: NavTarget, language: Language): string => {
  const p: { en: string; es?: string } = PATHS[to];
  return (language === 'es' && p.es) || p.en;
};

interface Props extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> {
  /** A named page (follows the current language) or an exact path. */
  to?: NavTarget;
  href?: string;
  /** What the old button did. Runs on a normal click instead of a full page load. */
  onClick?: () => void;
}

export const NavLink: React.FC<Props> = ({ to, href, onClick, children, ...rest }) => {
  const language = useContext(NavLanguageContext);
  return (
    <a
      {...rest}
      href={href ?? (to ? navPath(to, language) : '/')}
      onClick={(e) => {
        if (!onClick || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onClick();
      }}
    >
      {children}
    </a>
  );
};
