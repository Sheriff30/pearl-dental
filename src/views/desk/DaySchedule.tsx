import type { CSSProperties, FC } from 'react';

import { useAppTranslation, useNow } from '@hooks/shared';

import { cn } from '@utils';
import { DOCTORS } from '@constants';
import { dayOf, DoctorPortrait, minuteOf, useClinicTexts } from '@views/clinic';
import type { AppointmentForReadDto, AppointmentStatus, DoctorId, WorkingHoursForReadDto } from '@app-types';

const STATUS: Record<AppointmentStatus, string> = {
  booked: 'border-border-strong bg-white',
  confirmed: 'border-mint-deep bg-mint/45',
  done: 'border-border bg-surface-sunken text-fg-muted',
  missed: 'border-lip bg-gum-light',
  cancelled: 'border-border bg-transparent text-fg-muted line-through',
};

type DayScheduleProps = {
  day: string;
  appointments: AppointmentForReadDto[];
  hours: WorkingHoursForReadDto[];
  weekday: number;
  offToday: DoctorId[];
  onOpen: (appointment: AppointmentForReadDto) => void;
};

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const SLOT = 30;

/** The day as the desk reads it: a column a doctor, a row every half hour. On a phone, one list a doctor. */
const DaySchedule: FC<DayScheduleProps> = ({ day, appointments, hours, weekday, offToday, onOpen }) => {
  const { t } = useAppTranslation('desk');
  const texts = useClinicTexts();
  const now = useNow();

  const shifts = hours.filter((shift) => shift.weekday === weekday);
  const starts = [...shifts.map(({ opens }) => minutesOf(opens)), ...appointments.map(({ startsAt }) => minuteOf(startsAt))];
  const ends = [
    ...shifts.map(({ closes }) => minutesOf(closes)),
    ...appointments.map(({ startsAt, endsAt }) => minuteOf(startsAt) + (Date.parse(endsAt) - Date.parse(startsAt)) / 60_000),
  ];
  const first = starts.length ? Math.floor(Math.min(...starts) / 60) * 60 : 12 * 60;
  const last = ends.length ? Math.ceil(Math.max(...ends) / 60) * 60 : 21 * 60;
  const rows = (last - first) / SLOT;
  const nowRow = dayOf(now) === day ? (minuteOf(now) - first) / SLOT : -1;

  const card = (appointment: AppointmentForReadDto, style?: CSSProperties) => (
    <button
      key={appointment.id}
      type="button"
      onClick={() => onOpen(appointment)}
      style={style}
      className={cn(
        'focus-ring rounded-paper hover:border-wine flex w-full cursor-pointer flex-col items-start overflow-hidden border-s-4 px-3 py-1.5 text-start text-sm leading-snug',
        'border-y border-e md:mx-1 md:w-auto',
        STATUS[appointment.status],
      )}
    >
      <span className="flex w-full items-baseline justify-between gap-2">
        <bdi className="truncate font-semibold">{appointment.name}</bdi>
        <span className="shrink-0 text-xs tabular-nums">{texts.time(appointment.startsAt)}</span>
      </span>
      <span className="w-full truncate text-xs">{texts.service(appointment.serviceId)}</span>
      <span className="text-xs md:hidden">{t(`status.${appointment.status}`)}</span>
    </button>
  );

  const headings = (id: DoctorId) => {
    const shift = offToday.includes(id) ? undefined : shifts.find(({ doctorId }) => doctorId === id);
    return (
      <div className="flex items-center gap-3 px-2 py-3">
        <DoctorPortrait doctor={id} eager className="size-10 shrink-0 rounded-full" />
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold">{texts.doctor(id)}</h3>
          <p className="text-fg-muted text-xs">
            {shift ? t('hours.span', { from: texts.clock(shift.opens), to: texts.clock(shift.closes) }) : t('hours.off')}
          </p>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="border-border overflow-x-auto rounded-lg border bg-white max-md:hidden">
        <div className="grid min-w-4xl grid-cols-[4.5rem_repeat(4,minmax(0,1fr))]">
          <div />
          {DOCTORS.map(({ id }) => (
            <div key={id} className="border-border border-s">
              {headings(id)}
            </div>
          ))}
          <div className="border-border relative col-span-5 grid grid-cols-subgrid border-t">
            <div className="grid" style={{ gridTemplateRows: `repeat(${rows}, 3.25rem)` }}>
              {Array.from({ length: rows / 2 }, (_, index) => (
                <p key={index} className="text-fg-muted row-span-2 px-2 pt-1 text-xs whitespace-nowrap">
                  {texts.clock(`${String(Math.floor((first + index * 60) / 60) % 24).padStart(2, '0')}:00`)}
                </p>
              ))}
            </div>
            {DOCTORS.map(({ id }) => {
              const shift = offToday.includes(id) ? undefined : shifts.find(({ doctorId }) => doctorId === id);
              const from = shift ? (minutesOf(shift.opens) - first) / SLOT : rows;
              const to = shift ? (minutesOf(shift.closes) - first) / SLOT : rows;
              return (
                <div key={id} className="border-border relative grid border-s" style={{ gridTemplateRows: `repeat(${rows}, 3.25rem)` }}>
                  {Array.from({ length: rows }, (_, row) => (
                    <div
                      key={row}
                      aria-hidden
                      className={cn('border-border-subtle col-start-1 border-b', (row < from || row >= to) && 'bg-surface-sunken')}
                      style={{ gridRow: row + 1 }}
                    />
                  ))}
                  {appointments
                    .filter(({ doctorId, status }) => doctorId === id && status !== 'cancelled')
                    .map((appointment) =>
                      card(appointment, {
                        gridColumn: 1,
                        gridRow: `${Math.floor((minuteOf(appointment.startsAt) - first) / SLOT) + 1} / span ${Math.round((Date.parse(appointment.endsAt) - Date.parse(appointment.startsAt)) / 60_000 / SLOT)}`,
                      }),
                    )}
                </div>
              );
            })}
            <div
              aria-hidden
              className={cn('bg-lip pointer-events-none absolute start-18 end-0 h-0.5', (nowRow < 0 || nowRow > rows) && 'hidden')}
              style={{ top: `${nowRow * 3.25}rem` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 md:hidden">
        {DOCTORS.map(({ id }) => {
          const own = appointments.filter(({ doctorId, status }) => doctorId === id && status !== 'cancelled');
          return (
            <section key={id} className="border-border rounded-lg border bg-white px-2 pb-3">
              {headings(id)}
              <div className="flex flex-col gap-2 px-1">
                {own.map((appointment) => card(appointment))}
                <p className={cn('text-fg-muted px-2 text-sm', own.length > 0 && 'hidden')}>{t('empty')}</p>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
};

export default DaySchedule;
