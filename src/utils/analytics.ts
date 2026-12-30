/**
 * Hometown TC - Google Analytics 4 events (property tag G-H2MZLXMY6G).
 *
 * Lead events (Dec 2026):
 *   generate_lead      a lead form was saved (after Hunter or the backup email confirms)
 *   book_call_click    a Fit Call button or link was clicked. It is a click, not a booking.
 *   submit_deal_click  the button that opens the Home Base deal form was clicked
 *   phone_click / email_click
 *
 * Clicks are caught in one place (startClickTracking), so new links are tracked automatically.
 * A <button> that opens the booking page needs data-track="book_call".
 * PDF and Word downloads are already recorded by GA4 as file_download. Don't add them here.
 *
 * NEVER send a name, email, phone number, property address or form answer.
 */

declare global {
  interface Window {
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
  }
}

export type HtcGa4EventType =
  | 'generate_lead'
  | 'book_call_click'
  | 'submit_deal_click'
  | 'phone_click'
  | 'email_click'
  | 'pricing_plan_click'
  | 'calculator_complete'
  | 'language_switch'
  | 'guide_download'
  | 'newsletter_signup'
  | 'toolkit_teaser_click'
  | 'field_guide_download';

export interface HtcGa4EventParams {
  [key: string]: string | number | undefined;
}

/** Sends one event to GA4 with the page and language added. */
export function trackHtcEvent(eventName: HtcGa4EventType, params: HtcGa4EventParams = {}): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  const path = window.location.pathname;
  window.gtag('event', eventName, {
    page_path: path,
    page_language: path === '/es' || path.startsWith('/es/') ? 'es' : 'en',
    ...params
  });
}

/** Call only after the form was really saved. `form` is the form's name, never what was typed. */
export const trackLead = (form: string) => trackHtcEvent('generate_lead', { form });

const BOOK_PATHS = ['/book', '/es/agendar', '/book-call', '/book-discovery-call'];
const trimSlash = (p: string) => p.replace(/\/+$/, '') || '/';

function onAnyClick(e: MouseEvent): void {
  const el = (e.target as Element | null)?.closest?.('a[href],button[data-track]');
  if (!el) return;
  const link_area = el.closest('header') ? 'header' : el.closest('footer') ? 'footer' : 'page';
  const alreadyBooking = BOOK_PATHS.includes(trimSlash(window.location.pathname));

  if (el.getAttribute('data-track') === 'book_call') {
    if (!alreadyBooking) trackHtcEvent('book_call_click', { link_area });
    return;
  }
  const raw = el.getAttribute('href');
  if (!raw) return;
  if (/^tel:/i.test(raw)) return trackHtcEvent('phone_click', { link_area });
  if (/^mailto:/i.test(raw)) return trackHtcEvent('email_click', { link_area });

  let url: URL;
  try { url = new URL(raw, window.location.href); } catch { return; }
  if (url.hostname === 'team.hometowntc.com' && url.pathname === '/homebase/submit.html') {
    return trackHtcEvent('submit_deal_click', { link_area });
  }
  if (url.origin === window.location.origin && BOOK_PATHS.includes(trimSlash(url.pathname)) && !alreadyBooking) {
    trackHtcEvent('book_call_click', { link_area });
  }
}

/** One listener for the whole site. Returns the clean-up function. */
export function startClickTracking(): () => void {
  document.addEventListener('click', onAnyClick, true);
  return () => document.removeEventListener('click', onAnyClick, true);
}

export const trackPricingPlanClick = (planName: string, tier: string = 'standard') =>
  trackHtcEvent('pricing_plan_click', { plan_name: planName, pricing_tier: tier });

/** Only the calculator's name is sent. The numbers people type stay on their device. */
export const trackCalculatorComplete = (calculatorType: 'time-value' | 'in-house' | 'growth-scenario') =>
  trackHtcEvent('calculator_complete', { calculator_type: calculatorType });

export const trackLanguageSwitch = (targetLanguage: 'en' | 'es') =>
  trackHtcEvent('language_switch', { to_language: targetLanguage });

export const trackGuideDownload = (guideTitle: string, format: string) =>
  trackHtcEvent('guide_download', { guide_title: guideTitle, asset_format: format });

export const trackNewsletterSignup = (sourcePage: string) =>
  trackHtcEvent('newsletter_signup', { page_source: sourcePage });
