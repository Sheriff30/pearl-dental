/** The clinic runs on Cairo time wherever its visitor is. A day is 'YYYY-MM-DD'. */
const ZONE = 'Africa/Cairo';

/** Arabic words, Latin digits: the prices, phones and times on this site all read the same way. */
const localeOf = (language: string) => (language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB');

const DAY = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const CLOCK = new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

const noonOf = (day: string) => new Date(`${day}T12:00:00Z`);

export const dayOf = (at: string | Date): string => DAY.format(new Date(at));

export const addDays = (day: string, count: number): string => {
  const date = noonOf(day);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
};

export const weekdayOf = (day: string): number => noonOf(day).getUTCDay();

/** Minutes since midnight in Cairo. */
export const minuteOf = (at: string | Date): number => {
  const [hour, minute] = CLOCK.format(new Date(at)).split(':').map(Number);
  return hour * 60 + minute;
};

/** The instant a Cairo day begins. Egypt changes its clocks at midnight, so the offset is read, not assumed. */
export const startOf = (day: string): string => {
  const guess = Date.parse(`${day}T00:00:00Z`);
  const early = new Date(guess - 3 * 3_600_000);
  const isSummer = dayOf(early) === day && minuteOf(early) < 60;
  return (isSummer ? new Date(early.getTime() - minuteOf(early) * 60_000) : new Date(guess - 2 * 3_600_000)).toISOString();
};

export const formatTime = (at: string | Date, language: string): string =>
  new Intl.DateTimeFormat(localeOf(language), { timeZone: ZONE, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(at));

/** '14:00' as people say it. */
export const formatClock = (time: string, language: string): string =>
  new Intl.DateTimeFormat(localeOf(language), { timeZone: 'UTC', hour: 'numeric', minute: '2-digit', hour12: true }).format(
    new Date(`2026-01-01T${time}:00Z`),
  );

export const formatDay = (day: string, language: string, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(localeOf(language), { timeZone: 'UTC', ...options }).format(noonOf(day));

/** 0 is Sunday; 4 January 2026 was one. */
export const formatWeekday = (weekday: number, language: string, style: 'long' | 'short' = 'long'): string =>
  formatDay(addDays('2026-01-04', weekday), language, { weekday: style });

export const formatPrice = (price: number, language: string): string =>
  `${new Intl.NumberFormat('en-US').format(price)} ${language === 'ar' ? 'ج' : 'EGP'}`;
