import type { FC } from 'react';

import { Select, Switch } from '@components/ui';
import { Conditional } from '@components/utils';

import type { DeskMode } from '@hooks/queries';
import { useDeskMutations } from '@hooks/mutations';
import { useAppTranslation } from '@hooks/shared';

import { DOCTORS } from '@constants';
import { DoctorPortrait, formatWeekday, useClinicTexts } from '@views/clinic';
import type { DoctorId, WorkingHoursForReadDto } from '@app-types';

const WEEK = [6, 0, 1, 2, 3, 4, 5] as const;
const TIMES = Array.from({ length: 31 }, (_, index) => {
  const minutes = 8 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${minutes % 60 ? '30' : '00'}`;
});

type HoursEditorProps = { mode: DeskMode; hours: WorkingHoursForReadDto[] };

/** Each doctor's week. A change is saved as it is made, and the site offers the new times at once. */
const HoursEditor: FC<HoursEditorProps> = ({ mode, hours }) => {
  const { t } = useAppTranslation('desk');
  const texts = useClinicTexts();
  const { setHours } = useDeskMutations(mode);

  const save = (doctorId: DoctorId, weekday: number, opens: string | null, closes: string | null) =>
    setHours.mutate({ doctorId, weekday, opens, closes });

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {DOCTORS.map(({ id }) => (
        <section key={id} className="border-border rounded-lg border bg-white p-4 md:p-6" aria-labelledby={`hours-${id}`}>
          <div className="mb-3 flex items-center gap-3">
            <DoctorPortrait doctor={id} eager className="size-12 rounded-full" />
            <div>
              <h2 id={`hours-${id}`} className="font-semibold">
                {texts.doctor(id)}
              </h2>
              <p className="text-fg-muted text-sm">{texts.doctorField(id)}</p>
            </div>
          </div>
          <ul>
            {WEEK.map((weekday) => {
              const shift = hours.find((entry) => entry.doctorId === id && entry.weekday === weekday);
              const name = `${texts.doctor(id)}, ${formatWeekday(weekday, texts.language)}`;
              const times = (from: string, to: string) => TIMES.filter((time) => time > from && time < to);
              return (
                <li key={weekday} className="border-border-subtle flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 border-t py-2">
                  <Switch
                    checked={!!shift}
                    aria-label={name}
                    onCheckedChange={(isOn) => save(id, weekday, isOn ? '14:00' : null, isOn ? '20:00' : null)}
                  />
                  <span className="w-20 text-sm font-medium">{formatWeekday(weekday, texts.language)}</span>
                  <Conditional>
                    <Conditional.If condition={!!shift}>
                      <div className="ms-auto flex items-center gap-2">
                        <Select value={shift?.opens ?? ''} onValueChange={(opens) => save(id, weekday, opens, shift?.closes ?? null)}>
                          <Select.Trigger aria-label={`${name}, ${t('hours.from')}`} className="w-29">
                            <Select.Value />
                          </Select.Trigger>
                          <Select.Content>
                            {times('00:00', shift?.closes ?? '23:59').map((time) => (
                              <Select.Item key={time} value={time}>
                                {texts.clock(time)}
                              </Select.Item>
                            ))}
                          </Select.Content>
                        </Select>
                        <span className="text-fg-muted text-sm">{t('hours.to')}</span>
                        <Select value={shift?.closes ?? ''} onValueChange={(closes) => save(id, weekday, shift?.opens ?? null, closes)}>
                          <Select.Trigger aria-label={`${name}, ${t('hours.to')}`} className="w-29">
                            <Select.Value />
                          </Select.Trigger>
                          <Select.Content>
                            {times(shift?.opens ?? '00:00', '24:00').map((time) => (
                              <Select.Item key={time} value={time}>
                                {texts.clock(time)}
                              </Select.Item>
                            ))}
                          </Select.Content>
                        </Select>
                      </div>
                    </Conditional.If>
                    <Conditional.Else>
                      <span className="text-fg-muted ms-auto text-sm">{t('hours.off')}</span>
                    </Conditional.Else>
                  </Conditional>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
};

export default HoursEditor;
