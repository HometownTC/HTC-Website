import React from 'react';
import { CalendarDays, Check, PhoneCall, X } from 'lucide-react';
import { PHONE_NUMBER } from '../data/content';
import { BROKER_DESK_ANSWER, BROKER_DESK_FAQS } from '../data/brokerSupportDesk';
import { NavLink } from './NavLink';

interface Props {
  onGoHome: () => void;
}

const LAW = 'https://www.flsenate.gov/Laws/Statutes/2026/Chapter475/All';
const TEL = `tel:${PHONE_NUMBER.replace(/[^0-9]/g, '')}`;

const JOBS = [
  { who: 'Your agent', does: 'Sends in the file, the same way they do today.' },
  { who: 'HTC', does: 'Checks the file against your checklist.' },
  { who: 'HTC', does: 'Finds something missing? We put the file on hold and tell the agent what to fix.' },
  { who: 'Your agent', does: 'Fixes it and sends it back.' },
  { who: 'HTC', does: 'Checks it again. When it is complete, we clear it.' },
  { who: 'You', does: 'Have the final say on every file.' },
];

const SAMPLE = [
  { ok: true, t: 'Contract signed by everyone' },
  { ok: true, t: 'Names match on every page' },
  { ok: false, t: 'Seller’s initials missing on page 4' },
  { ok: false, t: 'Condo rider not in the file' },
  { ok: true, t: 'Property address matches' },
];

const FITS = [
  'You check every file yourself, at night or on weekends',
  'One person in your office checks files, and they are behind',
  'You are not ready to hire someone full time',
  'You are opening your own brokerage',
];

const NEXT = [
  { t: 'Call us', d: 'Or pick a time online. The first call takes 15 minutes.' },
  { t: 'Tell us two things', d: 'How many files you open each month, and what is on your checklist.' },
  { t: 'Get your quote', d: 'We learn how your office works, then give you a price.' },
];

const Actions = () => (
  <div className="flex flex-col sm:flex-row gap-3">
    <a href={TEL} className="inline-flex items-center justify-center gap-2 bg-[#FE7311] hover:bg-[#e05f03] text-[#1A1412] px-6 py-4 rounded-xl font-black text-base transition">
      <PhoneCall className="w-5 h-5 shrink-0" />
      Call for a quote: {PHONE_NUMBER}
    </a>
    <a href="/book/" className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#EEEAEB] text-[#3A2E29] border-2 border-white px-6 py-4 rounded-xl font-bold text-base transition">
      <CalendarDays className="w-5 h-5 shrink-0" />
      Pick a time online
    </a>
  </div>
);

