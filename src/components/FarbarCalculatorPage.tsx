import React, { useMemo, useState } from 'react';
import { CalendarPlus, FileDown, AlertTriangle, ChevronDown, ChevronUp, ArrowRight, Info, Star } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { trackHtcEvent } from '../utils/analytics';
import { readToolkitUnlocked } from '../data/agentToolkit';
import { ToolkitUnlockForm } from './ToolkitUnlockForm';
import {
  Answers,
  DEFAULT_ANSWERS,
  DayUnit,
  MilestoneRule,
  Timeline,
  buildIcs,
  buildRules,
  computeTimeline,
  formatLong,
  formatShort,
} from '../utils/farbarTimeline';

interface Props {
  onNavigate: (path: string) => void;
}

// Free FAR/BAR contract timeline calculator. The timeline shows on screen for everyone; the PDF and the
// calendar file are behind the free sign-up (Hunter kind "farbar_calculator"; until Hunter adds that
// branch, the server files these as Free Toolkit leads). Everything is calculated in the visitor's browser.
const SOURCE = 'FARBAR Timeline Calculator';
const CANONICAL = 'https://hometowntc.com/farbar-timeline-calculator/';

type Overrides = Record<string, { days: number; unit: DayUnit }>;
type PendingAction = 'pdf' | 'ics' | null;

function rolledText(from: string, reason: string): string {
  const why = reason === 'Saturday' || reason === 'Sunday' ? 'a weekend' : reason;
  return `Moved from ${formatShort(from)} (${why}) to the next business day.`;
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'contract';
}

