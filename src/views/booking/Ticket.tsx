import type { FC, ReactNode } from 'react';

import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';
import { findService } from '@constants';
import { dayOf, DoctorPortrait, useClinicTexts } from '@views/clinic';
import type { DoctorId, ServiceId } from '@app-types';

type TicketProps = {
  service: ServiceId;
  doctor: DoctorId | null;
  startsAt: string | null;
  tooth?: number | null;
  number?: number;
  price?: number;
  isFaded?: boolean;
  className?: string;
  children?: ReactNode;
};

/** The appointment card. It fills in while booking, and is what the patient keeps afterwards. */
const Ticket: FC<TicketProps> = ({ service, doctor, startsAt, tooth, number, price, isFaded, className, children }) => {
  const { t } = useAppTranslation('booking');
  const texts = useClinicTexts();
  const day = startsAt && dayOf(startsAt);
  const details = findService(service);

  return (
    <article className={cn('rounded-paper text-wine-deep overflow-hidden bg-white', isFaded && 'opacity-60 grayscale', className)}>
      <div className="bg-coral flex items-center gap-4 px-6 py-5">
        <Conditional.If condition={!!doctor}>
          <DoctorPortrait doctor={doctor ?? 'omar'} className="size-16 shrink-0 rounded-full" />
        </Conditional.If>
        <div className="min-w-0 grow">
          <p className="type-name">{doctor ? texts.doctor(doctor) : t('ticket.anyone')}</p>
          <p className="type-small">{doctor ? texts.doctorField(doctor) : t('ticket.anyoneText')}</p>
        </div>
        <Conditional.If condition={number !== undefined}>
          <p className="type-figure shrink-0" dir="ltr">
            #{number}
          </p>
        </Conditional.If>
      </div>
      <div className="px-6 pt-5 pb-6">
        <p className="type-heading" key={startsAt}>
          {startsAt ? texts.time(startsAt) : t('ticket.noTime')}
        </p>
        <p className="type-strong">{day ? texts.day(day) : t('ticket.pickTime')}</p>
        <div className="perforated text-gum my-5" />
        <p className="flex items-baseline justify-between gap-4">
          <span className="type-strong">{texts.service(service)}</span>
          <span className="type-figure whitespace-nowrap">{texts.price(price ?? details?.price ?? 0)}</span>
        </p>
        <p className="type-small text-fg-muted">
          {texts.minutes(details?.minutes ?? 30)}
          <Conditional.If condition={!!tooth}>{t('ticket.tooth', { tooth: tooth ? texts.tooth(tooth) : '' })}</Conditional.If>
        </p>
        {children}
      </div>
    </article>
  );
};

export default Ticket;
