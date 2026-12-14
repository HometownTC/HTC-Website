// FAR/BAR contract timeline engine (Florida Realtors/Florida Bar "AS IS" and Standard contracts).
//
// Rules built in (Standard 18(F) "Time"):
// - Calendar days are counted starting the day AFTER the Effective Date (or the day BEFORE the Closing Date).
// - A deadline counted forward that ends on a Saturday, Sunday or holiday (5 U.S.C. 6103) moves to
//   11:59 p.m. of the next business day. A date written into the contract (the Closing Date) does too.
// - Rev. 12/26 forms (ASIS-8 / FloridaBar-8, released Dec. 7, 2026): a deadline counted BACK from
//   Closing that ends on a weekend or holiday moves to the PREVIOUS business day (Standard F(ii)(b)).
//   Earlier forms had no backward rule, so for them every deadline moves to the next business day.
// - Federal holidays use their observed dates (Saturday -> Friday, Sunday -> Monday), the same as
//   HTC's FL FARBAR Timeline Calculator Google Sheet.
//
// All dates are plain calendar dates ("YYYY-MM-DD") handled in UTC so time zones and daylight
// saving time can never shift a deadline by a day.

export type DayUnit = 'calendar' | 'business';
export type Anchor = 'effective' | 'closing';

export interface MilestoneRule {
  id: string;
  label: string;
  who?: string; // who acts, e.g. "Seller", "Buyer"
  anchor: Anchor; // counted after Effective Date or before Closing
  days: number;
  unit: DayUnit;
  key?: boolean; // key milestone: gets the HTC nudge in the calendar file
  note?: string; // short plain-English note shown under the date
}

export interface ComputedMilestone extends MilestoneRule {
  date: string; // final deadline, YYYY-MM-DD
  rolledFrom?: string; // the raw date when it moved off a weekend or holiday
  rolledReason?: string; // "Saturday", "Sunday" or the holiday name
  rolledDirection?: RollDirection; // moved to the next or the previous business day
}

