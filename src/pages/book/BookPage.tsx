import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router';

import { useForm } from 'react-hook-form';

import { Alert } from '@components/ui';

import { FormContainer, FormInput, FormTextarea } from '@components/forms';
import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useBookMutation } from '@hooks/mutations';
import { useAppTranslation, useAuth, useNow } from '@hooks/shared';

import { cn, formResolver } from '@utils';
import { doctorsFor, findDoctor, findService, SERVICES } from '@constants';
import { FULL_ROUTES_PATH } from '@routes';
import { type BookingForm, bookingSchema, downloadCalendarFile, failureOf, SlotPicker, Ticket } from '@views/booking';
import { biteButton, chip, DoctorPortrait, useClinicTexts } from '@views/clinic';
import type { DoctorId, ServiceId, SlotForReadDto } from '@app-types';

import { CalendarPlus } from 'lucide-react';

const isTooth = (value: number) => {
  const quarter = Math.floor(value / 10);
  return quarter >= 1 && quarter <= 4 && value % 10 >= 1 && value % 10 <= 8;
};

type Booked = { number: number; service: ServiceId; slot: SlotForReadDto; id: string };

/** Everything about one visit on one page: what, who, when, and the card that fills in as they are chosen. */
function BookPage() {
  const { t } = useAppTranslation('booking');
  const { t: tClinic } = useAppTranslation('clinic');
  const texts = useClinicTexts();
  const { isAuthed, currentUser } = useAuth();
  const [params, setParams] = useSearchParams();
  const book = useBookMutation();
  const now = useNow().getTime();

  const service: ServiceId = findService(params.get('service'))?.id ?? 'checkup';
  const asked = findDoctor(params.get('doctor'));
  const doctor: DoctorId | null = asked?.services.includes(service) ? asked.id : null;
  const toothParam = Number(params.get('tooth'));
  const tooth = isTooth(toothParam) ? toothParam : null;
  const at = params.get('at');

  const [slot, setSlot] = useState<SlotForReadDto | null>(() =>
    doctor && at && Date.parse(at) > now ? { doctorId: doctor, startsAt: at } : null,
  );
  const [booked, setBooked] = useState<Booked | null>(null);
  /** Kept while a booking is retried, so a lost answer can't book twice. */
  const attempt = useRef<string | null>(null);

  const form = useForm<BookingForm>({
    resolver: formResolver<BookingForm>(
      bookingSchema({ name: t('form.nameError'), phone: t('form.phoneError'), note: t('form.noteError') }),
    ),
    defaultValues: { name: currentUser?.name ?? '', phone: '', note: '' },
  });

  const choose = (key: 'service' | 'doctor', value: string | null) => {
    setSlot(null);
    attempt.current = null;
    book.reset();
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('at');
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  };
  const handleSlot = (next: SlotForReadDto) => {
    setSlot(next);
    attempt.current = null;
    book.reset();
  };

  const handleBook = async (values: BookingForm) => {
    if (!slot) return;
    attempt.current ??= crypto.randomUUID();
    const id = attempt.current;
    try {
      const number = await book.mutateAsync({ id, serviceId: service, ...slot, ...values, tooth });
      setBooked({ number, service, slot, id });
      window.scrollTo({ top: 0 });
    } catch (error) {
      if (failureOf(error) === 'taken') setSlot(null);
    }
  };

  const handleCalendar = () => {
    if (!booked) return;
    downloadCalendarFile({
      id: booked.id,
      title: t('done.event', { service: texts.service(booked.service), doctor: texts.doctor(booked.slot.doctorId) }),
      place: tClinic('address'),
      startsAt: booked.slot.startsAt,
      minutes: findService(booked.service)?.minutes ?? 30,
    });
  };
  const handleAgain = () => {
    setBooked(null);
    setSlot(null);
    attempt.current = null;
    book.reset();
  };

  return (
    <Conditional>
      <Conditional.If condition={booked !== null}>
        <section className="bg-gum min-h-[80vh] py-14 md:py-20" aria-labelledby="done-title">
          <div className="column wide:grid-cols-2 grid items-center gap-12">
            <div className="text-wine-deep">
              <h1 id="done-title" className="type-hero" tabIndex={-1}>
                {t('done.title')}
              </h1>
              <p className="type-lead mt-5 max-w-lg">{t('done.text')}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={handleCalendar} className={biteButton()}>
                  <CalendarPlus aria-hidden className="size-5" />
                  {t('done.calendar')}
                </button>
                <Conditional>
                  <Conditional.If condition={isAuthed}>
                    <KitLink href={FULL_ROUTES_PATH.CLINIC.APPOINTMENTS} className={biteButton({ tone: 'white' })}>
                      {t('done.mine')}
                    </KitLink>
                  </Conditional.If>
                  <Conditional.Else>
                    <KitLink
                      href={`${FULL_ROUTES_PATH.AUTH.SIGN_UP}?next=${encodeURIComponent(FULL_ROUTES_PATH.CLINIC.APPOINTMENTS)}`}
                      className={biteButton({ tone: 'white' })}
                    >
                      {t('done.account')}
                    </KitLink>
                  </Conditional.Else>
                </Conditional>
              </div>
              <Conditional.If condition={!isAuthed}>
                <p className="type-small mt-4 max-w-md">{t('done.why')}</p>
              </Conditional.If>
              <button
                type="button"
                onClick={handleAgain}
                className="focus-ring type-strong mt-8 cursor-pointer underline underline-offset-4"
              >
                {t('done.again')}
              </button>
            </div>
            <div className="mx-auto w-full max-w-md">
              <div className="bg-wine-deep relative z-10 h-3 rounded-full" aria-hidden />
              <Ticket
                service={booked?.service ?? 'checkup'}
                doctor={booked?.slot.doctorId ?? null}
                startsAt={booked?.slot.startsAt ?? null}
                tooth={tooth}
                number={booked?.number}
                className="printed mx-4 -mt-1.5 rounded-t-none pt-2"
              />
            </div>
          </div>
        </section>
      </Conditional.If>

      <Conditional.Else>
        <div className="column wide:grid-cols-book wide:gap-x-14 grid gap-y-10 py-12 md:py-16">
          <div className="flex flex-col gap-12">
            <h1 className="type-display text-wine">{t('title')}</h1>

            <section aria-labelledby="book-service">
              <h2 id="book-service" className="type-heading text-wine mb-4">
                {t('service')}
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {SERVICES.map(({ id, price }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={id === service}
                    onClick={() => choose('service', id)}
                    className={chip({ picked: id === service, className: 'min-h-12 px-5' })}
                  >
                    {texts.service(id)}
                    <span className={cn('type-small font-normal', id !== service && 'text-fg-muted')}>{texts.price(price)}</span>
                  </button>
                ))}
              </div>
              <p className="type-body text-fg-muted mt-4 max-w-xl">{texts.serviceText(service)}</p>
            </section>

            <section aria-labelledby="book-doctor">
              <h2 id="book-doctor" className="type-heading text-wine mb-4">
                {t('doctor')}
              </h2>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  aria-pressed={doctor === null}
                  onClick={() => choose('doctor', null)}
                  className={chip({ picked: doctor === null, className: 'min-h-16 px-6' })}
                >
                  {t('anyone')}
                </button>
                {doctorsFor(service).map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={doctor === id}
                    onClick={() => choose('doctor', id)}
                    className={chip({ picked: doctor === id, className: 'min-h-16 gap-3 ps-2 pe-6' })}
                  >
                    <DoctorPortrait doctor={id} eager className="size-12 rounded-full" />
                    {texts.doctor(id)}
                  </button>
                ))}
              </div>
            </section>

            <section aria-labelledby="book-time">
              <h2 id="book-time" className="type-heading text-wine mb-4">
                {t('when')}
              </h2>
              <SlotPicker key={`${service}-${doctor}`} service={service} doctor={doctor} value={slot} onChange={handleSlot} />
            </section>
          </div>

          <aside className="wide:pt-2">
            <div className="sticky top-24">
              <Ticket
                service={service}
                doctor={slot?.doctorId ?? doctor}
                startsAt={slot?.startsAt ?? null}
                tooth={tooth}
                className="shadow-raised"
              >
                <FormContainer
                  formContext={form}
                  noValidate
                  className="border-gum-light mt-5 flex flex-col gap-4 border-t-2 border-dashed pt-5"
                  onSuccess={handleBook}
                >
                  <FormInput<BookingForm> name="name" label={t('form.name')} autoComplete="name" maxLength={80} required />
                  <FormInput<BookingForm>
                    name="phone"
                    label={t('form.phone')}
                    type="tel"
                    autoComplete="tel"
                    dir="ltr"
                    placeholder="0100 000 0000"
                    required
                  />
                  <FormTextarea<BookingForm> name="note" label={t('form.note')} placeholder={t('form.noteHint')} rows={2} maxLength={500} />
                  <Conditional.If condition={book.isError}>
                    <Alert tone="danger">
                      <Alert.Description>{t(`failure.${failureOf(book.error)}`)}</Alert.Description>
                    </Alert>
                  </Conditional.If>
                  <button type="submit" disabled={!slot || book.isPending} className={biteButton({ className: 'w-full' })}>
                    {slot ? t(book.isPending ? 'form.sending' : 'form.submit') : t('form.needTime')}
                  </button>
                  <p className="type-small text-fg-muted">{t('form.demo')}</p>
                </FormContainer>
              </Ticket>
            </div>
          </aside>
        </div>
      </Conditional.Else>
    </Conditional>
  );
}

export default BookPage;
