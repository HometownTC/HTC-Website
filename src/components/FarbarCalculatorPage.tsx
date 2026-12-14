import React, { useMemo, useState } from 'react';
import { CalendarPlus, FileDown, AlertTriangle, ArrowRight, Info, Star, Plus, X, FileSpreadsheet, PhoneCall } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { trackHtcEvent } from '../utils/analytics';
import { readToolkitUnlocked } from '../data/agentToolkit';
import { ToolkitUnlockForm } from './ToolkitUnlockForm';
import {
  Answers,
  DEFAULT_ANSWERS,
  Anchor,
  TermSpec,
  TermValues,
  Timeline,
  activeSpecs,
  buildIcs,
  computeTimeline,
  resolveRules,
  formatLong,
  formatShort,
} from '../utils/farbarTimeline';

interface Props {
  onNavigate: (path: string) => void;
}

// Free FAR/BAR contract timeline calculator. The timeline shows on screen for everyone; the PDF and the
// calendar file are behind the Free Toolkit sign-up (Hunter "Free Toolkit" lead). After sign-up we point
// agents to their own copy of the FL FARBAR Timeline Calculator Google Sheet, or a Fit Call, so they don't
// rely on the website for every file. Everything is calculated in the visitor's browser.
// We never pre-fill negotiated terms: the agent types the days written in their contract.
const SOURCE = 'FARBAR Timeline Calculator';
const CANONICAL = 'https://hometowntc.com/farbar-timeline-calculator/';

const SHEET_COPY_URL = 'https://docs.google.com/spreadsheets/d/1Sx7jR2AsxT5YcC39wDtoROvVD_zgEoY4P0SBxotPgzM/copy';
type PendingAction = 'pdf' | 'ics' | null;

function rolledText(from: string, reason: string, direction: string = 'next'): string {
  const why = reason === 'Saturday' || reason === 'Sunday' ? 'a weekend' : reason;
  return `Moved from ${formatShort(from)} (${why}) to the ${direction === 'previous' ? 'previous' : 'next'} business day.`;
}

