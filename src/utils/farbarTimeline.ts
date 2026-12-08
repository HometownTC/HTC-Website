// FAR/BAR contract timeline engine (Florida Realtors/Florida Bar "AS IS" and Standard contracts).
//
// Rules built in (Paragraph 18(B) "Time"):
// - Calendar days are counted starting the day AFTER the Effective Date (or back from the Closing Date).
// - Any deadline that ends on a Saturday, Sunday or national legal holiday (5 U.S.C. 6103)
//   moves to 11:59 p.m. of the next business day. This applies to dates counted back from Closing too.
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
  rolledFrom?: string; // the raw date when it moved to the next business day
  rolledReason?: string; // "Saturday", "Sunday" or the holiday name
}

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

/** Apply the Paragraph 18(B) rule: a weekend or holiday deadline moves to the next business day. */
export function roll(raw: string): { date: string; rolledFrom?: string; rolledReason?: string } {
  const reason = nonBusinessReason(raw);
  if (!reason) return { date: raw };
  return { date: nextBusinessDay(raw), rolledFrom: raw, rolledReason: reason };
}

// ---------------------------------------------------------------------------
// Interview answers -> milestone list
// ---------------------------------------------------------------------------
export interface Answers {
  contract: 'asis' | 'standard';
  address: string;
  effectiveDate: string; // YYYY-MM-DD
  closingDate: string; // YYYY-MM-DD
  financing: 'cash' | 'financed';
  additionalDeposit: boolean;
  appraisalContingency: boolean;
  association: 'none' | 'condo' | 'hoa';
  associationApproval: boolean;
  legal: 'condo' | 'lotblock';
  floodZone: boolean;
}

export const DEFAULT_ANSWERS: Answers = {
  contract: 'asis',
  address: '',
  effectiveDate: '',
  closingDate: '',
  financing: 'financed',
  additionalDeposit: false,
  appraisalContingency: false,
  association: 'none',
  associationApproval: true,
  legal: 'lotblock',
  floodZone: false,
};

/**
 * Default day counts. Each one can be changed by the agent to match the contract as written.
 * CONFIRM WITH MICHELLE before launch: every default marked (confirm) below.
 */
export function buildRules(a: Answers): MilestoneRule[] {
  const r: MilestoneRule[] = [];
  r.push({ id: 'escrow', label: 'Initial escrow deposit due', who: 'Buyer', anchor: 'effective', days: 3, unit: 'calendar', note: 'If not made with the offer.' });
  if (a.additionalDeposit) {
    r.push({ id: 'escrow2', label: 'Additional escrow deposit due', who: 'Buyer', anchor: 'effective', days: 10, unit: 'calendar', note: 'Use the number of days written in your contract.' });
  }
  if (a.financing === 'financed') {
    r.push({ id: 'loanapp', label: 'Loan application', who: 'Buyer', anchor: 'effective', days: 5, unit: 'calendar' });
  }
  r.push({ id: 'inspection', label: 'Inspection Period ends', who: 'Buyer', anchor: 'effective', days: 15, unit: 'calendar', key: true });
  if (a.floodZone) {
    r.push({ id: 'flood', label: 'Flood zone determination', who: 'Buyer', anchor: 'effective', days: 20, unit: 'calendar', key: true, note: 'Elevation certificate / flood zone review.' });
  }

  // Association (Rider A = condominium, Rider B = homeowners' association)
  if (a.association === 'condo' && a.associationApproval) {
    r.push({ id: 'assocApp', label: 'Association application', who: 'Buyer', anchor: 'effective', days: 5, unit: 'calendar', note: 'Condo (Rider A): the buyer applies.' });
    r.push({ id: 'assocApproval', label: 'Association approval', who: 'Buyer', anchor: 'closing', days: 5, unit: 'calendar', key: true });
  }
  if (a.association === 'hoa' && a.associationApproval) {
    r.push({ id: 'assocInit', label: 'Seller initiates association approval', who: 'Seller', anchor: 'effective', days: 5, unit: 'calendar', note: 'HOA (Rider B): the seller starts the process. The buyer can apply any time.' });
    r.push({ id: 'assocApproval', label: 'Buyer obtains association approval', who: 'Buyer', anchor: 'closing', days: 5, unit: 'calendar', key: true });
  }

  // Title & survey
  r.push({
    id: 'priorTitle',
    label: a.legal === 'lotblock' ? 'Prior title policy & existing survey' : 'Prior title policy',
    who: 'Seller',
    anchor: 'effective',
    days: 5,
    unit: 'calendar',
    note: a.legal === 'lotblock' ? 'Seller provides copies of the prior title policy and any existing survey.' : 'Seller provides a copy of the prior title policy.',
  });
  r.push({ id: 'titleCommitment', label: 'Title commitment delivered', who: 'Closing agent', anchor: 'closing', days: 15, unit: 'calendar' });

  if (a.financing === 'financed') {
    r.push({ id: 'loanApproval', label: 'Loan approval', who: 'Buyer', anchor: 'effective', days: 30, unit: 'calendar', key: true });
    if (a.appraisalContingency) {
      r.push({ id: 'appraisal', label: 'Appraisal contingency (Rider F)', who: 'Buyer', anchor: 'effective', days: 20, unit: 'calendar', key: true, note: 'Use the number of days written in Rider F.' });
    }
    if (a.legal === 'lotblock') {
      r.push({ id: 'survey', label: 'Survey ordered & delivered', who: 'Buyer', anchor: 'closing', days: 5, unit: 'calendar', note: 'Lenders usually require a new survey on lot-and-block properties.' });
    }
  }
  return r;
}

export interface Timeline {
  effectiveDate: string;
  closing: { date: string; rolledFrom?: string; rolledReason?: string };
  milestones: ComputedMilestone[];
  warnings: string[];
}

export function computeTimeline(a: Answers, rules: MilestoneRule[]): Timeline {
  const warnings: string[] = [];
  const closing = roll(a.closingDate);
  if (closing.rolledFrom) {
    warnings.push(`The Closing Date you entered falls on a ${closing.rolledReason}, so under Paragraph 18(B) it moves to ${formatLong(closing.date)}.`);
  }
  const milestones: ComputedMilestone[] = rules.map((rule) => {
    let raw: string;
    if (rule.anchor === 'effective') {
      raw = rule.unit === 'business' ? addBusinessDays(a.effectiveDate, rule.days) : addDays(a.effectiveDate, rule.days);
    } else {
      raw = rule.unit === 'business' ? addBusinessDays(closing.date, -rule.days) : addDays(closing.date, -rule.days);
    }
    const rolled = roll(raw);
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
  flood: 'Flood zone check today. Have you thought about a transaction coordinator to manage this for you? An extra pair of eyes never hurts.',
  appraisal: 'Appraisal deadline today. Have you thought about a transaction coordinator to track this for you? An extra pair of eyes never hurts.',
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
        m.rolledFrom ? `Moved from ${formatLong(m.rolledFrom)} (${m.rolledReason === 'Saturday' || m.rolledReason === 'Sunday' ? 'a weekend' : m.rolledReason}) to the next business day under Paragraph 18(B).` : '',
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
