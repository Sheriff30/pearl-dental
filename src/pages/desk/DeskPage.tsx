import { useState } from 'react';

import { Button, IconButton, Spinner, Tabs } from '@components/ui';

import { LanguageSwitcher, Toaster } from '@components/shared';
import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useDeskMutations } from '@hooks/mutations';
import { type DeskMode, useDeskDayQuery, useDeskDaysOffQuery, useDeskHoursQuery, useIsStaffQuery } from '@hooks/queries';
import { useAppTranslation, useAuth, useNow } from '@hooks/shared';

import { cn } from '@utils';
import { DOCTORS } from '@constants';
import { PearlLogo } from '@assets/icons';
import { FULL_ROUTES_PATH } from '@routes';
import { addDays, dayOf, startOf, useClinicTexts, weekdayOf } from '@views/clinic';
import { AppointmentDialog, DaySchedule, HoursEditor } from '@views/desk';
import type { AppointmentStatus, DoctorId } from '@app-types';

import { ChevronLeft, ChevronRight } from 'lucide-react';

/** The clinic's side. Staff work on the real book; anyone else gets the same screens on made-up patients. */
function DeskPage() {
  const { t } = useAppTranslation('desk');
  const { t: tClinic } = useAppTranslation('clinic');
  const { isAuthed } = useAuth();
  const { data: isStaff, isPending: isChecking } = useIsStaffQuery(isAuthed);

  return (
    <>
      <Toaster />
      <div className="bg-canvas text-fg min-h-dvh">
        <header className="border-border border-b bg-white">
          <div className="mx-auto flex h-16 max-w-screen-2xl items-center gap-4 px-4 md:px-8">
            <KitLink
              href={FULL_ROUTES_PATH.HOME.INDEX}
              className="focus-ring text-wine flex items-center gap-2"
              aria-label={tClinic('nav.home')}
            >
              <PearlLogo width="28" height="28" />
              <span className="font-display text-2xl leading-none">{tClinic('name')}</span>
            </KitLink>
            <p className="text-fg-muted text-sm">{t('title')}</p>
            <div className="ms-auto">
              <LanguageSwitcher />
            </div>
          </div>
        </header>
        <Conditional>
          <Conditional.If condition={isAuthed && isChecking}>
            <Spinner size="lg" className="mx-auto my-32" />
          </Conditional.If>
          <Conditional.Else>
            <DeskBoard mode={isStaff ? 'live' : 'demo'} />
          </Conditional.Else>
        </Conditional>
      </div>
    </>
  );
}

function DeskBoard({ mode }: { mode: DeskMode }) {
  const { t } = useAppTranslation('desk');
  const texts = useClinicTexts();
  const today = dayOf(useNow());

  // The clinic is shut on Fridays: a visitor starts on a day with something to see.
  const [day, setDay] = useState(() => (mode === 'demo' && weekdayOf(today) === 5 ? addDays(today, 1) : today));
  const [openId, setOpenId] = useState<string | null>(null);

  const { data: appointments, isPending, isError } = useDeskDayQuery(mode, { day, from: startOf(day), to: startOf(addDays(day, 1)) });
  const { data: hours } = useDeskHoursQuery(mode);
  const { data: daysOff } = useDeskDaysOffQuery(mode);
  const { setStatus, setDayOff } = useDeskMutations(mode);

  const live = appointments?.filter(({ status }) => status !== 'cancelled') ?? [];
  const offToday = daysOff?.filter((entry) => entry.day === day).map(({ doctorId }) => doctorId) ?? [];
  const weekday = weekdayOf(day);
  const isWorking = (id: DoctorId) => !!hours?.some((shift) => shift.doctorId === id && shift.weekday === weekday);

  const figures = [
    { key: 'all', value: String(live.length) },
    { key: 'waiting', value: String(live.filter(({ status }) => status === 'booked').length) },
    { key: 'money', value: texts.price(live.filter(({ status }) => status !== 'missed').reduce((sum, { price }) => sum + price, 0)) },
  ];

  const handleStatus = (status: AppointmentStatus) => {
    if (openId) setStatus.mutate({ id: openId, status }, { onSuccess: () => setOpenId(null) });
  };

  return (
    <main id="main" className="mx-auto max-w-screen-2xl px-4 py-6 md:px-8">
      <Conditional.If condition={mode === 'demo'}>
        <p className="bg-mint/50 text-mint-deep rounded-paper mb-6 px-4 py-3 text-sm">{t('demo')}</p>
      </Conditional.If>

      <Tabs defaultValue="day">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1">
            <IconButton aria-label={t('day.before')} onClick={() => setDay(addDays(day, -1))}>
              <ChevronLeft className="rtl:rotate-180" />
            </IconButton>
            <h1 className="min-w-44 text-center text-lg font-semibold">{texts.day(day)}</h1>
            <IconButton aria-label={t('day.after')} onClick={() => setDay(addDays(day, 1))}>
              <ChevronRight className="rtl:rotate-180" />
            </IconButton>
            <Button variant="outline" size="sm" disabled={day === today} onClick={() => setDay(today)}>
              {t('day.today')}
            </Button>
          </div>
          <Tabs.List>
            <Tabs.Trigger value="day">{t('tabs.day')}</Tabs.Trigger>
            <Tabs.Trigger value="hours">{t('tabs.hours')}</Tabs.Trigger>
          </Tabs.List>
        </div>

        <Tabs.Content value="day">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <dl className="flex flex-wrap gap-x-10 gap-y-3">
              {figures.map(({ key, value }) => (
                <div key={key}>
                  <dt className="text-fg-muted text-sm">{t(`figures.${key}`)}</dt>
                  <dd className="text-xl font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-fg-muted">{t('off.title')}</span>
              {DOCTORS.filter(({ id }) => isWorking(id)).map(({ id }) => {
                const isOff = offToday.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isOff}
                    onClick={() => setDayOff.mutate({ doctorId: id, day, isOff: !isOff })}
                    className={cn(
                      'focus-ring min-h-9 cursor-pointer rounded-full border px-3',
                      isOff ? 'border-lip bg-gum-light' : 'border-border-strong/50 hover:border-wine bg-white',
                    )}
                  >
                    {texts.doctor(id)}
                  </button>
                );
              })}
            </div>
          </div>

          <Conditional.If condition={isPending}>
            <Spinner size="lg" className="mx-auto my-24" />
          </Conditional.If>
          <Conditional.If condition={isError}>
            <p role="alert">{t('failed')}</p>
          </Conditional.If>
          <Conditional.If condition={appointments !== undefined && hours !== undefined}>
            <DaySchedule
              day={day}
              appointments={appointments ?? []}
              hours={hours ?? []}
              weekday={weekday}
              offToday={offToday}
              onOpen={({ id }) => setOpenId(id)}
            />
          </Conditional.If>
        </Tabs.Content>

        <Tabs.Content value="hours">
          <p className="text-fg-muted mb-5 text-sm">{t('hours.text')}</p>
          <HoursEditor mode={mode} hours={hours ?? []} />
        </Tabs.Content>
      </Tabs>

      <AppointmentDialog
        appointment={appointments?.find(({ id }) => id === openId) ?? null}
        isSaving={setStatus.isPending}
        onClose={() => setOpenId(null)}
        onStatus={handleStatus}
      />
    </main>
  );
}

export default DeskPage;