function downloadBlob(content: Blob, filename: string) {
  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function loadLogo(): Promise<string | null> {
  try {
    const res = await fetch('/images/logo-header.png');
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(typeof r.result === 'string' ? r.result : null);
      r.onerror = () => resolve(null);
      r.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function buildPdf(a: Answers, t: Timeline) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  const teal: [number, number, number] = [7, 89, 96];
  const orange: [number, number, number] = [254, 115, 17];
  const ink: [number, number, number] = [58, 46, 41];

  const header = async () => {
    doc.setFillColor(...teal);
    doc.rect(0, 0, W, 64, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('Contract Timeline', M, 30);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Florida FAR/BAR deadline calculator  |  hometowntc.com', M, 46);
  };
  const logo = await loadLogo();
  await header();
  if (logo) {
    try {
      const props = doc.getImageProperties(logo);
      const h = 34;
      const w = (props.width / props.height) * h;
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(W - M - w - 8, 15, w + 16, h + 4, 4, 4, 'F');
      doc.addImage(logo, 'PNG', W - M - w, 17, w, h);
    } catch {
      /* logo is optional */
    }
  }

  let y = 92;
  doc.setTextColor(...ink);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(a.address.trim() || 'Property address not entered', M, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const facts = [
    `Contract: ${a.contract === 'asis' ? 'FR/BAR AS IS' : 'FR/BAR Standard'}`,
    `Effective Date: ${formatLong(t.effectiveDate)}`,
    `Closing Date: ${formatLong(t.closing.date)}`,
  ];
  doc.text(facts.join('     '), M, y, { maxWidth: W - 2 * M });
  y += 24;

  const rows = [
    ...t.milestones.map((m) => ({ date: m.date, label: m.label, who: m.who ?? '', note: [m.rolledFrom ? rolledText(m.rolledFrom, m.rolledReason ?? '') : '', m.note ?? ''].filter(Boolean).join(' '), key: !!m.key })),
    { date: t.closing.date, label: 'Closing', who: 'All parties', note: t.closing.rolledFrom ? rolledText(t.closing.rolledFrom, t.closing.rolledReason ?? '') : '', key: true },
  ];

  doc.setFillColor(250, 248, 245);
  doc.rect(M, y - 12, W - 2 * M, 20, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...teal);
  doc.text('DEADLINE (11:59 P.M.)', M + 8, y + 1);
  doc.text('MILESTONE', M + 170, y + 1);
  doc.text('WHO ACTS', W - M - 80, y + 1);
  y += 22;

  for (const row of rows) {
    const noteLines = row.note ? doc.splitTextToSize(row.note, W - 2 * M - 170 - 96) : [];
    const rowH = 18 + noteLines.length * 11;
    if (y + rowH > H - 120) {
      doc.addPage();
      await header();
      y = 92;
    }
    if (row.key) {
      doc.setFillColor(...orange);
      doc.rect(M, y - 10, 3, rowH - 6, 'F');
    }
    doc.setTextColor(...ink);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(formatLong(row.date), M + 8, y);
    doc.text(row.label, M + 170, y, { maxWidth: W - 2 * M - 170 - 96 });
    doc.setFont('helvetica', 'normal');
    doc.text(row.who, W - M - 80, y);
    if (noteLines.length) {
      doc.setFontSize(8.5);
      doc.setTextColor(90, 90, 90);
      doc.text(noteLines, M + 170, y + 12);
    }
    y += rowH;
    doc.setDrawColor(216, 210, 212);
    doc.line(M, y - 9, W - M, y - 9);
    y += 6;
  }

  // Footer: disclaimer + the small HTC note
  const fy = H - 96;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(110, 110, 110);
  const disclaimer =
    'Calendar days are counted from the day after the Effective Date. Deadlines that fall on a Saturday, Sunday or national legal holiday move to 11:59 p.m. of the next business day (Paragraph 18(B)). This timeline is an administrative estimate based only on the information entered. Always confirm every date against the fully executed contract, riders and addenda. Hometown Transaction Coordinators is not a law firm and does not give legal advice.';
  doc.text(doc.splitTextToSize(disclaimer, W - 2 * M), M, fy);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(...teal);
  doc.text('An extra pair of eyes never hurts. Let your local Hometown TC track, monitor and report: hometowntc.com', M, H - 40);

  doc.save(`timeline-${slug(a.address || t.effectiveDate)}.pdf`);
}

const Pill: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`px-4 py-2 rounded-full text-sm font-bold border transition cursor-pointer ${
      active ? 'bg-[#075960] border-[#075960] text-white' : 'bg-white border-[#D8D2D4] text-[#3A2E29] hover:border-[#0D9BA3]'
    }`}
  >
    {children}
  </button>
);

const Question: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({ label, hint, children }) => (
  <div className="py-4 border-b border-[#EFEAE6] last:border-b-0">
    <p className="text-sm font-bold text-[#3A2E29]">{label}</p>
    {hint && <p className="text-xs text-slate-600 mt-0.5">{hint}</p>}
    <div className="mt-2 flex flex-wrap gap-2">{children}</div>
  </div>
);

export const FarbarCalculatorPage: React.FC<Props> = ({ onNavigate }) => {
  usePageSeo({
    title: 'Free FAR/BAR Contract Deadline Calculator for Florida Agents | Hometown TC',
    description:
      'Calculate every FAR/BAR AS IS and Standard contract deadline in seconds: escrow, inspection, loan approval, association approval and more, with weekend and holiday rules built in. Download a PDF and calendar file.',
    canonicalUrl: CANONICAL,
    breadcrumbs: [
      { name: 'Home', url: 'https://hometowntc.com/' },
      { name: 'Free Agent Toolkit', url: 'https://hometowntc.com/resources/free-guides-downloads/' },
      { name: 'FAR/BAR Timeline Calculator', url: CANONICAL },
    ],
  });

  const [a, setA] = useState<Answers>(DEFAULT_ANSWERS);
  const [overrides, setOverrides] = useState<Overrides>({});
  const [showAdjust, setShowAdjust] = useState(false);
  const [unlocked, setUnlocked] = useState<boolean>(() => readToolkitUnlocked());
  const [pending, setPending] = useState<PendingAction>(null);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((prev) => ({ ...prev, [k]: v }));

  const rules: MilestoneRule[] = useMemo(
    () => buildRules(a).map((r) => (overrides[r.id] ? { ...r, ...overrides[r.id] } : r)),
    [a, overrides]
  );

  const datesReady = !!a.effectiveDate && !!a.closingDate && a.closingDate > a.effectiveDate;
  const timeline = useMemo(() => (datesReady ? computeTimeline(a, rules) : null), [a, rules, datesReady]);

  const go = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(path);
  };

  const run = async (action: Exclude<PendingAction, null>) => {
    if (!timeline) return;
    setBusy(true);
    try {
      if (action === 'pdf') {
        await buildPdf(a, timeline);
      } else {
        downloadBlob(new Blob([buildIcs(a, timeline)], { type: 'text/calendar;charset=utf-8' }), `timeline-${slug(a.address || a.effectiveDate)}.ics`);
      }
      trackHtcEvent('guide_download', { source: SOURCE, label: action === 'pdf' ? 'Timeline PDF' : 'Calendar file' });
    } finally {
      setBusy(false);
    }
  };

  const request = (action: Exclude<PendingAction, null>) => {
    if (unlocked) {
      void run(action);
    } else {
      setPending(action);
      setTimeout(() => document.getElementById('farbar-unlock')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
    }
  };

  const onUnlocked = () => {
    setUnlocked(true);
    const action = pending;
    setPending(null);
    if (action) void run(action);
  };

  const dateInput =
    'w-full rounded-lg border border-[#D8D2D4] bg-white px-4 py-2.5 text-sm text-[#1A1412] focus:outline-none focus:ring-2 focus:ring-[#0D9BA3]';

  return (
    <div className="bg-white">
      <header className="border-b border-[#D8D2D4] bg-[#FAF8F5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500 mb-6">
            <a href="/" onClick={go('/')} className="hover:text-[#0D9BA3]">Home</a>
            <span aria-hidden="true">→</span>
            <a href="/resources/free-guides-downloads/" onClick={go('/resources/free-guides-downloads/')} className="hover:text-[#0D9BA3]">Free Agent Toolkit</a>
            <span aria-hidden="true">→</span>
            <span className="text-[#3A2E29]">FAR/BAR Timeline Calculator</span>
          </nav>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#0D9BA3]">Free agent tool · Florida contracts</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#3A2E29] font-serif tracking-tight">FAR/BAR Contract Timeline Calculator</h1>
          <p className="mt-4 max-w-3xl text-base sm:text-lg text-slate-700 leading-relaxed">
            Answer a few questions about your deal and get every contract deadline in seconds. Weekend and federal holiday rules are built in.
            Download your timeline as a PDF and add every date to your calendar.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-8 items-start">
        {/* ---------------- Interview ---------------- */}
        <section aria-labelledby="deal-title" className="rounded-2xl border border-[#D8D2D4] bg-white p-6 sm:p-7 shadow-sm">
          <h2 id="deal-title" className="text-xl font-bold text-[#3A2E29] font-serif">Your deal</h2>

          <Question label="Which contract?">
            <Pill active={a.contract === 'asis'} onClick={() => set('contract', 'asis')}>FR/BAR AS IS</Pill>
            <Pill active={a.contract === 'standard'} onClick={() => set('contract', 'standard')}>FR/BAR Standard</Pill>
          </Question>

          <div className="py-4 border-b border-[#EFEAE6] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-sm font-bold text-[#3A2E29] sm:col-span-2">
              Property address <span className="font-normal text-slate-500">(optional, shows on your PDF)</span>
              <input value={a.address} onChange={(e) => set('address', e.target.value)} placeholder="123 Ocean Drive, Miami Beach, FL" className={`${dateInput} mt-1`} />
            </label>
            <label className="block text-sm font-bold text-[#3A2E29]">
              Effective Date
              <input type="date" value={a.effectiveDate} onChange={(e) => set('effectiveDate', e.target.value)} className={`${dateInput} mt-1`} />
            </label>
            <label className="block text-sm font-bold text-[#3A2E29]">
              Closing Date
              <input type="date" value={a.closingDate} min={a.effectiveDate || undefined} onChange={(e) => set('closingDate', e.target.value)} className={`${dateInput} mt-1`} />
            </label>
          </div>

          <Question label="How is the buyer paying?">
            <Pill active={a.financing === 'financed'} onClick={() => set('financing', 'financed')}>Financing</Pill>
            <Pill active={a.financing === 'cash'} onClick={() => set('financing', 'cash')}>Cash</Pill>
          </Question>
          {a.financing === 'financed' && (
            <Question label="Is there an appraisal contingency (Rider F)?">
              <Pill active={a.appraisalContingency} onClick={() => set('appraisalContingency', true)}>Yes</Pill>
              <Pill active={!a.appraisalContingency} onClick={() => set('appraisalContingency', false)}>No</Pill>
            </Question>
          )}

          <Question label="Is there an additional escrow deposit?">
            <Pill active={a.additionalDeposit} onClick={() => set('additionalDeposit', true)}>Yes</Pill>
            <Pill active={!a.additionalDeposit} onClick={() => set('additionalDeposit', false)}>No</Pill>
          </Question>

          <Question label="Is there an association?">
            <Pill active={a.association !== 'none'} onClick={() => setA((p) => ({ ...p, association: p.association === 'none' ? 'condo' : p.association, legal: p.association === 'none' ? 'condo' : p.legal }))}>Yes</Pill>
            <Pill active={a.association === 'none'} onClick={() => set('association', 'none')}>No</Pill>
          </Question>
          {a.association !== 'none' && (
            <>
              <Question label="Condo or HOA?" hint={a.association === 'hoa' ? 'HOA (Rider B): the seller initiates the approval process. The buyer can apply at any time, but the buyer must obtain the approval.' : 'Condo (Rider A): the buyer applies and must obtain the approval.'}>
                <Pill active={a.association === 'condo'} onClick={() => setA((p) => ({ ...p, association: 'condo', legal: 'condo' }))}>Condo</Pill>
                <Pill active={a.association === 'hoa'} onClick={() => setA((p) => ({ ...p, association: 'hoa', legal: 'lotblock' }))}>HOA</Pill>
              </Question>
              <Question label="Does the association have to approve the buyer?">
                <Pill active={a.associationApproval} onClick={() => set('associationApproval', true)}>Yes</Pill>
                <Pill active={!a.associationApproval} onClick={() => set('associationApproval', false)}>No</Pill>
              </Question>
            </>
          )}

          <Question label="How is the property legally described?" hint="Lot and block properties need the prior title policy and the seller's survey. Condo units need only the prior title policy.">
            <Pill active={a.legal === 'condo'} onClick={() => set('legal', 'condo')}>Condo unit</Pill>
            <Pill active={a.legal === 'lotblock'} onClick={() => set('legal', 'lotblock')}>Lot &amp; block</Pill>
          </Question>

          <Question label="Is the property in a flood zone?">
            <Pill active={a.floodZone} onClick={() => set('floodZone', true)}>Yes</Pill>
            <Pill active={!a.floodZone} onClick={() => set('floodZone', false)}>No</Pill>
          </Question>

          <div className="pt-4">
            <button type="button" onClick={() => setShowAdjust((s) => !s)} aria-expanded={showAdjust} className="inline-flex items-center gap-2 text-sm font-bold text-[#075960] cursor-pointer">
              {showAdjust ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
              Adjust the days to match your contract
            </button>
            {showAdjust && (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-slate-600">Defaults are the contract's standard periods. Change any number to match what's written in your contract.</p>
                {rules.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="flex-1 min-w-[10rem] text-[#3A2E29]">{r.label}</span>
                    <input
                      type="number"
                      min={0}
                      max={365}
                      aria-label={`${r.label} days`}
                      value={r.days}
                      onChange={(e) => setOverrides((o) => ({ ...o, [r.id]: { days: Math.max(0, Math.min(365, Number(e.target.value) || 0)), unit: r.unit } }))}
                      className="w-16 rounded-md border border-[#D8D2D4] px-2 py-1 text-sm"
                    />
                    <select
                      aria-label={`${r.label} day type`}
                      value={r.unit}
                      onChange={(e) => setOverrides((o) => ({ ...o, [r.id]: { days: r.days, unit: e.target.value as DayUnit } }))}
                      className="rounded-md border border-[#D8D2D4] px-2 py-1 text-sm"
                    >
                      <option value="calendar">calendar days</option>
                      <option value="business">business days</option>
                    </select>
                    <span className="text-xs text-slate-500 w-36">{r.anchor === 'effective' ? 'after Effective Date' : 'before Closing'}</span>
                  </div>
                ))}
                {Object.keys(overrides).length > 0 && (
                  <button type="button" onClick={() => setOverrides({})} className="text-xs font-bold text-slate-600 underline cursor-pointer">Reset to defaults</button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* ---------------- Timeline ---------------- */}
        <section aria-labelledby="timeline-title" aria-live="polite" className="rounded-2xl bg-[#1A1412] text-white p-6 sm:p-7 shadow-lg lg:sticky lg:top-24">
          <h2 id="timeline-title" className="text-xl font-bold font-serif">Your transaction timeline</h2>
          {!timeline ? (
            <p className="mt-4 text-sm text-white/70">
              {a.effectiveDate && a.closingDate ? 'The Closing Date needs to be after the Effective Date.' : 'Enter the Effective Date and the Closing Date to see every deadline.'}
            </p>
          ) : (
            <>
              <p className="mt-1 text-xs text-white/60">
                {a.contract === 'asis' ? 'FR/BAR AS IS' : 'FR/BAR Standard'} · Effective {formatShort(timeline.effectiveDate)} · All deadlines end at 11:59 p.m.
              </p>
              {timeline.warnings.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {timeline.warnings.map((w) => (
                    <li key={w} className="flex items-start gap-2 rounded-lg bg-[#FE7311]/15 border border-[#FE7311]/40 px-3 py-2 text-xs text-[#FFD9BD]">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              )}
              <ol className="mt-5 relative border-l-2 border-[#0D9BA3]/40 ml-2 space-y-4">
                {timeline.milestones.map((m) => (
                  <li key={m.id} className="pl-5 relative">
                    <span className={`absolute -left-[7px] top-1.5 w-3 h-3 rounded-full ${m.key ? 'bg-[#FE7311]' : 'bg-[#0D9BA3]'}`} aria-hidden="true" />
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#5FD3DA]">{formatLong(m.date)}</p>
                    <p className="font-bold text-white">
                      {m.label}
                      {m.key && <span className="ml-2 align-middle text-[10px] font-black uppercase tracking-wider text-[#FE7311]">Key milestone</span>}
                    </p>
                    <p className="text-xs text-white/65">
                      {m.who ? `${m.who} · ` : ''}
                      {`${m.days} ${m.unit === 'business' ? 'business ' : ''}${m.days === 1 ? 'day' : 'days'} ${m.anchor === 'effective' ? 'after Effective Date' : 'before Closing'}`}
                    </p>
                    {m.rolledFrom && <p className="text-xs text-[#FFD9BD] mt-0.5">{rolledText(m.rolledFrom, m.rolledReason ?? '')}</p>}
                    {m.note && <p className="text-xs text-white/55 mt-0.5">{m.note}</p>}
                  </li>
                ))}
                <li className="pl-5 relative">
                  <span className="absolute -left-[8px] top-1 w-3.5 h-3.5 rounded-full bg-[#FE7311] ring-4 ring-[#FE7311]/25" aria-hidden="true" />
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#FE7311]">{formatLong(timeline.closing.date)}</p>
                  <p className="font-bold text-white text-lg">Closing</p>
                  {timeline.closing.rolledFrom && <p className="text-xs text-[#FFD9BD]">{rolledText(timeline.closing.rolledFrom, timeline.closing.rolledReason ?? '')}</p>}
                </li>
              </ol>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button type="button" disabled={busy} onClick={() => request('pdf')} className="inline-flex items-center justify-center gap-2 bg-[#FE7311] hover:bg-[#e05f03] disabled:opacity-60 text-[#1A1412] px-5 py-3 rounded-xl font-black text-sm uppercase tracking-wider cursor-pointer">
                  <FileDown className="w-4 h-4" aria-hidden="true" /> Download PDF
                </button>
                <button type="button" disabled={busy} onClick={() => request('ics')} className="inline-flex items-center justify-center gap-2 border-2 border-white/80 hover:bg-white hover:text-[#1A1412] px-5 py-3 rounded-xl font-black text-sm uppercase tracking-wider cursor-pointer">
                  <CalendarPlus className="w-4 h-4" aria-hidden="true" /> Add to my calendar
                </button>
              </div>
              <p className="mt-2 text-[11px] text-white/50">The calendar file works with Google, Apple and Outlook calendars and reminds you 2 days before each deadline.</p>

              <p className="mt-6 pt-4 border-t border-white/10 text-[11px] italic text-white/45">
                Juggling more than one of these? An extra pair of eyes never hurts.{' '}
                <a href="/contract-to-close-services/" onClick={go('/contract-to-close-services/')} className="underline underline-offset-2 hover:text-white/80">Meet your local Hometown TC.</a>
              </p>
            </>
          )}
        </section>
      </div>

      {/* ---------------- Email gate ---------------- */}
      {pending && !unlocked && (
        <section id="farbar-unlock" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <ToolkitUnlockForm
            source={SOURCE}
            kind="farbar_calculator"
            emailTag="FARBAR Calculator"
            title={pending === 'pdf' ? 'Get your timeline PDF' : 'Get your calendar file'}
            buttonLabel={pending === 'pdf' ? 'Download my PDF' : 'Get my calendar file'}
            itemName="your timeline PDF and calendar file"
            onUnlocked={onUnlocked}
          />
        </section>
      )}

      {/* ---------------- Small HTC note + disclaimer ---------------- */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 space-y-6">
        <aside className="rounded-2xl border border-[#D8D2D4] bg-[#FAF8F5] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-[#075960]"><Star className="w-4 h-4" aria-hidden="true" /> Have you thought about The Hometown Signature?</p>
            <p className="mt-1 text-sm text-slate-700">
              We track, monitor and report on every deadline so you can stay focused on what you do best: showing homes and negotiating contracts.
            </p>
            <a href="/contract-to-close-services/" onClick={go('/contract-to-close-services/')} className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-[#FE7311] hover:underline">
              See The Hometown Signature <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
          <div>
            <p className="text-sm font-bold text-[#075960]">How much time and money would you save?</p>
            <p className="mt-1 text-sm text-slate-700">Try our Agent Business Calculator to see what leveraging your local Hometown TC could be worth.</p>
            <a href="/agent-business-calculator/" onClick={go('/agent-business-calculator/')} className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-[#FE7311] hover:underline">
              Try the calculator <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </aside>

        <p className="flex items-start gap-2 text-xs text-slate-500 leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            How the dates are counted: calendar days start the day after the Effective Date. A deadline that falls on a Saturday, Sunday or national legal
            holiday moves to 11:59 p.m. of the next business day (Paragraph 18(B)). This timeline is an administrative estimate based only on what you
            entered. Always confirm every date against the fully executed contract, riders and addenda. Hometown Transaction Coordinators is not a law
            firm and does not give legal advice. Nothing you enter here is saved or sent anywhere, except your contact details if you request the downloads.
          </span>
        </p>
      </div>
    </div>
  );
};
