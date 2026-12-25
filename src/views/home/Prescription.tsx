import type { CSSProperties, FC } from 'react';

import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useFreeSlotsQuery } from '@hooks/queries';
import { useAppTranslation, useNow } from '@hooks/shared';

import { findService, type Symptom, symptomsOf, treatmentFor } from '@constants';
import { FULL_ROUTES_PATH } from '@routes';
import { addDays, biteButton, chip, dayOf, useClinicTexts } from '@views/clinic';

import { MousePointerClick } from 'lucide-react';

type PrescriptionProps = { tooth: number | null; symptom: Symptom | null; onSymptom: (symptom: Symptom) => void };

const step = (index: number) => ({ '--step': index }) as CSSProperties;

/** The clinic's prescription pad, filled in as the visitor answers: the tooth, the complaint, the likely visit. */
const Prescription: FC<PrescriptionProps> = ({ tooth, symptom, onSymptom }) => {
  const { t } = useAppTranslation('home');
  const texts = useClinicTexts();
  const today = dayOf(useNow());

  const serviceId = symptom ? treatmentFor(symptom) : 'checkup';
  const service = findService(serviceId);
  const { data: slots, isError } = useFreeSlotsQuery({ service: serviceId, from: today, to: addDays(today, 7) }, symptom !== null);
  const first = slots?.[0];

  const link = `${FULL_ROUTES_PATH.CLINIC.BOOK}?${new URLSearchParams({
    service: serviceId,
    ...(tooth ? { tooth: String(tooth) } : {}),
    ...(first ? { doctor: first.doctorId, at: first.startsAt } : {}),
  }).toString()}`;

  return (
    <div className="torn-bottom rounded-t-paper text-wine-deep w-full max-w-xl bg-white px-6 pt-6 md:px-8" aria-live="polite">
      <Conditional>
        <Conditional.If condition={tooth === null}>
          <p className="type-lead flex items-center gap-4 py-3">
            <MousePointerClick aria-hidden className="text-berry size-8 shrink-0 rtl:-scale-x-100" />
            {t('rx.empty')}
          </p>
        </Conditional.If>
        <Conditional.Else>
          <div key={tooth} className="written">
            <p className="type-heading">{tooth ? texts.tooth(tooth) : ''}</p>
            <p className="type-small text-fg-muted">{t('rx.feel')}</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {symptomsOf(tooth ?? 11).map((entry, index) => (
              <button
                key={entry}
                type="button"
                aria-pressed={symptom === entry}
                onClick={() => onSymptom(entry)}
                style={step(index)}
                className={chip({ picked: symptom === entry, className: 'written' })}
              >
                {texts.symptom(entry)}
              </button>
            ))}
          </div>
        </Conditional.Else>
      </Conditional>

      <Conditional.If condition={symptom !== null && tooth !== null}>
        <div key={`${tooth}-${symptom}`} className="border-gum-light mt-6 border-t-2 border-dashed pt-5">
          <p className="type-small text-fg-muted written">{t('rx.likely')}</p>
          <p className="written flex flex-wrap items-baseline justify-between gap-x-6" style={step(1)}>
            <span className="type-heading">{texts.service(serviceId)}</span>
            <span className="type-figure text-berry whitespace-nowrap">{texts.price(service?.price ?? 0)}</span>
          </p>
          <p className="type-small written mt-1" style={step(2)}>
            {t('rx.sure')}
          </p>
          <div className="written mt-5 flex flex-wrap items-center gap-x-5 gap-y-3" style={step(3)}>
            <KitLink href={link} className={biteButton()}>
              {t('rx.book')}
            </KitLink>
            <p className="type-small min-w-40 flex-1">
              <Conditional.If condition={!!first}>
                {t('rx.first', {
                  doctor: first ? texts.doctor(first.doctorId) : '',
                  day: first ? texts.day(dayOf(first.startsAt), { weekday: 'long' }) : '',
                  time: first ? texts.time(first.startsAt) : '',
                })}
              </Conditional.If>
              <Conditional.If condition={!first && !isError && slots === undefined}>{t('rx.looking')}</Conditional.If>
              <Conditional.If condition={!first && (isError || slots !== undefined)}>{t('rx.pick')}</Conditional.If>
            </p>
          </div>
          <Conditional.If condition={symptom === 'constant' || symptom === 'broken' || symptom === 'wisdom'}>
            <p className="type-small bg-gum-light rounded-paper written mt-5 px-4 py-3" style={step(4)}>
              {t('rx.urgent')}
            </p>
          </Conditional.If>
        </div>
      </Conditional.If>
    </div>
  );
};

export default Prescription;