const COUNTING_RULE =
  'Calendar days start the day after the Effective Date, or the day before Closing when counting back. A deadline counted forward that falls on a Saturday, Sunday or national legal holiday moves to 11:59 p.m. of the next business day. On Rev. 12/26 forms (released December 7, 2026), a deadline counted back from Closing that falls on one of those days moves to the previous business day (Standard 18(F)). On earlier forms, it moves to the next business day.';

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
    `Contract: ${a.contract === 'asis' ? 'FR/BAR AS IS' : 'FR/BAR Standard'} (${a.revision === 'rev1226' ? 'Rev. 12/26' : 'earlier revision'})`,
    `Effective Date: ${formatLong(t.effectiveDate)}`,
    `Closing Date: ${formatLong(t.closing.date)}`,
  ];
  doc.text(facts.join('     '), M, y, { maxWidth: W - 2 * M });
  y += 24;

  const rows = [
    ...t.milestones.map((m) => ({ date: m.date, label: m.label, who: m.who ?? '', note: [m.rolledFrom ? rolledText(m.rolledFrom, m.rolledReason ?? '', m.rolledDirection) : '', m.note ?? ''].filter(Boolean).join(' '), key: !!m.key })),
    { date: t.closing.date, label: 'Closing', who: 'All parties', note: t.closing.rolledFrom ? rolledText(t.closing.rolledFrom, t.closing.rolledReason ?? '', t.closing.rolledDirection) : '', key: true },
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
    COUNTING_RULE + ' This timeline is an administrative estimate based only on the information entered. Always confirm every date against the fully executed contract, riders and addenda. Hometown Transaction Coordinators is not a law firm and does not give legal advice.';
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

const YesNo: React.FC<{ value: boolean; onChange: (v: boolean) => void }> = ({ value, onChange }) => (
  <>
    <Pill active={value} onClick={() => onChange(true)}>Yes</Pill>
    <Pill active={!value} onClick={() => onChange(false)}>No</Pill>
  </>
);

const Step: React.FC<{ n: number; title: string; help: string; children: React.ReactNode }> = ({ n, title, help, children }) => (
  <section className="rounded-2xl border border-[#D8D2D4] bg-white p-5 sm:p-6 shadow-sm">
    <div className="flex items-start gap-3">
      <span className="shrink-0 w-8 h-8 rounded-full bg-[#FE7311] text-[#1A1412] font-black flex items-center justify-center" aria-hidden="true">{n}</span>
      <div>
        <h2 className="text-lg font-bold text-[#3A2E29] font-serif">Step {n}: {title}</h2>
        <p className="text-sm text-slate-600 mt-0.5">{help}</p>
      </div>
    </div>
    <div className="mt-2">{children}</div>
  </section>
);

/** One "how many days?" box. Agreed terms start empty and are flagged until filled. */
const DaysBox: React.FC<{ spec: TermSpec; value: { days?: string; anchor?: Anchor }; onChange: (v: { days?: string; anchor?: Anchor }) => void }> = ({ spec, value, onChange }) => {
  const days = value.days ?? (spec.defaultDays === null ? '' : String(spec.defaultDays));
  const anchor = value.anchor ?? spec.anchor;
  const empty = days.trim() === '';
  return (
    <div className={`mt-3 rounded-xl border p-3 ${empty ? 'border-[#FE7311] bg-[#FFF4EC]' : 'border-[#D8D2D4] bg-[#FAF8F5]'}`}>
      <p className="text-sm font-bold text-[#3A2E29]">{spec.label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-slate-700">{spec.defaultDays === null ? 'How many days did they agree to?' : 'Days:'}</span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={365}
          placeholder="Days"
          aria-label={`${spec.label}: number of days`}
          value={days}
          onChange={(e) => onChange({ ...value, days: e.target.value })}
          className="w-20 rounded-md border border-[#D8D2D4] bg-white px-2 py-1.5 text-sm font-bold"
        />
        <select
          aria-label={`${spec.label}: counted from`}
          value={anchor}
          onChange={(e) => onChange({ ...value, anchor: e.target.value as Anchor })}
          className="rounded-md border border-[#D8D2D4] bg-white px-2 py-1.5 text-sm"
        >
          <option value="effective">days after the Effective Date</option>
          <option value="closing">days before Closing</option>
        </select>
      </div>
      {empty && <p className="mt-1 text-xs font-semibold text-[#B45309]">Type the number of days from your contract.</p>}
      {!empty && spec.defaultDays !== null && <p className="mt-1 text-xs text-slate-500">This is the standard number. Change it only if your contract says something different.</p>}
    </div>
  );
};

export const FarbarCalculatorPage: React.FC<Props> = ({ onNavigate }) => {
  usePageSeo({
    title: 'Free FAR/BAR Contract Deadline Calculator for Florida Agents | Hometown TC',
    description:
      'Calculate every FAR/BAR AS IS and Standard contract deadline in seconds: escrow, inspection, loan approval, association approval, riders and more, with weekend and holiday rules built in. Download a PDF and calendar file.',
    canonicalUrl: CANONICAL,
    breadcrumbs: [
      { name: 'Home', url: 'https://hometowntc.com/' },
      { name: 'Free Agent Toolkit', url: 'https://hometowntc.com/resources/free-guides-downloads/' },
      { name: 'FAR/BAR Timeline Calculator', url: CANONICAL },
    ],
  });

  const [a, setA] = useState<Answers>(DEFAULT_ANSWERS);
  const [values, setValues] = useState<TermValues>({});
  const [unlocked, setUnlocked] = useState<boolean>(() => readToolkitUnlocked());
  const [pending, setPending] = useState<PendingAction>(null);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [customName, setCustomName] = useState('');

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((prev) => ({ ...prev, [k]: v }));

  const specs = useMemo(() => activeSpecs(a), [a]);
  const byId = useMemo(() => Object.fromEntries(specs.map((sp) => [sp.id, sp])), [specs]);
  const { rules, missing } = useMemo(() => resolveRules(specs, values), [specs, values]);

  const datesReady = !!a.effectiveDate && !!a.closingDate && a.closingDate > a.effectiveDate;
  const timeline = useMemo(() => (datesReady ? computeTimeline(a, rules) : null), [a, rules, datesReady]);

  const box = (id: string) =>
    byId[id] ? <DaysBox key={id} spec={byId[id]} value={values[id] ?? {}} onChange={(v) => setValues((prev) => ({ ...prev, [id]: v }))} /> : null;

  const go = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(path);
  };

  const addCustom = () => {
    const name = customName.trim();
    if (!name) return;
    set('custom', [...a.custom, { id: `custom-${Date.now()}`, name }]);
    setCustomName('');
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
    if (missing.length > 0) {
      document.getElementById('farbar-missing')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (unlocked) {
      void run(action);
    } else {
      setPending(action);
      setTimeout(() => document.getElementById('farbar-unlock')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
    }
  };

  const onUnlocked = () => {
    setUnlocked(true);
    setJustUnlocked(true);
    const action = pending;
    setPending(null);
    if (action) void run(action);
  };

  const dateInput =
    'w-full rounded-lg border border-[#D8D2D4] bg-white px-4 py-2.5 text-sm text-[#1A1412] focus:outline-none focus:ring-2 focus:ring-[#0D9BA3]';
  const q = 'pt-4 mt-4 border-t border-[#EFEAE6]';
  const qLabel = 'text-sm font-bold text-[#3A2E29]';
  const pills = 'mt-2 flex flex-wrap gap-2';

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
            Have your signed contract next to you. Answer the questions in Steps 1 to 4 and type the days from your contract.
            Your dates show up on the right as you go.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-8 items-start">
        {/* ---------------- Interview ---------------- */}
        <div className="space-y-5">
          <Step n={1} title="Start with your dates" help="Pick your contract and type the two dates from page 1.">
            <p className={`${qLabel} mt-3`}>Which contract did you use?</p>
            <div className={pills}>
              <Pill active={a.contract === 'asis'} onClick={() => set('contract', 'asis')}>FR/BAR AS IS</Pill>
              <Pill active={a.contract === 'standard'} onClick={() => set('contract', 'standard')}>FR/BAR Standard</Pill>
            </div>
            <p className={`${qLabel} ${q}`}>What does the footer say? <span className="font-normal text-slate-500">(bottom of every page)</span></p>
            <div className={pills}>
              <Pill active={a.revision === 'rev1226'} onClick={() => set('revision', 'rev1226')}>Rev. 12/26 (ASIS-8 or FloridaBar-8)</Pill>
              <Pill active={a.revision === 'earlier'} onClick={() => set('revision', 'earlier')}>An earlier revision</Pill>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {a.revision === 'rev1226'
                ? 'New form: a deadline counted back from Closing that lands on a weekend or holiday moves earlier, to the previous business day.'
                : 'Earlier form: every deadline that lands on a weekend or holiday moves to the next business day.'}
            </p>
            <div className={`${q} grid grid-cols-1 sm:grid-cols-2 gap-4`}>
              <label className={`block ${qLabel} sm:col-span-2`}>
                Property address <span className="font-normal text-slate-500">(optional, prints on your PDF)</span>
                <input value={a.address} onChange={(e) => set('address', e.target.value)} placeholder="123 Ocean Drive, Miami Beach, FL" className={`${dateInput} mt-1`} />
              </label>
              <label className={`block ${qLabel}`}>
                Effective Date
                <input type="date" value={a.effectiveDate} onChange={(e) => set('effectiveDate', e.target.value)} className={`${dateInput} mt-1`} />
              </label>
              <label className={`block ${qLabel}`}>
                Closing Date
                <input type="date" value={a.closingDate} min={a.effectiveDate || undefined} onChange={(e) => set('closingDate', e.target.value)} className={`${dateInput} mt-1`} />
              </label>
            </div>
          </Step>

          <Step n={2} title="Tell us about your contract to fill in the dates" help="Answer each question. When a box asks for days, type the number written in your contract.">
            <div className="mt-3">
              <p className={qLabel}>Is the buyer paying cash or getting a loan? (Paragraph 8)</p>
              <div className={pills}>
                <Pill active={a.financing === 'cash'} onClick={() => set('financing', 'cash')}>Cash</Pill>
                <Pill active={a.financing === 'financed'} onClick={() => set('financing', 'financed')}>Loan (financing)</Pill>
              </div>
              {a.financing === 'cash' && <p className="mt-2 text-xs text-slate-500">Cash deal: no loan dates to add.</p>}
              {box('loanApp')}
              {box('loanApproval')}
            </div>

            <div className={q}>
              <p className={qLabel}>Does the buyer have an inspection period?</p>
              <div className={pills}>
                <Pill active={a.inspection === 'agreed'} onClick={() => set('inspection', 'agreed')}>Yes</Pill>
                <Pill active={a.inspection === 'waived'} onClick={() => set('inspection', 'waived')}>No, it was waived</Pill>
              </div>
              {box('inspection')}
            </div>

            <div className={q}>
              <p className={qLabel}>Is there an additional escrow deposit?</p>
              <div className={pills}><YesNo value={a.additionalDeposit} onChange={(v) => set('additionalDeposit', v)} /></div>
              {box('escrow2')}
            </div>

            <div className={q}>
              <p className={qLabel}>Is the property a condo, in an HOA, or neither?</p>
              <div className={pills}>
                <Pill active={a.association === 'condo'} onClick={() => set('association', 'condo')}>Condo</Pill>
                <Pill active={a.association === 'hoa'} onClick={() => set('association', 'hoa')}>HOA</Pill>
                <Pill active={a.association === 'none'} onClick={() => set('association', 'none')}>Neither</Pill>
              </div>
              {box('assocInit')}
              {box('assocApproval')}
            </div>

            <div className={q}>
              <p className={qLabel}>Does the property sell with tenants? (Paragraph 6(b))</p>
              <div className={pills}><YesNo value={a.tenants} onChange={(v) => set('tenants', v)} /></div>
              {a.tenants && <p className="mt-2 text-xs text-slate-500">We added the lease copy and the tenant estoppel or seller affidavit. Check their days in Step 4.</p>}
            </div>

            <div className={q}>
              <p className={qLabel}>Is the property in a flood zone?</p>
              <div className={pills}><YesNo value={a.floodZone} onChange={(v) => set('floodZone', v)} /></div>
            </div>
          </Step>

          <Step n={3} title="Add any riders or extra terms" help="Tap Yes for each one that is in your contract. Skip the ones that aren't.">
            <div className="mt-3">
              <p className={qLabel}>Appraisal contingency (Rider F)?</p>
              <div className={pills}><YesNo value={a.riderF} onChange={(v) => set('riderF', v)} /></div>
              {box('riderF')}
            </div>
            <div className={q}>
              <p className={qLabel}>Homeowner's insurance contingency (Rider H)?</p>
              <div className={pills}><YesNo value={a.riderH} onChange={(v) => set('riderH', v)} /></div>
              {box('riderH')}
            </div>
            <div className={q}>
              <p className={qLabel}>Lead-based paint (Rider P)?</p>
              <div className={pills}><YesNo value={a.riderP} onChange={(v) => setA((p) => ({ ...p, riderP: v, riskAssessment: v ? p.riskAssessment : false }))} /></div>
              {a.riderP && (
                <>
                  <p className={`${qLabel} mt-3`}>Did the buyer agree to a risk assessment?</p>
                  <div className={pills}><YesNo value={a.riskAssessment} onChange={(v) => set('riskAssessment', v)} /></div>
                  {box('riskAssessment')}
                </>
              )}
            </div>
            <div className={q}>
              <p className={qLabel}>Is attorney review required? Tap all that apply.</p>
              <div className={pills}>
                <Pill active={a.buyerAttorney} onClick={() => set('buyerAttorney', !a.buyerAttorney)}>Buyer's attorney</Pill>
                <Pill active={a.sellerAttorney} onClick={() => set('sellerAttorney', !a.sellerAttorney)}>Seller's attorney</Pill>
              </div>
              {box('buyerAttorney')}
              {box('sellerAttorney')}
            </div>
            <div className={q}>
              <p className={qLabel}>Will the buyer occupy the property before closing?</p>
              <div className={pills}><YesNo value={a.buyerPreOccupancy} onChange={(v) => set('buyerPreOccupancy', v)} /></div>
              {box('preOccupancy')}
            </div>
            <div className={q}>
              <p className={qLabel}>Will the seller stay at the property after closing?</p>
              <div className={pills}><YesNo value={a.sellerPostOccupancy} onChange={(v) => set('sellerPostOccupancy', v)} /></div>
              {box('postOccupancy')}
            </div>
            <div className={q}>
              <p className={qLabel}>Any other date in your contract? Add it here.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }}
                  placeholder="Example: Furniture inventory"
                  aria-label="Name of the extra term"
                  className={`${dateInput} flex-1 min-w-[12rem]`}
                />
                <button type="button" onClick={addCustom} className="inline-flex items-center gap-1 rounded-lg bg-[#075960] text-white px-4 py-2 text-sm font-bold cursor-pointer">
                  <Plus className="w-4 h-4" aria-hidden="true" /> Add
                </button>
              </div>
              {a.custom.map((c) => (
                <div key={c.id} className="relative">
                  {box(c.id)}
                  <button type="button" onClick={() => set('custom', a.custom.filter((x) => x.id !== c.id))} aria-label={`Remove ${c.name}`} className="absolute top-2 right-2 text-slate-500 hover:text-[#B42318] cursor-pointer">
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </Step>

          <Step n={4} title="Check the standard dates" help="These come from the contract form. We filled in the standard days. Change a number only if your contract says something different.">
            {specs.filter((sp) => sp.group === 'defaults').map((sp) => box(sp.id))}
          </Step>
        </div>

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
              {missing.length > 0 && (
                <div id="farbar-missing" className="mt-4 rounded-lg bg-[#FE7311]/15 border border-[#FE7311]/40 px-3 py-2 text-xs text-[#FFD9BD]">
                  <p className="font-bold flex items-center gap-2"><AlertTriangle className="w-4 h-4" aria-hidden="true" /> Type the days for {missing.length === 1 ? 'this date' : `these ${missing.length} dates`} to finish your timeline:</p>
                  <ul className="mt-1 list-disc pl-6">{missing.map((m) => <li key={m.id}>{m.label}</li>)}</ul>
                </div>
              )}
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
                    {m.rolledFrom && <p className="text-xs text-[#FFD9BD] mt-0.5">{rolledText(m.rolledFrom, m.rolledReason ?? '', m.rolledDirection)}</p>}
                    {m.note && <p className="text-xs text-white/55 mt-0.5">{m.note}</p>}
                  </li>
                ))}
                <li className="pl-5 relative">
                  <span className="absolute -left-[8px] top-1 w-3.5 h-3.5 rounded-full bg-[#FE7311] ring-4 ring-[#FE7311]/25" aria-hidden="true" />
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#FE7311]">{formatLong(timeline.closing.date)}</p>
                  <p className="font-bold text-white text-lg">Closing</p>
                  {timeline.closing.rolledFrom && <p className="text-xs text-[#FFD9BD]">{rolledText(timeline.closing.rolledFrom, timeline.closing.rolledReason ?? '', timeline.closing.rolledDirection)}</p>}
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
              {missing.length > 0 && <p className="mt-2 text-xs font-semibold text-[#FFD9BD]">Fill in the missing days first, then download.</p>}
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
            emailTag="Free Toolkit - FARBAR Calculator"
            title={pending === 'pdf' ? 'Get your timeline PDF' : 'Get your calendar file'}
            buttonLabel={pending === 'pdf' ? 'Download my PDF' : 'Get my calendar file'}
            itemName="your timeline PDF and calendar file"
            onUnlocked={onUnlocked}
          />
        </section>
      )}

      {/* ---------------- After sign-up: use the free Google Sheet, or let HTC track it ---------------- */}
      {unlocked && justUnlocked && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div className="rounded-2xl border-2 border-[#075960] bg-[#F1F8F8] p-6">
            <h2 className="text-xl font-bold text-[#3A2E29] font-serif">You're in! Your Free Agent Toolkit is on its way to your email.</h2>
            <p className="mt-1 text-sm text-slate-700">For your next contracts, use your own free copy of our FAR/BAR Timeline Calculator in Google Sheets. Or let us do it for you.</p>
            <div className="mt-4 flex flex-col sm:flex-row gap-3">
              <a href={SHEET_COPY_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackHtcEvent('guide_download', { source: SOURCE, label: 'Sheet copy' })}
                className="inline-flex items-center justify-center gap-2 bg-[#075960] hover:bg-[#05464c] text-white px-5 py-3 rounded-xl font-black text-sm uppercase tracking-wider">
                <FileSpreadsheet className="w-4 h-4" aria-hidden="true" /> Make my free copy (Google Sheets)
              </a>
              <a href="/book/" onClick={go('/book/')}
                className="inline-flex items-center justify-center gap-2 bg-[#FE7311] hover:bg-[#e05f03] text-[#1A1412] px-5 py-3 rounded-xl font-black text-sm uppercase tracking-wider">
                <PhoneCall className="w-4 h-4" aria-hidden="true" /> Book a 15-minute Fit Call
              </a>
            </div>
            <p className="mt-2 text-xs text-slate-600">The Google Sheet is free and needs a Google account. On a Fit Call, we'll show you how we track, monitor and report every date from contract to close.</p>
          </div>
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
            How the dates are counted: {COUNTING_RULE} This timeline is an administrative estimate based only on what you
            entered. Always confirm every date against the fully executed contract, riders and addenda. Hometown Transaction Coordinators is not a law
            firm and does not give legal advice. Nothing you enter here is saved or sent anywhere, except your contact details if you request the downloads.
          </span>
        </p>
      </div>
    </div>
  );
};