export type RollDirection = 'next' | 'previous';
export type FormRevision = 'rev1226' | 'earlier';

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------
export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(iso: string, n: number): string {
  const d = parseISO(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toISO(d);
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function formatLong(iso: string): string {
  const d = parseISO(iso);
  return `${WEEKDAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function formatShort(iso: string): string {
  const d = parseISO(iso);
  return `${WEEKDAYS[d.getUTCDay()].slice(0, 3)}, ${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCDate()}`;
}

// nth weekday of a month (weekday 0=Sun), n=-1 means last
function nthWeekday(year: number, month: number, weekday: number, n: number): Date {
  if (n > 0) {
    const first = new Date(Date.UTC(year, month, 1));
    const offset = (weekday - first.getUTCDay() + 7) % 7;
    return new Date(Date.UTC(year, month, 1 + offset + (n - 1) * 7));
  }
  const last = new Date(Date.UTC(year, month + 1, 0));
  const offset = (last.getUTCDay() - weekday + 7) % 7;
  return new Date(Date.UTC(year, month, last.getUTCDate() - offset));
}

function observed(d: Date): Date {
  const day = d.getUTCDay();
  const o = new Date(d);
  if (day === 6) o.setUTCDate(o.getUTCDate() - 1);
  if (day === 0) o.setUTCDate(o.getUTCDate() + 1);
  return o;
}

const holidayCache = new Map<number, Map<string, string>>();

// Observed federal holidays for one year (5 U.S.C. 6103), keyed by YYYY-MM-DD.
export function federalHolidays(year: number): Map<string, string> {
  const cached = holidayCache.get(year);
  if (cached) return cached;
  const list: [Date, string][] = [
    [observed(new Date(Date.UTC(year, 0, 1))), "New Year's Day"],
    [nthWeekday(year, 0, 1, 3), 'Martin Luther King Jr. Day'],
    [nthWeekday(year, 1, 1, 3), "Washington's Birthday"],
    [nthWeekday(year, 4, 1, -1), 'Memorial Day'],
    [observed(new Date(Date.UTC(year, 5, 19))), 'Juneteenth'],
    [observed(new Date(Date.UTC(year, 6, 4))), 'Independence Day'],
    [nthWeekday(year, 8, 1, 1), 'Labor Day'],
    [nthWeekday(year, 9, 1, 2), 'Columbus Day'],
    [observed(new Date(Date.UTC(year, 10, 11))), 'Veterans Day'],
    [nthWeekday(year, 10, 4, 4), 'Thanksgiving Day'],
    [observed(new Date(Date.UTC(year, 11, 25))), 'Christmas Day'],
  ];
  const map = new Map<string, string>();
  list.forEach(([d, name]) => map.set(toISO(d), name));
  // New Year's Day of the next year observed on Friday, Dec 31 of this year
  const nextNewYear = observed(new Date(Date.UTC(year + 1, 0, 1)));
  if (nextNewYear.getUTCFullYear() === year) map.set(toISO(nextNewYear), "New Year's Day (observed)");
  holidayCache.set(year, map);
  return map;
}

/** Why a date is not a business day: "Saturday", "Sunday", a holiday name, or null if it is one. */
export function nonBusinessReason(iso: string): string | null {
  const d = parseISO(iso);
  const day = d.getUTCDay();
  if (day === 6) return 'Saturday';
  if (day === 0) return 'Sunday';
  return federalHolidays(d.getUTCFullYear()).get(iso) ?? null;
}

export function nextBusinessDay(iso: string): string {
  let cur = iso;
  while (nonBusinessReason(cur)) cur = addDays(cur, 1);
  return cur;
}

export function previousBusinessDay(iso: string): string {
  let cur = iso;
  while (nonBusinessReason(cur)) cur = addDays(cur, -1);
  return cur;
}

function addBusinessDays(iso: string, n: number): string {
  const step = n >= 0 ? 1 : -1;
  let left = Math.abs(n);
  let cur = iso;
  while (left > 0) {
    cur = addDays(cur, step);
    if (!nonBusinessReason(cur)) left--;
  }
  return cur;
}

/** Apply Standard 18(F): a weekend or holiday deadline moves to the next (or, counting back from
 *  Closing on Rev. 12/26 forms, the previous) business day. */
export function roll(
  raw: string,
  direction: RollDirection = 'next'
): { date: string; rolledFrom?: string; rolledReason?: string; rolledDirection?: RollDirection } {
  const reason = nonBusinessReason(raw);
  if (!reason) return { date: raw };
  const date = direction === 'previous' ? previousBusinessDay(raw) : nextBusinessDay(raw);
  return { date, rolledFrom: raw, rolledReason: reason, rolledDirection: direction };
}

// ---------------------------------------------------------------------------
// Interview answers -> milestone list
// ---------------------------------------------------------------------------
// HTC does not interpret the contract for the agent. Terms the parties negotiate (loan, inspection,
// association, Riders F and H, additional deposit) start BLANK: the agent enters the days they agreed.
// Only the form's own fixed or rider defaults are pre-filled (and can still be changed).
export interface CustomTerm {
  id: string;
  name: string;
}

export interface Answers {
  contract: 'asis' | 'standard';
  revision: FormRevision; // Rev. 12/26 (Dec. 7, 2026) or an earlier form
  address: string;
  effectiveDate: string; // YYYY-MM-DD
  closingDate: string; // YYYY-MM-DD
  additionalDeposit: boolean;
  financing: 'cash' | 'financed';
  inspection: 'agreed' | 'waived';
  association: 'none' | 'condo' | 'hoa';
  tenants: boolean; // Paragraph 6(b)
  floodZone: boolean;
  riderF: boolean;
  riderH: boolean;
  riderP: boolean;
  riskAssessment: boolean;
  buyerAttorney: boolean;
  sellerAttorney: boolean;
  buyerPreOccupancy: boolean; // buyer occupies before closing
  sellerPostOccupancy: boolean; // seller stays after closing
  custom: CustomTerm[];
}

export const DEFAULT_ANSWERS: Answers = {
  contract: 'asis',
  revision: 'rev1226',
  address: '',
  effectiveDate: '',
  closingDate: '',
  additionalDeposit: false,
  financing: 'financed',
  inspection: 'agreed',
  association: 'none',
  tenants: false,
  floodZone: false,
  riderF: false,
  riderH: false,
  riderP: false,
  riskAssessment: false,
  buyerAttorney: false,
  sellerAttorney: false,
  buyerPreOccupancy: false,
  sellerPostOccupancy: false,
  custom: [],
};

export interface TermSpec {
  id: string;
  label: string;
  who?: string;
  anchor: Anchor;
  defaultDays: number | null; // null = agreed term, agent must enter the days
  key?: boolean;
  note?: string;
  group: 'deal' | 'defaults' | 'riders';
}

/** Every milestone that applies to this deal, in interview order. */
export function activeSpecs(a: Answers): TermSpec[] {
  const s: TermSpec[] = [];
  const isCondo = a.association === 'condo';
  s.push({ id: 'escrow', label: 'Initial escrow deposit due', who: 'Buyer', anchor: 'effective', defaultDays: 3, group: 'defaults', note: 'If not made with the offer.' });
  if (a.additionalDeposit) s.push({ id: 'escrow2', label: 'Additional escrow deposit due', who: 'Buyer', anchor: 'effective', defaultDays: null, group: 'deal' });
  if (a.financing === 'financed') {
    s.push({ id: 'loanApp', label: 'Loan application', who: 'Buyer', anchor: 'effective', defaultDays: null, group: 'deal' });
    s.push({ id: 'loanApproval', label: 'Loan approval', who: 'Buyer', anchor: 'effective', defaultDays: null, group: 'deal', key: true });
  }
  if (a.inspection === 'agreed') s.push({ id: 'inspection', label: 'Inspection Period ends', who: 'Buyer', anchor: 'effective', defaultDays: null, group: 'deal', key: true });
  if (a.association === 'condo') {
    s.push({ id: 'assocInit', label: 'Seller initiates and buyer applies for association approval', who: 'Seller & Buyer', anchor: 'effective', defaultDays: null, group: 'deal' });
  }
  if (a.association === 'hoa') {
    s.push({ id: 'assocInit', label: 'Seller initiates association approval', who: 'Seller', anchor: 'effective', defaultDays: null, group: 'deal' });
  }
  if (a.association !== 'none') {
    s.push({ id: 'assocApproval', label: 'Buyer receives association approval', who: 'Buyer', anchor: 'closing', defaultDays: null, group: 'deal', key: true });
  }
  // Title & survey: condo units need only the prior title policy; lot and block needs the survey too.
  s.push({ id: 'priorTitle', label: isCondo ? 'Prior title policy' : 'Prior title policy & existing survey', who: 'Seller', anchor: 'effective', defaultDays: 5, group: 'defaults' });
  if (a.financing === 'financed' && !isCondo) {
    s.push({ id: 'survey', label: 'Buyer orders / receives survey', who: 'Buyer', anchor: 'closing', defaultDays: 5, group: 'defaults' });
  }
  s.push({ id: 'titleCommitment', label: 'Title commitment delivered', who: 'Closing agent', anchor: 'closing', defaultDays: 15, group: 'defaults' });
  if (a.floodZone) s.push({ id: 'flood', label: 'Flood zone determination', who: 'Buyer', anchor: 'effective', defaultDays: 20, group: 'defaults', key: true });
  if (a.tenants) {
    s.push({ id: 'lease', label: 'Copy of lease agreement(s) to buyer (6B)', who: 'Seller', anchor: 'effective', defaultDays: 5, group: 'defaults' });
    s.push({ id: 'estoppel', label: 'Tenant estoppel or seller affidavit (6B)', who: 'Seller', anchor: 'closing', defaultDays: 10, group: 'defaults' });
  }
  if (a.riderF) s.push({ id: 'riderF', label: 'Appraisal contingency (Rider F)', who: 'Buyer', anchor: 'effective', defaultDays: null, group: 'riders', key: true });
  if (a.riderH) s.push({ id: 'riderH', label: 'Homeowner\'s insurance contingency (Rider H)', who: 'Buyer', anchor: 'effective', defaultDays: null, group: 'riders', key: true });
  if (a.riderP && a.riskAssessment) s.push({ id: 'riskAssessment', label: 'Lead-based paint risk assessment (Rider P)', who: 'Buyer', anchor: 'effective', defaultDays: 10, group: 'riders' });
  if (a.buyerAttorney) s.push({ id: 'buyerAttorney', label: 'Buyer attorney review', who: 'Buyer', anchor: 'effective', defaultDays: 3, group: 'riders' });
  if (a.sellerAttorney) s.push({ id: 'sellerAttorney', label: 'Seller attorney review', who: 'Seller', anchor: 'effective', defaultDays: 3, group: 'riders' });
  if (a.buyerPreOccupancy) {
    s.push({ id: 'preOccupancy', label: 'Pre-closing occupancy agreement signed (buyer moves in early)', who: 'Buyer & Seller', anchor: 'closing', defaultDays: 10, group: 'riders' });
  }
  if (a.sellerPostOccupancy) {
    s.push({ id: 'postOccupancy', label: 'Post-closing occupancy agreement signed (seller stays after closing)', who: 'Buyer & Seller', anchor: 'closing', defaultDays: 10, group: 'riders' });
  }
  a.custom.forEach((c) => s.push({ id: c.id, label: c.name.trim() || 'Additional term', anchor: 'effective', defaultDays: null, group: 'riders' }));
  return s;
}

export type TermValues = Record<string, { days?: string; anchor?: Anchor }>;

/** Turns the specs plus the agent's entries into rules; lists the agreed terms still missing days. */
export function resolveRules(specs: TermSpec[], values: TermValues): { rules: MilestoneRule[]; missing: TermSpec[] } {
  const rules: MilestoneRule[] = [];
  const missing: TermSpec[] = [];
  specs.forEach((sp) => {
    const v = values[sp.id] ?? {};
    const raw = v.days ?? (sp.defaultDays === null ? '' : String(sp.defaultDays));
    const days = raw.trim() === '' ? NaN : Number(raw);
    if (!Number.isFinite(days) || days < 0) {
      missing.push(sp);
      return;
    }
    rules.push({ id: sp.id, label: sp.label, who: sp.who, anchor: v.anchor ?? sp.anchor, days: Math.round(days), unit: 'calendar', key: sp.key, note: sp.note });
  });
  return { rules, missing };
}

export interface Timeline {
  effectiveDate: string;
  closing: { date: string; rolledFrom?: string; rolledReason?: string; rolledDirection?: RollDirection };
  milestones: ComputedMilestone[];
  warnings: string[];
}

export function computeTimeline(a: Answers, rules: MilestoneRule[]): Timeline {
  const warnings: string[] = [];
  const closing = roll(a.closingDate);
  if (closing.rolledFrom) {
    warnings.push(`The Closing Date you entered falls on a ${closing.rolledReason}, so under Standard 18(F) it moves to ${formatLong(closing.date)}.`);
  }
  const backDirection: RollDirection = a.revision === 'rev1226' ? 'previous' : 'next';
  const milestones: ComputedMilestone[] = rules.map((rule) => {
    let raw: string;
    if (rule.anchor === 'effective') {
      raw = rule.unit === 'business' ? addBusinessDays(a.effectiveDate, rule.days) : addDays(a.effectiveDate, rule.days);
    } else {
      raw = rule.unit === 'business' ? addBusinessDays(closing.date, -rule.days) : addDays(closing.date, -rule.days);
    }
    const rolled = roll(raw, rule.anchor === 'closing' ? backDirection : 'next');
    return { ...rule, ...rolled };
  });
  milestones.forEach((m) => {
    if (m.date > closing.date) warnings.push(`${m.label} lands after the Closing Date. Check the contract terms.`);
    if (m.date <= a.effectiveDate) warnings.push(`${m.label} lands on or before the Effective Date. Check the Closing Date and the days entered.`);
  });
  milestones.sort((x, y) => (x.date === y.date ? 0 : x.date < y.date ? -1 : 1));
  return { effectiveDate: a.effectiveDate, closing, milestones, warnings };
}

// ---------------------------------------------------------------------------
// Calendar file (.ics) — opens in Google, Apple and Outlook calendars
// ---------------------------------------------------------------------------
const NUDGES: Record<string, string> = {
  inspection: 'Inspection deadlines wait for no one. Have you thought about a transaction coordinator to keep watch for you? An extra pair of eyes never hurts.',
  loanApproval: 'Loan approval day. Have you thought about a transaction coordinator to chase the lender for you? An extra pair of eyes never hurts.',
  assocApproval: 'Association approvals love to run late. Have you thought about a transaction coordinator to follow up for you? An extra pair of eyes never hurts.',
  riderH: 'Insurance contingency deadline today. Have you thought about a transaction coordinator to track this for you? An extra pair of eyes never hurts.',
  flood: 'Flood zone check today. Have you thought about a transaction coordinator to manage this for you? An extra pair of eyes never hurts.',
  riderF: 'Appraisal deadline today. Have you thought about a transaction coordinator to track this for you? An extra pair of eyes never hurts.',
  closing: 'Closing day! Next time, have you thought about a transaction coordinator to carry the file for you? An extra pair of eyes never hurts.',
};
const NUDGE_LINK = 'Hometown Transaction Coordinators: https://hometowntc.com/contract-to-close-services/';

function icsEscape(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

// Lines longer than 75 octets must be folded (RFC 5545).
function fold(line: string): string {
  const out: string[] = [];
  let cur = line;
  while (cur.length > 74) {
    out.push(cur.slice(0, 74));
    cur = ' ' + cur.slice(74);
  }
  out.push(cur);
  return out.join('\r\n');
}

export function buildIcs(a: Answers, t: Timeline): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const where = a.address.trim();
  const prefix = where ? `${where.split(',')[0]}: ` : '';
  const uidBase = `${a.effectiveDate}-${Math.random().toString(36).slice(2, 10)}`;
  const events: { id: string; title: string; date: string; desc: string; key: boolean }[] = [
    ...t.milestones.map((m) => ({
      id: m.id,
      title: `${prefix}${m.label}`,
      date: m.date,
      key: !!m.key,
      desc: [
        `Deadline: 11:59 p.m. ${formatLong(m.date)}.`,
        m.who ? `Who acts: ${m.who}.` : '',
        m.rolledFrom ? `Moved from ${formatLong(m.rolledFrom)} (${m.rolledReason === 'Saturday' || m.rolledReason === 'Sunday' ? 'a weekend' : m.rolledReason}) to the next business day under Paragraph 18(F).` : '',
        m.note ?? '',
        'Confirm every date against the fully executed contract, riders and addenda.',
        m.key ? `\n${NUDGES[m.id] ?? NUDGES.inspection}\n${NUDGE_LINK}` : '',
      ].filter(Boolean).join('\n'),
    })),
    {
      id: 'closing',
      title: `${prefix}Closing`,
      date: t.closing.date,
      key: true,
      desc: [`Closing Date: ${formatLong(t.closing.date)}.`, `\n${NUDGES.closing}\n${NUDGE_LINK}`].join('\n'),
    },
  ];
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hometown Transaction Coordinators//FARBAR Timeline Calculator//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(`Contract timeline${where ? ' - ' + where : ''}`)}`,
  ];
  events.forEach((e, i) => {
    const start = e.date.replace(/-/g, '');
    const end = addDays(e.date, 1).replace(/-/g, '');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${uidBase}-${i}-${e.id}@hometowntc.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${icsEscape(e.title)}`,
      `DESCRIPTION:${icsEscape(e.desc)}`,
      ...(where ? [`LOCATION:${icsEscape(where)}`] : []),
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsEscape(e.title)}`,
      'TRIGGER:-P2D',
      'END:VALARM',
      'END:VEVENT'
    );
  });
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
