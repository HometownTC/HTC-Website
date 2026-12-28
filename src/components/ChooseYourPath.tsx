import React from 'react';
import { ArrowRight, FileCheck, Home, FileText } from 'lucide-react';
import type { Language } from '../types';
import { NavLink } from './NavLink';

const COPY = {
  "en": {
    "title": "What do you need today?",
    "p1": "I need help launching a listing",
    "p1c": "Explore Listing Services",
    "p2": "I have an executed contract",
    "p2c": "Explore Contract Services",
    "p3": "I already work with HTC",
    "p3c": "SUBMIT A NEW DEAL",
    "p3n": "For established HTC clients."
  },
  "es": {
    "title": "¿Qué necesita hoy?",
    "p1": "Necesito ayuda para lanzar un listado",
    "p1c": "Ver servicios de listados",
    "p2": "Tengo un contrato ejecutado",
    "p2c": "Ver servicios de contrato",
    "p3": "Ya trabajo con HTC",
    "p3c": "ENVIAR UNA TRANSACCIÓN",
    "p3n": "Para clientes actuales de HTC."
  }
} as const;


interface Props {
  language?: Language;
  onBookCall?: () => void;
  onSubmitDeal: () => void;
  onOpenRoi?: () => void;
  onExploreServices?: () => void;
}

export const ChooseYourPath: React.FC<Props> = ({ onSubmitDeal, onExploreServices, language = 'en' }) => {
  const t = COPY[language];
  const handleExploreServices = () => {
    if (onExploreServices) {
      onExploreServices();
    } else {
      const el = document.getElementById('what-we-handle') || document.getElementById('pricing');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="choose-path" className="py-14 sm:py-16 bg-[#EEEAEB] border-b border-[#D8D2D4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-[#3A2E29]">
            {t.title}
          </h2>
        </div>

        {/* 3 Intent Paths */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Path 1: Listing Services */}
          <div className="bg-white rounded-2xl p-7 border border-[#D8D2D4] shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#075960]/10 text-[#075960] flex items-center justify-center">
                <Home className="w-5 h-5 text-[#075960]" />
              </div>
              <h3 className="text-xl font-serif font-extrabold text-[#3A2E29]">
                {t.p1}
              </h3>
            </div>

            <div>
              <NavLink to="pricing"
                onClick={handleExploreServices}
                className="text-[#075960] hover:text-[#053d42] font-bold text-sm underline underline-offset-4 transition flex w-fit items-center space-x-1.5 cursor-pointer text-center normal-case"
              >
                <span>{t.p1c}</span>
                <ArrowRight className="w-4 h-4 text-[#C84600]" />
              </NavLink>
            </div>
          </div>

          {/* Path 2: Contract Services */}
          <div className="bg-white rounded-2xl p-7 border border-[#D8D2D4] shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#075960]/10 text-[#075960] flex items-center justify-center">
                <FileText className="w-5 h-5 text-[#075960]" />
              </div>
              <h3 className="text-xl font-serif font-extrabold text-[#3A2E29]">
                {t.p2}
              </h3>
            </div>

            <div>
              <NavLink to="pricing"
                onClick={handleExploreServices}
                className="text-[#075960] hover:text-[#053d42] font-bold text-sm underline underline-offset-4 transition flex w-fit items-center space-x-1.5 cursor-pointer text-center normal-case"
              >
                <span>{t.p2c}</span>
                <ArrowRight className="w-4 h-4 text-[#C84600]" />
              </NavLink>
            </div>
          </div>

          {/* Path 3: Established Clients */}
          <div className="bg-[#3A2E29] text-white rounded-2xl p-7 border border-[#20C5D2]/30 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 text-[#20C5D2] flex items-center justify-center">
                <FileCheck className="w-5 h-5 text-[#20C5D2]" />
              </div>
              <h3 className="text-xl font-serif font-extrabold text-white">
                {t.p3}
              </h3>
            </div>

            <div className="space-y-3">
              <NavLink to="submit"
                onClick={onSubmitDeal}
                className="bg-[#075960] hover:bg-[#053d42] text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider shadow transition flex w-fit items-center space-x-2 cursor-pointer text-center"
              >
                <span>{t.p3c}</span>
                <ArrowRight className="w-4 h-4 text-[#20C5D2]" />
              </NavLink>
              <p className="text-[11px] text-slate-300 font-medium leading-normal">
                {t.p3n}
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};


