import React from 'react';
import { Phone, Mail, Clock, ArrowRight } from 'lucide-react';
import { PHONE_NUMBER, EMAIL_ADDRESS, OFFICE_HOURS, FOOTER_LOGO_IMAGE } from '../data/content';
import { Language } from '../types';
import { NavLink } from './NavLink';
import { SERVICE_AREA_LINKS } from '../data/serviceAreas';

interface Props {
  onBookCall: () => void;
  onSubmitDeal: () => void;
  onOpenRoi: () => void;
  onOpenAbout: () => void;
  onOpenMeetMichelle?: () => void;
  onOpenMeetTheTribe?: () => void;
  onOpenServicesPricing: () => void;
  onOpenHowItWorks?: () => void;
  onOpenWhyHtc?: () => void;
  onOpenWhoWeSupport?: () => void;
  onOpenMiamiTc?: () => void;
  onOpenMiamiDadeTc?: () => void;
  onOpenBrowardTc?: () => void;
  onOpenSouthFloridaTc?: () => void;
  onOpenContractToClose?: () => void;
  onOpenRealtorTc?: () => void;
  onOpenFaq?: () => void;
  onOpenBookCallPage?: () => void;
  onOpenTransactionCoordination?: () => void;
  onOpenListingCoordination?: () => void;
  onOpenPricingPlans?: () => void;
  onOpenReviews?: () => void;
  onOpenBlog?: () => void;
  onOpenGuides?: () => void;
  onOpenTcWorkshop?: () => void;
  language?: Language;
  onLanguageChange?: (lang: Language) => void;
  /** The same page in the other language, when it has one. */
  languageHref?: string;
}

