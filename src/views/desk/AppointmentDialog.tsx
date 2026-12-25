import type { FC } from 'react';

import { Button, Dialog } from '@components/ui';

import { Conditional } from '@components/utils';

import { useAppTranslation, useNow } from '@hooks/shared';

import { dayOf, useClinicTexts } from '@views/clinic';
import type { AppointmentForReadDto, AppointmentStatus } from '@app-types';

/** What can come next: before the visit it is confirmed or called off, after it the patient came or didn't. */
const nextOf = ({ status, startsAt }: AppointmentForReadDto, now: number): AppointmentStatus[] => {
  if (Date.parse(startsAt) > now) return status === 'booked' ? ['confirmed', 'cancelled'] : status === 'confirmed' ? ['cancelled'] : [];
  if (status === 'cancelled') return [];
  return (['done', 'missed'] as const).filter((next) => next !== status);
};

type AppointmentDialogProps = {
  appointment: AppointmentForReadDto | null;
  isSaving: boolean;
  onClose: () => void;
  onStatus: (status: AppointmentStatus) => void;
};

const AppointmentDialog: FC<AppointmentDialogProps> = ({ appointment, isSaving, onClose, onStatus }) => {
  const { t } = useAppTranslation('desk');
  const texts = useClinicTexts();
  const now = useNow().getTime();

  const handleOpen = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  const rows = appointment
    ? [
        [t('card.service'), texts.service(appointment.serviceId)],
        [t('card.doctor'), texts.doctor(appointment.doctorId)],
        [t('card.price'), texts.price(appointment.price)],
        ...(appointment.tooth ? [[t('card.tooth'), `${texts.tooth(appointment.tooth)} (${appointment.tooth})`]] : []),
        [t('card.status'), t(`status.${appointment.status}`)],
        ...(appointment.note ? [[t('card.note'), appointment.note]] : []),
      ]
    : [];

  return (
    <Dialog open={appointment !== null} onOpenChange={handleOpen}>
      <Dialog.Content
        title={<bdi>{appointment?.name}</bdi>}
        description={appointment ? `${texts.day(dayOf(appointment.startsAt))}، ${texts.time(appointment.startsAt)}` : ''}
      >
        <a
          href={`tel:${appointment?.phone ?? ''}`}
          dir="ltr"
          className="focus-ring text-accent self-start font-semibold underline underline-offset-4"
        >
          {appointment?.phone}
        </a>
        <dl className="text-sm">
          {rows.map(([name, value]) => (
            <div key={name} className="border-border-subtle flex justify-between gap-6 border-t py-2">
              <dt className="text-fg-muted">{name}</dt>
              <dd className="text-end font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <Conditional.If condition={!!appointment}>
          <div className="flex flex-wrap gap-2">
            {(appointment ? nextOf(appointment, now) : []).map((status, index) => (
              <Button
                key={status}
                variant={index === 0 ? 'solid' : 'outline'}
                tone="accent"
                loading={isSaving}
                onClick={() => onStatus(status)}
              >
                {t(`action.${status}`)}
              </Button>
            ))}
          </div>
        </Conditional.If>
      </Dialog.Content>
    </Dialog>
  );
};

export default AppointmentDialog;
