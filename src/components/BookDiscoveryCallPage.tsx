import React, { useEffect } from 'react';
import {
  Clock,
  Play
} from 'lucide-react';
import { PHONE_NUMBER, EMAIL_ADDRESS } from '../data/content';
import { usePageSeo } from '../hooks/usePageSeo';
import { trackBookDiscoveryCall, trackBookingComplete } from '../utils/analytics';
import type { Language } from '../types';
import { NavLink } from './NavLink';

const COPY = {
  "en": {
    "k0": "Home",
    "k1": "Book a Fit Call",
    "k2": "BOOK A FIT CALL",
    "k3": "Let’s See If We’re a Fit.",
    "k4": "A focused 15-minute conversation to learn what you need and determine whether HTC is the right fit for your business.",
    "k5": "Understand what you need",
    "k6": "See if HTC fits",
    "k7": "Book the call",
    "k8": "15-Minute Conversation · Google Meet",
    "k9": "Select a Time with Michelle Martinez",
    "k10": "Live Availability",
    "k11": "Synced with HTC Google Calendar",
    "k12": "Fit Call Video Walkthrough (VSL)",
    "k13": "Watch Before Booking · 15-Min Overview",
    "k14": "Your browser does not support HTML5 video.",
    "k15": "Direct connection powered by Google Workspace Appointment Scheduling.",
    "k16": "Open in Google Calendar",
    "k17": "View Services & Pricing →",
    "k18": "Frequently Asked Questions →",
    "k19": "Book a Fit Call | Hometown Transaction Coordinators",
    "k20": "Schedule a 15-Minute Fit Call with Hometown TC"
  },
  "es": {
    "k0": "Inicio",
    "k1": "Agendar Llamada",
    "k2": "AGENDAR LLAMADA",
    "k3": "Veamos si somos compatibles.",
    "k4": "Una conversación de 15 minutos para conocer lo que necesita y ver si HTC es la opción adecuada para su negocio.",
    "k5": "Entender lo que necesita",
    "k6": "Ver si HTC encaja",
    "k7": "Agendar la llamada",
    "k8": "Conversación de 15 minutos · Google Meet",
    "k9": "Elija un horario con Michelle Martinez",
    "k10": "Disponibilidad en vivo",
    "k11": "Sincronizado con el Google Calendar de HTC",
    "k12": "Video de la llamada de compatibilidad (en inglés)",
    "k13": "Véalo antes de agendar · Resumen de 15 min",
    "k14": "Su navegador no puede reproducir este video.",
    "k15": "Conexión directa con la agenda de citas de Google Workspace.",
    "k16": "Abrir en Google Calendar",
    "k17": "Ver servicios y precios →",
    "k18": "Preguntas frecuentes →",
    "k19": "Agendar Llamada de Compatibilidad | Hometown Transaction Coordinators",
    "k20": "Agende una llamada de 15 minutos con Hometown TC"
  }
} as const;


interface Props {
  language?: Language;
  onGoHome: () => void;
  onSubmitDeal: () => void;
  onOpenPricing: () => void;
  onOpenFaq: () => void;
  onOpenHowItWorks?: () => void;
  onOpenWhyHtc?: () => void;
  onOpenWhoWeSupport?: () => void;
  onOpenRoi?: () => void;
}

