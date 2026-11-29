import type { MonthDate } from './schemas/common';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2025-04" → "Apr 2025" */
export function formatMonth(value: MonthDate): string {
  const [year, month] = value.split('-');
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

/** ("2025-04", "2025-07") → "Apr 2025 – Jul 2025"; null end → "Present". */
export function formatPeriod(start: MonthDate, end: MonthDate | null): string {
  return `${formatMonth(start)} – ${end ? formatMonth(end) : 'Present'}`;
}

/** Compact year range for cards: "2024–now", "2025", "2020–24". */
export function formatYearRange(start: MonthDate, end: MonthDate | null): string {
  const startYear = start.slice(0, 4);
  if (!end) return `${startYear}–now`;
  const endYear = end.slice(0, 4);
  return startYear === endYear ? startYear : `${startYear}–${endYear.slice(2)}`;
}
