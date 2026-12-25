import type { AppointmentForReadDto, AppointmentStatus, DayOffForReadDto, DoctorId, ServiceId, WorkingHoursForReadDto } from '@app-types';

import { DOCTORS, findService } from '@constants';

import type { Desk } from './desk';

/**
 * The desk as a visitor sees it: made-up patients, kept in memory until the page is reloaded. No real appointment is
 * ever read or changed here.
 */
const PATIENTS = {
  en: [
    'Mahmoud Adel',
    'Hossam Fathy',
    'Mostafa Kamal',
    'Ahmed Sabry',
    'Youssef Nabil',
    'Amr Hassan',
    'Khaled Zaki',
    'Seif Ragab',
    'Hany Wagdy',
    'Ziad Lotfy',
  ],
  ar: ['محمود عادل', 'حسام فتحي', 'مصطفى كمال', 'أحمد صبري', 'يوسف نبيل', 'عمرو حسن', 'خالد زكي', 'سيف رجب', 'هاني وجدي', 'زياد لطفي'],
} as const;

const WEEK: Record<DoctorId, { days: number[]; opens: string; closes: string }> = {
  omar: { days: [6, 0, 2, 4], opens: '14:00', closes: '21:00' },
  karim: { days: [6, 0, 1, 2, 3], opens: '12:00', closes: '19:00' },
  yassin: { days: [0, 1, 3, 4], opens: '13:00', closes: '20:00' },
  tarek: { days: [6, 1, 3, 4], opens: '16:00', closes: '22:00' },
};

let hours: WorkingHoursForReadDto[] = DOCTORS.flatMap(({ id }) =>
  WEEK[id].days.map((weekday) => ({ doctorId: id, weekday, opens: WEEK[id].opens, closes: WEEK[id].closes })),
);
let daysOff: DayOffForReadDto[] = [];
const days = new Map<string, AppointmentForReadDto[]>();

/** The same day always gets the same patients. */
const dice = (seed: number) => {
  let state = seed;
  return (sides: number) => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return Math.floor((state / 2147483648) * sides);
  };
};

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

function makeDay(day: string, from: string): AppointmentForReadDto[] {
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  const roll = dice(Number(day.replaceAll('-', '')));
  const midnight = Date.parse(from);
  const now = Date.now();
  const names = PATIENTS[document.documentElement.lang === 'ar' ? 'ar' : 'en'];

  return DOCTORS.flatMap(({ id: doctorId, services }, doctorIndex) => {
    const shift = hours.find((entry) => entry.doctorId === doctorId && entry.weekday === weekday);
    if (!shift) return [];
    const made: AppointmentForReadDto[] = [];
    let at = minutesOf(shift.opens);

    while (at < minutesOf(shift.closes)) {
      const serviceId: ServiceId = services[roll(services.length)];
      const { minutes, price } = findService(serviceId) ?? { minutes: 30, price: 0 };
      const isTaken = roll(10) < 7;
      if (isTaken && at + minutes <= minutesOf(shift.closes)) {
        const startsAt = midnight + at * 60_000;
        const isPast = startsAt + minutes * 60_000 < now;
        const past: AppointmentStatus = roll(8) === 0 ? 'missed' : 'done';
        made.push({
          id: `${day}-${doctorId}-${at}`,
          number: 101 + doctorIndex * 40 + made.length,
          doctorId,
          serviceId,
          startsAt: new Date(startsAt).toISOString(),
          endsAt: new Date(startsAt + minutes * 60_000).toISOString(),
          name: names[roll(names.length)],
          phone: `0100000${String(1000 + roll(9000))}`,
          note: '',
          tooth: ['filling', 'root-canal', 'crown', 'extraction', 'implant'].includes(serviceId) ? (roll(4) + 1) * 10 + roll(8) + 1 : null,
          price,
          status: isPast ? past : roll(2) ? 'confirmed' : 'booked',
        });
        at += minutes;
      } else {
        at += 30;
      }
    }
    return made;
  });
}

export const demoDesk: Desk = {
  getDay({ day, from }) {
    const made = days.get(day) ?? makeDay(day, from);
    days.set(day, made);
    return Promise.resolve([...made]);
  },
  getHours: () => Promise.resolve([...hours]),
  getDaysOff: () => Promise.resolve([...daysOff]),
  setStatus({ id, status }) {
    for (const [day, list] of days)
      days.set(
        day,
        list.map((entry) => (entry.id === id ? { ...entry, status } : entry)),
      );
    return Promise.resolve();
  },
  setHours({ doctorId, weekday, opens, closes }) {
    hours = hours.filter((entry) => entry.doctorId !== doctorId || entry.weekday !== weekday);
    if (opens && closes) hours.push({ doctorId, weekday, opens, closes });
    return Promise.resolve();
  },
  setDayOff({ doctorId, day, isOff }) {
    daysOff = daysOff.filter((entry) => entry.doctorId !== doctorId || entry.day !== day);
    if (isOff) daysOff.push({ doctorId, day });
    return Promise.resolve();
  },
};
