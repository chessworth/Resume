// Flexible parsing/normalization for client-entered dates and admin display.
// Admin display format: full dates as YYYY-MM-DD (IRCC / HTML date input value),
// month-year-only values as YYYY-MM.

export const MONTH_YEAR_FIELDS = new Set([
  'hist_from',
  'hist_to',
  'addr_from',
  'addr_to',
  'travel_from',
  'travel_to',
  'edu_from',
  'edu_to',
]);

export interface DateParts {
  year: number;
  month: number;
  day?: number;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

const daysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();

const plausibleYear = (y: number) => y >= 1900 && y <= 2100;

export const parseFlexibleDate = (input: unknown): DateParts | null => {
  if (typeof input !== 'string') return null;
  const raw = input.trim();
  if (!raw) return null;

  // Accept -, /, ., whitespace, and backslash as separators.
  const normalized = raw.replace(/[\\/.\s]+/g, '-');
  const parts = normalized.split('-').filter(Boolean);

  let year = NaN;
  let month = NaN;
  let day: number | undefined;

  if (parts.length === 1) {
    const digits = parts[0];
    if (!/^\d+$/.test(digits)) return null;
    if (digits.length === 6) {
      if (plausibleYear(Number(digits.slice(0, 4)))) {
        year = Number(digits.slice(0, 4));
        month = Number(digits.slice(4, 6));
      } else if (plausibleYear(Number(digits.slice(2, 6)))) {
        month = Number(digits.slice(0, 2));
        year = Number(digits.slice(2, 6));
      } else return null;
    } else if (digits.length === 8) {
      if (plausibleYear(Number(digits.slice(0, 4)))) {
        year = Number(digits.slice(0, 4));
        month = Number(digits.slice(4, 6));
        day = Number(digits.slice(6, 8));
      } else if (plausibleYear(Number(digits.slice(4, 8)))) {
        year = Number(digits.slice(4, 8));
        const a = Number(digits.slice(0, 2));
        const b = Number(digits.slice(2, 4));
        // If the second pair is clearly a month (>12), first pair is month.
        if (b > 12 && a <= 12) { month = a; day = b; }
        else { day = a; month = b; }
      } else return null;
    } else {
      return null;
    }
  } else if (parts.length === 2) {
    if (parts[0].length === 4) {
      year = Number(parts[0]);
      month = Number(parts[1]);
    } else if (parts[1].length === 4) {
      month = Number(parts[0]);
      year = Number(parts[1]);
    } else {
      return null;
    }
  } else if (parts.length === 3) {
    if (parts[0].length === 4) {
      year = Number(parts[0]);
      month = Number(parts[1]);
      day = Number(parts[2]);
    } else if (parts[2].length === 4) {
      const a = Number(parts[0]);
      const b = Number(parts[1]);
      year = Number(parts[2]);
      // Default to day-first (DD/MM/YYYY), unless second part is clearly month-only.
      if (b > 12 && a <= 12) { month = a; day = b; }
      else { day = a; month = b; }
    } else {
      return null;
    }
  } else {
    return null;
  }

  if (![year, month, day].every(n => n === undefined || Number.isInteger(n))) return null;
  if (!plausibleYear(year)) return null;
  if (!(month >= 1 && month <= 12)) return null;
  if (day !== undefined) {
    if (!(day >= 1 && day <= daysInMonth(year, month))) return null;
  }
  return { year, month, day };
};

export const formatDateISO = (parts: DateParts): string =>
  parts.day !== undefined
    ? `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}`
    : `${parts.year}-${pad2(parts.month)}`;

export const formatDateForAdmin = (value: unknown): string | null => {
  const parsed = parseFlexibleDate(value);
  return parsed ? formatDateISO(parsed) : null;
};
