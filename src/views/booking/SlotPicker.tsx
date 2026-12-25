import { type FC, useState } from 'react';

import { Spinner } from '@components/ui';
import { Conditional } from '@components/utils';

import { useFreeSlotsQuery } from '@hooks/queries';
import { useAppTranslation, useNow } from '@hooks/shared';

import { cn } from '@utils';
import { addDays, chip, dayOf, minuteOf, useClinicTexts } from '@views/clinic';
import type { DoctorId, ServiceId, SlotForReadDto } from '@app-types';

import { ChevronLeft, ChevronRight } from 'lucide-react';

type SlotPickerProps = {
  service: ServiceId;
  /** Null: whoever is free. */
  doctor: DoctorId | null;
  value: SlotForReadDto | null;
  onChange: (slot: SlotForReadDto) => void;
};

const SPAN = 7;
const WEEKS = 8;
const EVENING = 17 * 60;

/** A week of days, and the free times of the one picked. Only what can really be booked is shown. */
const SlotPicker: FC<SlotPickerProps> = ({ service, doctor, value, onChange }) => {
  const { t } = useAppTranslation('booking');
  const texts = useClinicTexts();
  const today = dayOf(useNow());

  const valueDay = value && dayOf(value.startsAt);
  const weekOf = (day: string) => Math.floor((Date.parse(day) - Date.parse(today)) / 86_400_000 / SPAN);
  const [week, setWeek] = useState(() => (valueDay ? Math.min(Math.max(weekOf(valueDay), 0), WEEKS - 1) : 0));
  const [picked, setPicked] = useState<string | null>(valueDay);

  const from = addDays(today, week * SPAN);
  const { data, isPending, isError, refetch } = useFreeSlotsQuery({ service, from, to: addDays(from, SPAN - 1) });

  const slots = data?.filter((slot) => !doctor || slot.doctorId === doctor) ?? [];
  const days = Array.from({ length: SPAN }, (_, index) => {
    const day = addDays(from, index);
    return { day, slots: slots.filter(({ startsAt }) => dayOf(startsAt) === day) };
  });
  // The day pressed, or the first one with a free time.
  const open = days.find(({ day }) => day === picked) ?? days.find((entry) => entry.slots.length > 0);

  // "Anyone" offers a time once, with whichever doctor comes first.
  const times = (open?.slots ?? []).filter((slot, index, all) => all.findIndex(({ startsAt }) => startsAt === slot.startsAt) === index);
  const parts = [
    { key: 'afternoon', slots: times.filter(({ startsAt }) => minuteOf(startsAt) < EVENING) },
    { key: 'evening', slots: times.filter(({ startsAt }) => minuteOf(startsAt) >= EVENING) },
  ].filter((part) => part.slots.length > 0);

  const turn = (step: number) => () => {
    setWeek((current) => current + step);
    setPicked(null);
  };

  return (
    <div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={t('time.earlier')}
          disabled={week === 0}
          onClick={turn(-1)}
          className="focus-ring hover:bg-gum-light flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeft aria-hidden className="rtl:rotate-180" />
        </button>
        <ul className="grid grow grid-cols-7 gap-1 sm:gap-2">
          {days.map(({ day, slots: free }) => (
            <li key={day}>
              <button
                type="button"
                aria-pressed={open?.day === day}
                aria-label={t('time.day', { day: texts.day(day), count: free.length })}
                disabled={!isPending && free.length === 0}
                onClick={() => setPicked(day)}
                className={cn(
                  'focus-ring flex w-full cursor-pointer flex-col items-center rounded-t-tooth rounded-b-paper border-2 py-2.5 transition-colors sm:py-3',
                  'disabled:border-border disabled:text-fg-subtle disabled:cursor-not-allowed disabled:bg-transparent',
                  open?.day === day && free.length > 0
                    ? 'border-mint-deep bg-mint text-mint-deep'
                    : 'border-border-strong/45 enabled:hover:border-wine text-wine bg-white',
                )}
              >
                <span className="type-small max-sm:text-xs">{day === today ? t('time.today') : texts.day(day, { weekday: 'short' })}</span>
                <span className="type-figure">{texts.day(day, { day: 'numeric' })}</span>
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-label={t('time.later')}
          disabled={week === WEEKS - 1}
          onClick={turn(1)}
          className="focus-ring hover:bg-gum-light flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight aria-hidden className="rtl:rotate-180" />
        </button>
      </div>

      <div className="mt-6 min-h-40" aria-live="polite">
        <Conditional.If condition={isPending}>
          <Spinner size="lg" className="mx-auto my-12" />
        </Conditional.If>
        <Conditional.If condition={isError}>
          <div className="flex flex-col items-start gap-3">
            <p className="type-body">{t('time.failed')}</p>
            <button type="button" onClick={() => void refetch()} className={chip()}>
              {t('time.retry')}
            </button>
          </div>
        </Conditional.If>
        <Conditional.If condition={!isPending && !isError && parts.length === 0}>
          <p className="type-body">{t('time.none')}</p>
        </Conditional.If>
        {parts.map((part) => (
          <div key={`${open?.day}-${part.key}`} className="mb-6">
            <p className="type-strong mb-3">
              {t(`time.${part.key}`, { day: open ? texts.day(open.day, { weekday: 'long', day: 'numeric', month: 'long' }) : '' })}
            </p>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {part.slots.map((slot) => {
                const isPicked = value?.startsAt === slot.startsAt && (!doctor || value.doctorId === slot.doctorId);
                return (
                  <li key={slot.startsAt}>
                    <button
                      type="button"
                      aria-pressed={isPicked}
                      onClick={() => onChange(slot)}
                      className={chip({ picked: isPicked, className: 'w-full px-1 whitespace-nowrap' })}
                    >
                      {texts.time(slot.startsAt)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SlotPicker;