export const Footer: React.FC<Props> = ({
  onBookCall,
  onSubmitDeal,
  onOpenRoi,
  onOpenAbout,
  onOpenMeetMichelle,
  onOpenMeetTheTribe,
  onOpenServicesPricing,
  onOpenHowItWorks,
  onOpenWhyHtc,
  onOpenWhoWeSupport,
  onOpenMiamiTc,
  onOpenMiamiDadeTc,
  onOpenBrowardTc,
  onOpenSouthFloridaTc,
  onOpenContractToClose,
  onOpenRealtorTc,
  onOpenFaq,
  onOpenBookCallPage,
  onOpenTransactionCoordination,
  onOpenListingCoordination,
  onOpenPricingPlans,
  onOpenReviews,
  onOpenBlog,
  onOpenGuides,
  onOpenTcWorkshop,
  language = 'en',
  onLanguageChange,
  languageHref
}) => {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#3A2E29] text-slate-300 text-xs border-t border-[#20C5D2]/40 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-12 border-b border-[#20C5D2]/30">
          
          {/* Brand Info & Founder Sign-Off */}
          <div className="lg:col-span-3 space-y-5">
            <div
              className="flex items-center cursor-pointer group"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <img
                src={FOOTER_LOGO_IMAGE}
                alt="Hometown Transaction Coordinators"
                width="200"
                height="64"
                loading="lazy"
                className="h-14 sm:h-16 w-auto object-contain transition group-hover:opacity-90"
                referrerPolicy="no-referrer"
              />
            </div>

            <p className="text-slate-300 text-xs leading-relaxed max-w-sm font-medium">
              {language === 'es'
                ? 'Soporte boutique en transacciones de bienes raíces para agentes en Florida — desde Lanzamiento de Listados hasta Contrato a Cierre. Fundada en el sur de Florida, sirviendo a todo el estado.'
                : 'Boutique real estate support for Florida Realtors — from Listing Launch to Contract-to-Close and Post-Close. South Florida-founded, serving statewide.'}
            </p>

            {/* Founder Sign-Off */}
            <div className="pt-2">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#20C5D2] mb-1">
                {language === 'es' ? 'Firma de la Fundadora' : 'Founder Sign-Off'}
              </div>
              <div className="inline-flex items-center space-x-2 font-sans font-extrabold text-sm text-white bg-black/30 px-3.5 py-2 rounded-xl border border-[#20C5D2]/40">
                <span>FORWARD. Always Forward.</span>
              </div>
            </div>
          </div>

          {/* Column 1: Services */}
          <div className="lg:col-span-2 space-y-3">
            <div className="font-sans font-extrabold text-white text-xs uppercase tracking-wider">
              {language === 'es' ? 'Servicios' : 'Services'}
            </div>
            <ul className="space-y-2 text-slate-300 font-medium text-xs">
              <li>
                <NavLink
                  to="pricing"
                  onClick={() => {
                    if (onOpenPricingPlans) {
                      onOpenPricingPlans();
                    } else if (onOpenServicesPricing) {
                      onOpenServicesPricing();
                    }
                  }}
                  className="hover:text-white transition cursor-pointer inline-block text-left"
                >
                  {language === 'es' ? 'Servicios y Precios' : 'Services + Pricing'}
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="how"
                  onClick={() => {
                    if (onOpenHowItWorks) {
                      onOpenHowItWorks();
                    } else {
                      scrollToSection('home-method');
                    }
                  }}
                  className="hover:text-white transition cursor-pointer inline-block text-left"
                >
                  {language === 'es' ? 'Cómo Funciona HTC' : 'How HTC Works'}
                </NavLink>
              </li>
              <li>
                <a href="/broker-support-desk/" className="hover:text-white transition">
                  {language === 'es' ? 'Revisión de Expedientes para Brokers' : 'Broker File Review'}
                </a>
              </li>
              <li>
                <NavLink to="realtorTc" onClick={onOpenRealtorTc} className="hover:text-white transition">
                  {language === 'es' ? 'Para Realtors' : 'For Realtors'}
                </NavLink>
              </li>
              <li>
                <NavLink to="whoWeSupport" onClick={onOpenWhoWeSupport} className="hover:text-white transition">
                  {language === 'es' ? 'A Quién Apoyamos' : 'Who We Support'}
                </NavLink>
              </li>
            </ul>
          </div>

          {/* Column 2: Company */}
          <div className="lg:col-span-2 space-y-3">
            <div className="font-sans font-extrabold text-white text-xs uppercase tracking-wider">
              {language === 'es' ? 'Empresa' : 'Company'}
            </div>
            <ul className="space-y-2 text-slate-300 font-medium text-xs">
              <li>
                <NavLink
                  to="why"
                  onClick={() => {
                    if (onOpenWhyHtc) {
                      onOpenWhyHtc();
                    } else {
                      scrollToSection('choose-path');
                    }
                  }}
                  className="hover:text-white transition cursor-pointer inline-block text-left"
                >
                  {language === 'es' ? 'Por Qué HTC' : 'Why HTC'}
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="about"
                  onClick={() => {
                    if (onOpenMeetMichelle) {
                      onOpenMeetMichelle();
                    } else if (onOpenAbout) {
                      onOpenAbout();
                    } else {
                      scrollToSection('michelle');
                    }
                  }}
                  className="hover:text-white transition cursor-pointer inline-block text-left"
                >
                  {language === 'es' ? 'Conoce a Michelle' : 'Meet Michelle'}
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="team"
                  onClick={() => {
                    if (onOpenMeetTheTribe) {
                      onOpenMeetTheTribe();
                    } else if (onOpenAbout) {
                      onOpenAbout();
                    } else {
                      scrollToSection('michelle');
                    }
                  }}
                  className="hover:text-white transition cursor-pointer inline-block text-left text-[#20C5D2] font-bold"
                >
                  {language === 'es' ? 'Conoce al Equipo' : 'Meet the Tribe'}
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="brief"
                  onClick={onOpenBlog || onOpenRoi}
                  className="hover:text-white transition cursor-pointer inline-block text-left"
                >
                  The Hometown Brief
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="guides"
                  onClick={onOpenGuides || onOpenBlog}
                  className="hover:text-white transition cursor-pointer inline-block text-left text-[#20C5D2] font-bold"
                >
                  {language === 'es' ? 'Guías Gratis y Descargas' : 'Free Guides + Downloads'}
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="calculator"
                  onClick={onOpenRoi}
                  className="hover:text-white transition cursor-pointer inline-block text-left"
                >
                  {language === 'es' ? 'Calculadora de ROI' : 'Run the Numbers'}
                </NavLink>
              </li>
              <li>
                <NavLink to="reviews" onClick={onOpenReviews} className="hover:text-white transition">
                  {language === 'es' ? 'Reseñas de Agentes' : 'Agent Reviews'}
                </NavLink>
              </li>
            </ul>
          </div>

          {/* Column 3: Client */}
          <div className="lg:col-span-2 space-y-3">
            <div className="font-sans font-extrabold text-white text-xs uppercase tracking-wider">
              {language === 'es' ? 'Clientes' : 'Client'}
            </div>
            <ul className="space-y-2 text-slate-300 font-medium text-xs">
              <li>
                <NavLink
                  to="submit"
                  onClick={onSubmitDeal}
                  className="hover:text-white transition cursor-pointer inline-block text-left text-[#FE7311] font-bold"
                >
                  {language === 'es' ? 'Enviar una Transacción' : 'Submit a New Deal'}
                </NavLink>
              </li>
              <li>
                <NavLink
                  href={languageHref ?? (language === 'es' ? '/' : '/es/')}
                  onClick={() => onLanguageChange && onLanguageChange(language === 'en' ? 'es' : 'en')}
                  className="hover:text-white transition cursor-pointer inline-block text-left text-slate-300 font-medium"
                >
                  {language === 'es' ? 'English (Inglés)' : 'Español (Spanish)'}
                </NavLink>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="lg:col-span-3 space-y-3">
            <div className="font-sans font-extrabold text-white text-xs uppercase tracking-wider">
              {language === 'es' ? 'Contacto' : 'Contact'}
            </div>
            <ul className="space-y-2.5 text-slate-300 font-medium text-xs">
              <li className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-[#FE7311] flex-shrink-0" />
                <a
                  href={`tel:${PHONE_NUMBER.replace(/[^0-9]/g, '')}`}
                  className="hover:text-white font-semibold transition"
                >
                  {PHONE_NUMBER}
                </a>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-[#FE7311] flex-shrink-0" />
                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="hover:text-white transition min-w-0 [overflow-wrap:anywhere]"
                >
                  {EMAIL_ADDRESS}
                </a>
              </li>
              <li className="flex items-start space-x-2 text-slate-300">
                <Clock className="w-3.5 h-3.5 text-[#FE7311] flex-shrink-0 mt-0.5" />
                <span className="leading-snug">
                  {language === 'es' ? 'Lun–Vie 9:00 AM – 6:00 PM EST' : OFFICE_HOURS}
                </span>
              </li>
            </ul>
          </div>

        </div>

        {/* Areas We Serve: real links so people and search engines can reach every local page */}
        <nav aria-label={language === 'es' ? 'Áreas que servimos' : 'Areas we serve'} className="space-y-3">
          <div className="font-sans font-extrabold text-white text-xs uppercase tracking-wider">
            {language === 'es' ? 'Áreas Que Servimos' : 'Areas We Serve'}
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-slate-300 font-medium text-xs">
            {SERVICE_AREA_LINKS.map((area) => (
              <li key={area.href}>
                <a href={area.href} className="hover:text-white transition inline-block py-0.5">
                  {area.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Legal & Administrative Disclaimer */}
        <div className="pt-6 pb-4 border-t border-white/10 text-[11px] text-slate-400 leading-relaxed font-normal space-y-2">
          {language === 'es' ? (
            <>
              <p>
                <strong className="text-slate-300">Aviso de Soporte Administrativo:</strong> Hometown Transaction Coordinators (HTC) proporciona asistencia y coordinación de transacciones administrativas conforme a las pautas de Florida para soporte de bienes raíces sin licencia. HTC no es una firma legal, correduría de bienes raíces (brokerage), autoridad reguladora o entidad de cumplimiento estatutario, y no proporciona asesoría legal, interpretación jurídica ni representación legal. La representación autorizada con licencia, asesoría al cliente, negociaciones de contratos, precios y decisiones con el broker permanecen bajo la estricta responsabilidad del agente con licencia y su broker de gestión.
              </p>
              <p>
                HTC no garantiza resultados contractuales, recepción de depósitos en plazos de terceros, aprobaciones de brokers, desembolsos de prestamistas ni fechas finales de cierre. HTC nunca distribuye instrucciones de transferencias bancarias (wire instructions); los protocolos de verificación deben realizarse directamente con la compañía de títulos o cuenta fiduciaria (escrow) verificada.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong className="text-slate-300">Administrative Support Notice:</strong> Hometown Transaction Coordinators (HTC) provides administrative transaction coordination support within Florida guidelines for unlicensed real estate support. HTC is not a law firm, real estate brokerage, statutory compliance authority, or licensed TC organization, and does not provide legal counsel, legal interpretation, formal advice, or representation. Licensed representation, client advisory, negotiations, pricing decisions, and broker/legal determinations remain strictly with the licensed agent and managing broker.
              </p>
              <p>
                HTC does not guarantee contract results, deposit receipts, third-party deadlines, broker approvals, lender funding, or closing occurrences. HTC never distributes wire instructions; wire verification protocols must be executed directly with verified title, escrow, or closing providers.
              </p>
            </>
          )}
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-4 font-medium">
          <div>
            © 2026 HOMETOWN TRANSACTION COORDINATORS (HTC). ALL RIGHTS RESERVED.
          </div>
          <div className="flex items-center space-x-4">
            {/* 2026 Editions of the website Terms and Privacy Policy (Google Docs, view-only). Nov 21, 2026 */}
            <a href="https://docs.google.com/document/d/1_d5pJYpIKIB9WtUb4KbGyK2DlJOLTt0BJurvsg-X5fY/view" target="_blank" rel="noopener noreferrer" className="hover:text-white underline-offset-2 hover:underline">
              {language === 'es' ? 'Términos y Condiciones' : 'Terms and Conditions'}
            </a>
            <a href="https://docs.google.com/document/d/10_5VpAS8_nYBp9SWSp5RU98UWsFK7jNmxsIus-ICV5Q/view" target="_blank" rel="noopener noreferrer" className="hover:text-white underline-offset-2 hover:underline">
              {language === 'es' ? 'Política de Privacidad' : 'Privacy Policy'}
            </a>
            <span className="text-slate-400">
              {language === 'es' ? 'Agencia Boutique de Coordinación de Transacciones' : 'Boutique Real Estate Support Agency'}
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
};


