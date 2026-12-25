import type { CSSProperties, FC } from 'react';

import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useFreeSlotsQuery } from '@hooks/queries';
import { useAppTranslation, useNow } from '@hooks/shared';

import { DOCTORS } from '@constants';
import { FULL_ROUTES_PATH } from '@routes';
import { addDays, chip, dayOf, DoctorPortrait, Seen, useClinicTexts } from '@views/clinic';
import type { SlotForReadDto } from '@app-types';

/** Two starts half an hour apart say the same thing: show ones that give a real choice. */
const spread = (slots: SlotForReadDto[]) => {
  const picked: SlotForReadDto[] = [];
  for (const slot of slots) {
    const last = picked.at(-1);
    if (!last || Date.parse(slot.startsAt) - Date.parse(last.startsAt) >= 90 * 60_000) picked.push(slot);
    if (picked.length === 3) break;
  }
  return picked;
};

/** The four of them behind one counter, each with the next times they can really be seen. */
const Doctors: FC = () => {
  const { t } = useAppTranslation('home');
  const texts = useClinicTexts();
  const today = dayOf(useNow());
  const { data: slots } = useFreeSlotsQuery({ service: 'checkup', from: today, to: addDays(today, 7) });

  const isToday = (day: string) => day === today;

  return (
    <section id="doctors" aria-labelledby="doctors-title" className="bg-canvas scroll-mt-20 pt-20 pb-20 md:pt-28">
      <div className="column">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <h2 id="doctors-title" className="type-display text-wine max-w-3xl">
            {t('doctors.title')}
          </h2>
          <p className="type-lead text-fg-muted max-w-sm">{t('doctors.text')}</p>
        </div>

        <Seen className="wide:grid-cols-4 mt-12 grid gap-x-5 gap-y-12 sm:grid-cols-2">
          {DOCTORS.map(({ id }, index) => {
            const own = spread(slots?.filter(({ doctorId }) => doctorId === id) ?? []);
            const day = own[0] ? dayOf(own[0].startsAt) : '';
            const sameDay = own.filter(({ startsAt }) => dayOf(startsAt) === day);
            return (
              <article
                key={id}
                className="group max-sm:grid-cols-doctor flex flex-col max-sm:grid max-sm:items-start max-sm:gap-x-4"
                style={{ '--step': index } as CSSProperties}
              >
                <DoctorPortrait doctor={id} className="rounded-t-tooth rounded-b-paper aspect-4/5" imageClassName="stand-up lean" />
                <div className="flex grow flex-col sm:mt-5">
                  <h3 className="type-heading text-wine">{texts.doctor(id)}</h3>
                  <p className="type-strong text-berry">{texts.doctorField(id)}</p>
                  <p className="type-body text-fg-muted mt-2">{texts.doctorText(id)}</p>
                  <Conditional.If condition={sameDay.length > 0}>
                    <p className="type-small mt-auto pt-5 font-semibold">
                      {isToday(day) ? t('doctors.today') : t('doctors.next', { day: day ? texts.day(day, { weekday: 'long' }) : '' })}
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {sameDay.map(({ startsAt }) => (
                        <li key={startsAt}>
                          <KitLink
                            href={`${FULL_ROUTES_PATH.CLINIC.BOOK}?${new URLSearchParams({ service: 'checkup', doctor: id, at: startsAt }).toString()}`}
                            className={chip({ className: 'px-3.5' })}
                          >
                            {texts.time(startsAt)}
                          </KitLink>
                        </li>
                      ))}
                    </ul>
                  </Conditional.If>
                </div>
              </article>
            );
          })}
        </Seen>
      </div>
    </section>
  );
};

export default Doctors;
