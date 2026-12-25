import { useState } from 'react';

import { Dialog, Spinner } from '@components/ui';

import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useCancelMutation, useMoveMutation } from '@hooks/mutations';
import { useMyAppointmentsQuery } from '@hooks/queries';
import { useAppTranslation, useAuth, useNow, useToast } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';
import { failureOf, SlotPicker, Ticket } from '@views/booking';
import { biteButton, chip, dayOf, useClinicTexts } from '@views/clinic';
import type { AppointmentForReadDto, SlotForReadDto } from '@app-types';

const TWO_HOURS = 2 * 3_600_000;

type Asking = { kind: 'move' | 'cancel'; appointment: AppointmentForReadDto };

/** The patient's own cards: what is coming, which can be moved or called off, and what has been. */
function AppointmentsPage() {
  const { t } = useAppTranslation('booking');
  const texts = useClinicTexts();
  const { toast } = useToast();
  const now = useNow().getTime();
  const { currentUser } = useAuth();
  const { data, isPending, isError } = useMyAppointmentsQuery(currentUser?.userId ?? '');
  const cancel = useCancelMutation();
  const move = useMoveMutation();

  const [asking, setAsking] = useState<Asking | null>(null);
  const [slot, setSlot] = useState<SlotForReadDto | null>(null);

  const isComing = ({ status, endsAt }: AppointmentForReadDto) =>
    (status === 'booked' || status === 'confirmed') && Date.parse(endsAt) > now;
  const coming = data?.filter(isComing).toReversed() ?? [];
  const past = data?.filter((appointment) => !isComing(appointment)) ?? [];

  const ask = (kind: Asking['kind'], appointment: AppointmentForReadDto) => () => {
    setSlot(null);
    setAsking({ kind, appointment });
  };
  const handleOpen = (isOpen: boolean) => {
    if (!isOpen) setAsking(null);
  };
  const handleCancel = async () => {
    if (!asking) return;
    try {
      await cancel.mutateAsync(asking.appointment.id);
      toast({ title: t('mine.cancelled'), tone: 'success' });
    } catch (error) {
      toast({ title: t(`failure.${failureOf(error)}`), tone: 'danger' });
    }
    setAsking(null);
  };
  const handleMove = async () => {
    if (!asking || !slot) return;
    try {
      await move.mutateAsync({ id: asking.appointment.id, ...slot });
      toast({ title: t('mine.moved', { day: texts.day(dayOf(slot.startsAt)), time: texts.time(slot.startsAt) }), tone: 'success' });
      setAsking(null);
    } catch (error) {
      setSlot(null);
      toast({ title: t(`failure.${failureOf(error)}`), tone: 'danger' });
    }
  };

  return (
    <div className="column py-12 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="type-display text-wine">{t('mine.title')}</h1>
        <KitLink href={FULL_ROUTES_PATH.CLINIC.BOOK} className={biteButton()}>
          {t('mine.book')}
        </KitLink>
      </div>

      <Conditional.If condition={isPending}>
        <Spinner size="lg" className="mx-auto my-24" />
      </Conditional.If>
      <Conditional.If condition={isError}>
        <p role="alert" className="type-lead my-16">
          {t('mine.failed')}
        </p>
      </Conditional.If>
      <Conditional.If condition={data !== undefined && coming.length === 0}>
        <p className="type-lead text-fg-muted my-10 max-w-lg">{t('mine.none')}</p>
      </Conditional.If>

      <ul className="wide:grid-cols-3 mt-10 grid gap-6 md:grid-cols-2">
        {coming.map((appointment) => {
          const canChange = Date.parse(appointment.startsAt) - now > TWO_HOURS;
          return (
            <li key={appointment.id}>
              <Ticket
                service={appointment.serviceId}
                doctor={appointment.doctorId}
                startsAt={appointment.startsAt}
                tooth={appointment.tooth}
                number={appointment.number}
                price={appointment.price}
                className="shadow-raised h-full"
              >
                <p className="type-small mt-4 font-semibold">{t(`status.${appointment.status}`)}</p>
                <Conditional>
                  <Conditional.If condition={canChange}>
                    <div className="mt-4 flex gap-2">
                      <button type="button" onClick={ask('move', appointment)} className={chip()}>
                        {t('mine.move')}
                      </button>
                      <button type="button" onClick={ask('cancel', appointment)} className={chip()}>
                        {t('mine.cancel')}
                      </button>
                    </div>
                  </Conditional.If>
                  <Conditional.Else>
                    <p className="type-small text-fg-muted mt-2">{t('mine.soon')}</p>
                  </Conditional.Else>
                </Conditional>
              </Ticket>
            </li>
          );
        })}
      </ul>

      <Conditional.If condition={past.length > 0}>
        <h2 className="type-heading text-wine mt-16">{t('mine.past')}</h2>
        <ul className="wide:grid-cols-3 mt-6 grid gap-6 md:grid-cols-2">
          {past.map((appointment) => (
            <li key={appointment.id}>
              <Ticket
                service={appointment.serviceId}
                doctor={appointment.doctorId}
                startsAt={appointment.startsAt}
                tooth={appointment.tooth}
                number={appointment.number}
                price={appointment.price}
                isFaded
                className="h-full"
              >
                <p className="type-small mt-4 font-semibold">
                  {t(`status.${appointment.status === 'booked' || appointment.status === 'confirmed' ? 'done' : appointment.status}`)}
                </p>
              </Ticket>
            </li>
          ))}
        </ul>
      </Conditional.If>

      <Dialog open={asking !== null} onOpenChange={handleOpen}>
        <Dialog.Content
          title={asking?.kind === 'move' ? t('mine.moveTitle') : t('mine.cancelTitle')}
          description={
            asking
              ? t('mine.current', {
                  service: texts.service(asking.appointment.serviceId),
                  day: texts.day(dayOf(asking.appointment.startsAt)),
                  time: texts.time(asking.appointment.startsAt),
                })
              : ''
          }
          className="max-w-2xl"
        >
          <Conditional>
            <Conditional.If condition={asking?.kind === 'move'}>
              <SlotPicker
                service={asking?.appointment.serviceId ?? 'checkup'}
                doctor={asking?.appointment.doctorId ?? null}
                value={slot}
                onChange={setSlot}
              />
              <button
                type="button"
                disabled={!slot || move.isPending}
                onClick={() => void handleMove()}
                className={biteButton({ className: 'w-full' })}
              >
                {slot ? t('mine.moveTo', { day: texts.day(dayOf(slot.startsAt)), time: texts.time(slot.startsAt) }) : t('form.needTime')}
              </button>
            </Conditional.If>
            <Conditional.Else>
              <div className="flex flex-wrap gap-3 pt-2">
                <button type="button" disabled={cancel.isPending} onClick={() => void handleCancel()} className={biteButton()}>
                  {t('mine.cancelYes')}
                </button>
                <button type="button" onClick={() => setAsking(null)} className={chip({ className: 'min-h-13 px-6' })}>
                  {t('mine.cancelNo')}
                </button>
              </div>
            </Conditional.Else>
          </Conditional>
        </Dialog.Content>
      </Dialog>
    </div>
  );
}

export default AppointmentsPage;