export const BookDiscoveryCallPage: React.FC<Props> = ({
  onGoHome,
  onOpenPricing,
  onOpenFaq,
  language = 'en'
}) => {
  const t = COPY[language];
  const es = language === 'es';
  usePageSeo({
    title: t.k19,
    description:
      t.k4,
    canonicalUrl: es ? 'https://hometowntc.com/es/agendar/' : 'https://hometowntc.com/book/',
    language,
    alternates: [
      { lang: 'en', url: 'https://hometowntc.com/book/' },
      { lang: 'es', url: 'https://hometowntc.com/es/agendar/' }
    ],
    breadcrumbs: [
      { name: t.k0, url: es ? 'https://hometowntc.com/es/' : 'https://hometowntc.com/' },
      { name: t.k1, url: es ? 'https://hometowntc.com/es/agendar/' : 'https://hometowntc.com/book/' }
    ]
  });

  useEffect(() => {
    trackBookDiscoveryCall('book_page');

    // Cross-origin iframe postMessage listener for booking completion
    const handleCalendarMessage = (event: MessageEvent) => {
      try {
        if (
          (typeof event.origin === 'string' && event.origin.includes('google.com')) ||
          event.data?.type === 'booking_complete' ||
          event.data?.event === 'calendar_booking_complete' ||
          (typeof event.data === 'string' && event.data.includes('booking_complete'))
        ) {
          trackBookingComplete('15_min_fit_call');
        }
      } catch {
        // Ignore cross-origin deserialization errors
      }
    };

    window.addEventListener('message', handleCalendarMessage);
    return () => window.removeEventListener('message', handleCalendarMessage);
  }, []);

  return (
    <div className="bg-[#EEEAEB] text-[#3A2E29] min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#3A2E29] text-white pt-28 pb-12 sm:pt-32 sm:pb-16 px-4 sm:px-6 lg:px-8 border-b border-[#D8D2D4]/20">
        <div className="max-w-4xl mx-auto text-center space-y-4 relative z-10">
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center space-x-2 text-xs font-semibold text-[#20C5D2] tracking-widest uppercase mb-2">
            <NavLink to="home" onClick={onGoHome} className="hover:text-white transition cursor-pointer inline-block text-center normal-case">
              {t.k0}
            </NavLink>
            <span>/</span>
            <span className="text-white">{t.k1}</span>
          </div>

          {/* Eyebrow */}
          <div className="inline-flex items-center space-x-2 bg-[#20C5D2]/20 border border-[#20C5D2]/40 px-3.5 py-1.5 rounded-full text-xs font-bold text-[#20C5D2] tracking-wider uppercase">
            <span>{t.k2}</span>
          </div>

          {/* H1 */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight font-serif">
            {t.k3}
          </h1>

          {/* Copy */}
          <p className="text-base sm:text-lg text-slate-200 leading-relaxed font-normal max-w-2xl mx-auto">
            {t.k4}
          </p>

          {/* Simple Process Tracker */}
          <div className="pt-4 flex items-center justify-center space-x-2 sm:space-x-4 text-xs text-slate-300 font-medium">
            <span className="flex items-center space-x-1.5">
              <span className="w-5 h-5 rounded-full bg-[#20C5D2] text-white font-bold text-[10px] flex items-center justify-center">1</span>
              <span>{t.k5}</span>
            </span>
            <span className="text-slate-500">→</span>
            <span className="flex items-center space-x-1.5">
              <span className="w-5 h-5 rounded-full bg-[#20C5D2] text-white font-bold text-[10px] flex items-center justify-center">2</span>
              <span>{t.k6}</span>
            </span>
            <span className="text-slate-500">→</span>
            <span className="flex items-center space-x-1.5">
              <span className="w-5 h-5 rounded-full bg-[#FE7311] text-[#1A1412] font-black font-bold text-[10px] flex items-center justify-center">3</span>
              <span className="text-white font-bold">{t.k7}</span>
            </span>
          </div>
        </div>
      </section>

      {/* 2. SCHEDULING WIDGET — LIVE GOOGLE APPOINTMENT SCHEDULE */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D8D2D4] shadow-xl relative">
          
          {/* Widget Header */}
          <div className="border-b border-[#D8D2D4] pb-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-[#075960]" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#075960]">
                  {t.k8}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#3A2E29] font-serif">
                {t.k9}
              </h2>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-xs font-mono text-slate-500">{t.k10}</div>
              <div className="text-xs font-bold text-[#3A2E29]">{t.k11}</div>
            </div>
          </div>

          {/* Fit Call VSL Player */}
          <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-[#EEEAEB] border border-[#D8D2D4]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#075960]">
                <Play className="w-3.5 h-3.5 text-[#C84600] fill-current" />
                <span>{t.k12}</span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium">{t.k13}</span>
            </div>
            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black shadow-md border border-[#D8D2D4]">
              <video
                controls
                playsInline
                preload="metadata"
                poster="/images/michelle_martinez_founder.webp"
                className="w-full h-full object-cover"
              >
                <source src="/videos/fit-call-vsl.mp4" type="video/mp4" />
                {t.k14}
              </video>
            </div>
          </div>

          {/* Embedded Google Calendar Appointment Schedule */}
          <div className="w-full overflow-hidden rounded-2xl border border-[#D8D2D4] bg-[#FAF8F5] shadow-inner">
            <iframe
              src="https://calendar.google.com/calendar/appointments/schedules/AcZssZ0Aq8b6n9TW5mnsVd09MomMdJtodNKkv8cMjFkbt9npg4fWJpD9VWafHkmAKYENmIHvYOLcd_-O?gv=true"
              style={{ width: '100%', height: '760px', border: 0 }}
              frameBorder="0"
              title={t.k20}
              className="w-full h-[760px]"
            />
          </div>

          {/* Fallback / Direct Link */}
          <div className="mt-6 pt-4 border-t border-[#D8D2D4] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#3A2E29]">
            <span className="text-slate-600">
              {t.k15}
            </span>
            <a
              href="https://calendar.app.google/BZAmWb4fz4UhKcJ88"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 font-bold text-[#075960] hover:text-[#0b7c82] transition underline"
            >
              <span>{t.k16}</span>
              <span>↗</span>
            </a>
          </div>
        </div>

        {/* Support & Contact Footer Info */}
        <div className="mt-8 text-center space-y-3">
          <p className="text-xs text-slate-600">
            Have questions before scheduling? Call or text us directly at{' '}
            <a href={`tel:${PHONE_NUMBER.replace(/\D/g, '')}`} className="font-bold text-[#075960] hover:underline">
              {PHONE_NUMBER}
            </a>{' '}
            or email{' '}
            <a href={`mailto:${EMAIL_ADDRESS}`} className="font-bold text-[#075960] hover:underline">
              {EMAIL_ADDRESS}
            </a>
          </p>
          <div className="flex items-center justify-center space-x-4 text-xs font-bold text-slate-500">
            <NavLink to="pricing" onClick={onOpenPricing} className="hover:text-[#075960] transition cursor-pointer inline-block text-center normal-case">
              {t.k17}
            </NavLink>
            <span>•</span>
            <NavLink to="faq" onClick={onOpenFaq} className="hover:text-[#075960] transition cursor-pointer inline-block text-center normal-case">
              {t.k18}
            </NavLink>
          </div>
        </div>
      </main>
    </div>
  );
};