export const BrokerSupportDeskPage: React.FC<Props> = ({ onGoHome }) => (
  <div className="bg-[#EEEAEB] text-[#3A2E29] min-h-screen text-lg leading-relaxed">
    <section className="bg-[#3A2E29] text-white pt-32 pb-14 lg:pt-36">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1.25fr_1fr] gap-12 items-center">
        <div className="space-y-6">
          <nav aria-label="Breadcrumb" className="text-sm text-[#20C5D2]">
            <NavLink to="home" onClick={onGoHome} className="hover:text-white cursor-pointer inline-block text-center normal-case">Home</NavLink>
            <span className="mx-2">/</span>
            <span className="text-white">Broker Support Desk</span>
          </nav>
          <h1 className="text-4xl lg:text-5xl font-serif font-extrabold leading-tight">
            Broker file review: we check your agents’ files for you
          </h1>
          <p className="text-xl text-slate-100">
            For Florida brokers. We look for missing papers, signatures and initials. Your agent fixes them. You keep the final say.
          </p>
          <Actions />
        </div>

        <figure className="bg-white text-[#3A2E29] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-[#D8D2D4] pb-3">
            <span className="font-bold">File check</span>
            <span className="bg-[#A33A00] text-white text-sm font-bold px-3 py-1 rounded-full">On hold</span>
          </div>
          <ul className="space-y-3 text-base">
            {SAMPLE.map((s) => (
              <li key={s.t} className="flex gap-3">
                {s.ok ? <Check aria-label="OK" className="w-5 h-5 mt-0.5 shrink-0 text-[#075960]" /> : <X aria-label="Missing" className="w-5 h-5 mt-0.5 shrink-0 text-[#A33A00]" />}
                <span className={s.ok ? '' : 'font-bold'}>{s.t}</span>
              </li>
            ))}
          </ul>
          <figcaption className="text-sm text-slate-600 border-t border-[#D8D2D4] pt-3">
            Example only. The agent fixes the two marked items, then we clear the file.
          </figcaption>
        </figure>
      </div>
    </section>

    <section className="py-14 bg-white border-b border-[#D8D2D4]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <h2 className="text-3xl font-serif font-extrabold">What is broker file review?</h2>
        <p>{BROKER_DESK_ANSWER}</p>
        <p>HTC calls this service the <strong>Broker Support Desk</strong>. We become your audit team.</p>
      </div>
    </section>

    <section className="py-14 border-b border-[#D8D2D4]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <h2 className="text-3xl font-serif font-extrabold">Who does what?</h2>
        <ol className="space-y-3">
          {JOBS.map((j, i) => (
            <li key={i} className="grid grid-cols-[2.25rem_1fr] sm:grid-cols-[2.25rem_8rem_1fr] gap-x-4 items-start bg-white rounded-xl p-4">
              <span className="w-9 h-9 rounded-full bg-[#075960] text-white text-base font-bold flex items-center justify-center">{i + 1}</span>
              <strong className="pt-0.5">{j.who}</strong>
              <span className="col-start-2 sm:col-start-3 pt-0.5">{j.does}</span>
            </li>
          ))}
        </ol>
        <p>
          We only check files. We do not fix papers, collect signatures or give legal advice.
        </p>
      </div>
    </section>

    <section className="py-14 bg-white border-b border-[#D8D2D4]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <h2 className="text-3xl font-serif font-extrabold">Is this for you?</h2>
        <p>Yes, if any of these sound like your office:</p>
        <ul className="space-y-3">
          {FITS.map((f) => (
            <li key={f} className="flex gap-3"><Check className="w-6 h-6 mt-0.5 shrink-0 text-[#075960]" />{f}</li>
          ))}
        </ul>
        <p>
          <strong>Are you an agent?</strong> You want{' '}
          <a href="/pricing/#broker-compliance" className="font-bold text-[#075960] underline underline-offset-4">Broker Compliance</a>. That is help with your own file, so your broker can approve it.
        </p>
      </div>
    </section>

    <section className="py-14 border-b border-[#D8D2D4]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <h2 className="text-3xl font-serif font-extrabold">Why does a complete file matter?</h2>
        <p>
          Florida brokers must keep their files for at least 5 years. The state can inspect a brokerage’s files. Both rules are in{' '}
          <a className="font-bold text-[#075960] underline underline-offset-4" href={LAW} target="_blank" rel="noopener noreferrer">Florida law, Chapter 475</a>.
        </p>
        <p>A missing initial is easier to fix this week than three years from now.</p>
        <h2 className="text-3xl font-serif font-extrabold pt-6">Who checks your files?</h2>
        <p>
          Our team is led by 30+ year veterans in the industry. Every file goes through our own File Integrity Audit.{' '}
          <a href="/team/" className="font-bold text-[#075960] underline underline-offset-4">Meet the team</a>.
        </p>
      </div>
    </section>

    <section className="py-14 bg-[#3A2E29] text-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        <h2 className="text-3xl font-serif font-extrabold">What do I do next?</h2>
        <ol className="space-y-5">
          {NEXT.map((n, i) => (
            <li key={n.t} className="flex gap-4">
              <span className="shrink-0 w-9 h-9 rounded-full bg-[#FDBB16] text-[#1A1412] text-base font-bold flex items-center justify-center">{i + 1}</span>
              <span><strong className="block">{n.t}</strong><span className="text-slate-100">{n.d}</span></span>
            </li>
          ))}
        </ol>
        <Actions />
      </div>
    </section>

    <section className="py-14 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <h2 className="text-3xl font-serif font-extrabold">Questions brokers ask</h2>
        {BROKER_DESK_FAQS.map((f) => (
          <div key={f.q} className="space-y-2">
            <h3 className="text-xl font-bold">{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}
        <p className="text-sm text-slate-600 border-t border-[#D8D2D4] pt-6">
          HTC is not a brokerage or a law firm. We check files. The broker stays responsible for supervision, licensed activity and compliance.
        </p>
      </div>
    </section>
  </div>
);
