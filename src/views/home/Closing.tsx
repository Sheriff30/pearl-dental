import type { FC } from 'react';

import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useOpeningHoursQuery } from '@hooks/queries';
import { useAppTranslation, useNow } from '@hooks/shared';

import { cn } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';
import { biteButton, dayOf, formatClock, formatWeekday, minuteOf, Seen, weekdayOf } from '@views/clinic';
import type { WorkingHoursForReadDto } from '@app-types';

/** The week starts on Saturday here. */
const WEEK = [6, 0, 1, 2, 3, 4, 5] as const;

/** The clinic is open from its first doctor's start to its last one's end. */
const spanOf = (hours: WorkingHoursForReadDto[], weekday: number) => {
  const shifts = hours.filter((shift) => shift.weekday === weekday);
  if (!shifts.length) return null;
  return {
    opens: shifts.map(({ opens }) => opens).toSorted()[0],
    closes:
      shifts
        .map(({ closes }) => closes)
        .toSorted()
        .at(-1) ?? '',
  };
};
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

const Closing: FC = () => {
  const { t, currentLanguage: language } = useAppTranslation('home');
  const now = useNow();
  const { data: hours } = useOpeningHoursQuery();

  const weekday = weekdayOf(dayOf(now));
  const today = hours ? spanOf(hours, weekday) : null;
  const isOpen = !!today && minuteOf(now) >= minutes(today.opens) && minuteOf(now) < minutes(today.closes);

  return (
    <section id="address" aria-labelledby="address-title" className="bg-gum scroll-mt-20 overflow-hidden">
      <Seen className="column wide:grid-cols-2 group grid items-end gap-x-12">
        <div className="text-wine-deep py-20 md:py-28">
          <h2 id="address-title" className="type-hero">
            {t('closing.title')}
          </h2>
          <address className="type-lead mt-6 not-italic">
            {t('closing.address')}
            <br />
            <a href="tel:+20200000000" dir="ltr" className="focus-ring font-semibold underline underline-offset-4">
              02 0000 0000
            </a>
          </address>
          <KitLink href={FULL_ROUTES_PATH.CLINIC.BOOK} className={biteButton({ className: 'mt-8' })}>
            {t('closing.book')}
          </KitLink>

          <Conditional.If condition={!!hours}>
            <div className="mt-12 max-w-md">
              <p className="type-strong flex items-center gap-3">
                <span className={cn('size-3 rounded-full', isOpen ? 'bg-mint-deep' : 'bg-lip')} />
                {isOpen ? t('closing.open', { time: formatClock(today?.closes ?? '00:00', language) }) : t('closing.shut')}
              </p>
              <table className="type-body mt-3 w-full">
                <caption className="sr-only">{t('closing.hours')}</caption>
                <tbody>
                  {WEEK.map((day) => {
                    const span = spanOf(hours ?? [], day);
                    return (
                      <tr key={day} className={cn('border-wine/20 border-t', day === weekday && 'font-bold')}>
                        <th scope="row" className="py-2 text-start font-[inherit]">
                          {formatWeekday(day, language)}
                        </th>
                        <td className="py-2 text-end tabular-nums">
                          {span ? `${formatClock(span.opens, language)} – ${formatClock(span.closes, language)}` : t('closing.off')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Conditional.If>
        </div>
        <img
          src="/photos/laughing.webp"
          alt=""
          width="599"
          height="780"
          loading="lazy"
          className="laughing wide:max-w-none mx-auto w-full max-w-md self-end rtl:-scale-x-100"
        />
      </Seen>
    </section>
  );
};

export default Closing;
