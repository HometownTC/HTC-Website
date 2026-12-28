import React, { useState, useRef, useEffect } from 'react';
import { Menu, X, ArrowRight, ChevronDown, Calculator, BookOpen, Download, HelpCircle, CalendarClock } from 'lucide-react';
import { HEADER_LOGO_IMAGE } from '../data/content';
import { Language } from '../types';
import { NavLink } from './NavLink';

interface Props {
  language?: Language;
  onBookCall: () => void;
  onSubmitDeal: () => void;
  onOpenRoi: () => void;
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
  onOpenAbout?: () => void;
  onOpenMeetMichelle?: () => void;
  onOpenMeetTheTribe?: () => void;
  onOpenTransactionCoordination?: () => void;
  onOpenListingCoordination?: () => void;
  onOpenPricingPlans?: () => void;
  onOpenServicesPricing?: () => void;
  onOpenReviews?: () => void;
  onOpenBlog?: () => void;
  onOpenGuides?: () => void;
  onGoHome?: () => void;
}

export const Navbar: React.FC<Props> = ({
  language = 'en',
  onBookCall,
  onOpenRoi,
  onOpenHowItWorks,
  onOpenWhyHtc,
  onOpenFaq,
  onOpenAbout,
  onOpenMeetMichelle,
  onOpenMeetTheTribe,
  onOpenPricingPlans,
  onOpenServicesPricing,
  onOpenReviews,
  onOpenBlog,
  onOpenGuides,
  onGoHome
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resourcesDropdownOpen, setResourcesDropdownOpen] = useState(false);
  const [teamDropdownOpen, setTeamDropdownOpen] = useState(false);
  const resourcesRef = useRef<HTMLDivElement>(null);
  const teamRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (resourcesRef.current && !resourcesRef.current.contains(target)) {
        setResourcesDropdownOpen(false);
      }
      if (teamRef.current && !teamRef.current.contains(target)) {
        setTeamDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeAll = () => {
    setMobileMenuOpen(false);
    setResourcesDropdownOpen(false);
    setTeamDropdownOpen(false);
  };

  const handleLink = (action?: () => void, fallbackId?: string) => {
    closeAll();
    if (action) {
      action();
    } else if (fallbackId) {
      if (onGoHome) {
        onGoHome();
        setTimeout(() => {
          document.getElementById(fallbackId)?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        document.getElementById(fallbackId)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <nav
      aria-label="Main Navigation"
      className="bg-[#EEEAEB]/95 backdrop-blur-md border-b border-[#D8D2D4] transition-all"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <NavLink to="home" className="flex items-center cursor-pointer group" onClick={() => handleLink(onGoHome)}>
            <img
              src={HEADER_LOGO_IMAGE}
              alt="Hometown Transaction Coordinators"
              width="184"
              height="56"
              className="h-12 sm:h-14 w-auto object-contain transition group-hover:opacity-90"
              referrerPolicy="no-referrer"
            />
          </NavLink>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center space-x-7 text-xs font-bold uppercase tracking-wider text-[#3A2E29]">
            
            {/* Services + Pricing */}
            <NavLink to="pricing"
              onClick={() => handleLink(onOpenServicesPricing || onOpenPricingPlans, 'what-we-handle')}
              className="hover:text-[#075960] transition cursor-pointer inline-block text-center normal-case"
            >
              {language === 'es' ? 'Servicios y Precios' : 'Services + Pricing'}
            </NavLink>

            {/* How HTC Works */}
            <NavLink to="how"
              onClick={() => handleLink(onOpenHowItWorks, 'home-method')}
              className="hover:text-[#075960] transition cursor-pointer inline-block text-center normal-case"
            >
              {language === 'es' ? 'Cómo Funciona' : 'How HTC Works'}
            </NavLink>

            {/* Why HTC */}
            <NavLink to="why"
              onClick={() => handleLink(onOpenWhyHtc, 'choose-path')}
              className="hover:text-[#075960] transition cursor-pointer inline-block text-center normal-case"
            >
              {language === 'es' ? 'Por Qué HTC' : 'Why HTC'}
            </NavLink>

            {/* For Brokers */}
            <a href="/broker-support-desk/" className="hover:text-[#075960] transition normal-case">
              {language === 'es' ? 'Para Brokers' : 'For Brokers'}
            </a>

            {/* Resources Dropdown */}
            <div className="relative" ref={resourcesRef}>
              <button
                onMouseEnter={() => setResourcesDropdownOpen(true)}
                onClick={() => setResourcesDropdownOpen(!resourcesDropdownOpen)}
                className="hover:text-[#075960] transition flex items-center space-x-1.5 py-2 cursor-pointer"
              >
                <span>{language === 'es' ? 'Recursos' : 'Resources'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${resourcesDropdownOpen ? 'rotate-180 text-[#075960]' : ''}`} />
              </button>
              {/* Always in the HTML so search engines can follow these links */}
              <div
                  onMouseLeave={() => setResourcesDropdownOpen(false)}
                  className={`absolute top-full left-0 w-80 bg-white rounded-2xl shadow-2xl border border-[#D8D2D4] p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150 space-y-1 ${resourcesDropdownOpen ? '' : 'hidden'}`}
                >
                  {/* 1. Run the Numbers */}
                  <NavLink to="calculator"
                    onClick={() => handleLink(onOpenRoi)}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#EEEAEB] transition group flex items-start space-x-3 cursor-pointer normal-case"
                  >
                    <div className="p-2 rounded-lg bg-[#20C5D2]/10 text-[#20C5D2] group-hover:bg-[#20C5D2] group-hover:text-white transition">
                      <Calculator className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#3A2E29] group-hover:text-[#075960] transition normal-case">
                        Run the Numbers
                      </div>
                      <div className="text-[11px] text-slate-500 font-normal leading-tight normal-case mt-0.5">
                        Agent Business Calculator
                      </div>
                    </div>
                  </NavLink>

                  {/* 1b. FAR/BAR Deadline Calculator (open to everyone) */}
                  <a
                    href="/farbar-timeline-calculator/"
                    onClick={() => setResourcesDropdownOpen(false)}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#EEEAEB] transition group flex items-start space-x-3 cursor-pointer"
                  >
                    <div className="p-2 rounded-lg bg-[#20C5D2]/10 text-[#20C5D2] group-hover:bg-[#20C5D2] group-hover:text-white transition">
                      <CalendarClock className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#3A2E29] group-hover:text-[#075960] transition normal-case">
                        {language === 'es' ? 'Calculadora de Plazos FAR/BAR' : 'FAR/BAR Deadline Calculator'}
                      </div>
                      <div className="text-[11px] text-slate-500 font-normal leading-tight normal-case mt-0.5">
                        {language === 'es' ? 'Todas las fechas del contrato en segundos' : 'Every contract deadline in seconds'}
                      </div>
                    </div>
                  </a>

                  {/* 2. The Hometown Brief */}
                  <NavLink to="brief"
                    onClick={() => handleLink(onOpenBlog)}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#EEEAEB] transition group flex items-start space-x-3 cursor-pointer normal-case"
                  >
                    <div className="p-2 rounded-lg bg-[#20C5D2]/10 text-[#20C5D2] group-hover:bg-[#20C5D2] group-hover:text-white transition">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#3A2E29] group-hover:text-[#075960] transition normal-case">
                        The Hometown Brief
                      </div>
                      <div className="text-[11px] text-slate-500 font-normal leading-tight normal-case mt-0.5">
                        Our ongoing blog / SEO + AEO content library
                      </div>
                    </div>
                  </NavLink>

                  {/* 3. Free Guides + Downloads */}
                  <NavLink to="guides"
                    onClick={() => handleLink(onOpenGuides || onOpenBlog)}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#EEEAEB] transition group flex items-start space-x-3 cursor-pointer normal-case"
                  >
                    <div className="p-2 rounded-lg bg-[#20C5D2]/10 text-[#20C5D2] group-hover:bg-[#20C5D2] group-hover:text-white transition">
                      <Download className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#3A2E29] group-hover:text-[#075960] transition normal-case">
                        Free Guides + Downloads
                      </div>
                      <div className="text-[11px] text-slate-500 font-normal leading-tight normal-case mt-0.5">
                        Checklists, guides, tools, and free community resources
                      </div>
                    </div>
                  </NavLink>

                  {/* 4. FAQ */}
                  <NavLink to="faq"
                    onClick={() => handleLink(onOpenFaq)}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#EEEAEB] transition group flex items-start space-x-3 cursor-pointer normal-case"
                  >
                    <div className="p-2 rounded-lg bg-[#20C5D2]/10 text-[#20C5D2] group-hover:bg-[#20C5D2] group-hover:text-white transition">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#3A2E29] group-hover:text-[#075960] transition normal-case">
                        FAQ
                      </div>
                      <div className="text-[11px] text-slate-500 font-normal leading-tight normal-case mt-0.5">
                        Frequently asked questions & answers
                      </div>
                    </div>
                  </NavLink>
                </div>
            </div>

            {/* Meet the Team Dropdown */}
            <div className="relative" ref={teamRef}>
              <button
                onMouseEnter={() => setTeamDropdownOpen(true)}
                onClick={() => setTeamDropdownOpen(!teamDropdownOpen)}
                className="hover:text-[#075960] transition flex items-center space-x-1.5 py-2 cursor-pointer"
              >
                <span>{language === 'es' ? 'Nuestro Equipo' : 'Meet the Team'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${teamDropdownOpen ? 'rotate-180 text-[#075960]' : ''}`} />
              </button>
              {/* Always in the HTML so search engines can follow these links */}
              <div
                  onMouseLeave={() => setTeamDropdownOpen(false)}
                  className={`absolute top-full right-0 w-64 bg-white rounded-2xl shadow-2xl border border-[#D8D2D4] p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 space-y-1 ${teamDropdownOpen ? '' : 'hidden'}`}
                >
                  {/* Meet Michelle */}
                  <NavLink to="about"
                    onClick={() => handleLink(onOpenMeetMichelle || onOpenAbout, 'michelle')}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#EEEAEB] transition group flex items-start space-x-3 cursor-pointer normal-case"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#3A2E29] group-hover:text-[#075960] transition normal-case">
                        {language === 'es' ? 'Conoce a Michelle' : 'Meet Michelle'}
                      </div>
                      <div className="text-[11px] text-slate-500 font-normal leading-tight normal-case mt-0.5">
                        {language === 'es' ? 'Historia de la fundadora con +30 años en Florida' : 'Founder story & 30+ year Florida roots'}
                      </div>
                    </div>
                  </NavLink>

                  {/* Meet the Tribe */}
                  <NavLink to="team"
                    onClick={() => handleLink(onOpenMeetTheTribe)}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#EEEAEB] transition group flex items-start space-x-3 cursor-pointer normal-case"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#3A2E29] group-hover:text-[#075960] transition normal-case">
                        {language === 'es' ? 'Conoce al Equipo' : 'Meet the Tribe'}
                      </div>
                      <div className="text-[11px] text-slate-500 font-normal leading-tight normal-case mt-0.5">
                        {language === 'es' ? 'Su TC principal y equipo dedicado en Florida' : 'Your Lead TC & Dedicated Hometown Team'}
                      </div>
                    </div>
                  </NavLink>
                </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="hidden lg:flex items-center space-x-4">
            <NavLink to="book"
              onClick={() => handleLink(onBookCall)}
              className="bg-[#FE7311] hover:bg-[#e05f03] text-[#1A1412] px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition flex items-center space-x-2 cursor-pointer text-center"
            >
              <span>{language === 'es' ? 'AGENDAR LLAMADA DE 15 MIN' : 'BOOK A 15-MINUTE FIT CALL'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#1A1412]" />
            </NavLink>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex lg:hidden items-center space-x-2.5">
            <NavLink to="book"
              onClick={() => handleLink(onBookCall)}
              className="min-h-[44px] px-3.5 py-2.5 bg-[#FE7311] hover:bg-[#e05f03] text-[#1A1412] text-xs font-black rounded-xl uppercase tracking-wider shadow-sm flex items-center justify-center transition active:scale-95 cursor-pointer text-center"
            >
              {language === 'es' ? 'Agendar Llamada' : 'Book Fit Call'}
            </NavLink>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="min-h-[44px] min-w-[44px] p-2.5 text-[#3A2E29] rounded-xl hover:bg-[#3A2E29]/10 transition flex items-center justify-center cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#EEEAEB] border-b border-[#D8D2D4] px-4 pt-3 pb-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="space-y-2 text-sm font-bold text-[#3A2E29]">
            <NavLink to="pricing"
              onClick={() => handleLink(onOpenServicesPricing || onOpenPricingPlans, 'what-we-handle')}
              className="block w-full text-left py-2.5 px-3 rounded-lg hover:bg-white transition text-xs uppercase tracking-wider"
            >
              {language === 'es' ? 'Servicios y Precios' : 'Services + Pricing'}
            </NavLink>

            <NavLink to="how"
              onClick={() => handleLink(onOpenHowItWorks, 'home-method')}
              className="block w-full text-left py-2.5 px-3 rounded-lg hover:bg-white transition text-xs uppercase tracking-wider"
            >
              {language === 'es' ? 'Cómo Funciona' : 'How HTC Works'}
            </NavLink>

            <NavLink to="why"
              onClick={() => handleLink(onOpenWhyHtc, 'choose-path')}
              className="block w-full text-left py-2.5 px-3 rounded-lg hover:bg-white transition text-xs uppercase tracking-wider"
            >
              {language === 'es' ? 'Por Qué HTC' : 'Why HTC'}
            </NavLink>

            <a
              href="/broker-support-desk/"
              className="block w-full text-left py-2.5 px-3 rounded-lg hover:bg-white transition text-xs uppercase tracking-wider"
            >
              {language === 'es' ? 'Para Brokers' : 'For Brokers'}
            </a>

            <div className="pt-2 pb-1 border-t border-[#D8D2D4]">
              <div className="text-[10px] font-extrabold text-[#075960] uppercase tracking-wider px-3 py-1">
                {language === 'es' ? 'Recursos' : 'Resources'}
              </div>
              <div className="space-y-1">
                <NavLink to="calculator"
                  onClick={() => handleLink(onOpenRoi)}
                  className="block w-full text-left py-2 px-3 rounded-lg hover:bg-white transition normal-case"
                >
                  <div className="text-xs font-bold text-[#3A2E29]">
                    {language === 'es' ? 'Calculadora de Negocio' : 'Run the Numbers'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {language === 'es' ? 'Calculadora de ROI para Agentes' : 'Agent Business Calculator'}
                  </div>
                </NavLink>

                <a
                  href="/farbar-timeline-calculator/"
                  className="block w-full text-left py-2 px-3 rounded-lg hover:bg-white transition"
                >
                  <div className="text-xs font-bold text-[#3A2E29]">
                    {language === 'es' ? 'Calculadora de Plazos FAR/BAR' : 'FAR/BAR Deadline Calculator'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {language === 'es' ? 'Todas las fechas del contrato en segundos' : 'Every contract deadline in seconds'}
                  </div>
                </a>

                <NavLink to="brief"
                  onClick={() => handleLink(onOpenBlog)}
                  className="block w-full text-left py-2 px-3 rounded-lg hover:bg-white transition normal-case"
                >
                  <div className="text-xs font-bold text-[#3A2E29]">The Hometown Brief</div>
                  <div className="text-[11px] text-slate-500">
                    {language === 'es' ? 'Biblioteca de artículos operativos para Florida' : 'Our ongoing blog / SEO + AEO content library'}
                  </div>
                </NavLink>

                <NavLink to="guides"
                  onClick={() => handleLink(onOpenGuides || onOpenBlog)}
                  className="block w-full text-left py-2 px-3 rounded-lg hover:bg-white transition normal-case"
                >
                  <div className="text-xs font-bold text-[#3A2E29]">
                    {language === 'es' ? 'Guías y Recursos Gratis' : 'Free Guides + Downloads'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {language === 'es' ? 'Listas de control, plantillas y herramientas' : 'Checklists, guides, tools, and free community resources'}
                  </div>
                </NavLink>

                <NavLink to="faq"
                  onClick={() => handleLink(onOpenFaq)}
                  className="block w-full text-left py-2 px-3 rounded-lg hover:bg-white transition normal-case"
                >
                  <div className="text-xs font-bold text-[#3A2E29]">
                    {language === 'es' ? 'Preguntas Frecuentes (FAQ)' : 'FAQ'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {language === 'es' ? 'Respuestas a dudas comunes sobre el servicio' : 'Frequently asked questions & answers'}
                  </div>
                </NavLink>
              </div>
            </div>

            <div className="pt-2 border-t border-[#D8D2D4]">
              <div className="text-[10px] font-extrabold text-[#075960] uppercase tracking-wider px-3 py-1">
                {language === 'es' ? 'Nuestro Equipo' : 'Meet the Team'}
              </div>
              <div className="space-y-1">
                <NavLink to="about"
                  onClick={() => handleLink(onOpenMeetMichelle || onOpenAbout, 'michelle')}
                  className="block w-full text-left py-2 px-3 rounded-lg hover:bg-white transition normal-case"
                >
                  <div className="text-xs font-bold text-[#3A2E29]">
                    {language === 'es' ? 'Conoce a Michelle' : 'Meet Michelle'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {language === 'es' ? 'Fundadora y +30 años de raíces en Florida' : 'Founder & 30+ year Florida roots'}
                  </div>
                </NavLink>

                <NavLink to="team"
                  onClick={() => handleLink(onOpenMeetTheTribe)}
                  className="block w-full text-left py-2 px-3 rounded-lg hover:bg-white transition normal-case"
                >
                  <div className="text-xs font-bold text-[#3A2E29]">
                    {language === 'es' ? 'Conoce al Equipo' : 'Meet the Tribe'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {language === 'es' ? 'Su TC principal y equipo dedicado' : 'Your Lead TC & Dedicated Hometown Team'}
                  </div>
                </NavLink>
              </div>
            </div>

            <div className="pt-2">
              <NavLink to="book"
                onClick={() => handleLink(onBookCall)}
                className="w-full bg-[#FE7311] hover:bg-[#e05f03] text-[#1A1412] py-3 rounded-xl font-black text-xs uppercase tracking-wider text-center shadow-md cursor-pointer inline-block"
                aria-label="Book a 15-Minute Fit Call"
              >
                {language === 'es' ? 'AGENDAR LLAMADA DE 15 MIN' : 'BOOK A 15-MINUTE FIT CALL'}
              </NavLink>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
