'use client';

import { useAppTranslation } from '@hooks/shared';

import { placeOf, type Symptom } from '@constants';
import type { DoctorId, ServiceId } from '@app-types';

import { formatClock, formatDay, formatPrice, formatTime } from './time';

/** The clinic's words for the things it deals in, in the visitor's language. */
export const useClinicTexts = () => {
  const { t, currentLanguage: language } = useAppTranslation('clinic');

  return {
    language,
    service: (id: ServiceId) => t(`services.${id}.name`),
    serviceText: (id: ServiceId) => t(`services.${id}.text`),
    doctor: (id: DoctorId) => t(`doctors.${id}.name`),
    doctorField: (id: DoctorId) => t(`doctors.${id}.field`),
    doctorText: (id: DoctorId) => t(`doctors.${id}.text`),
    symptom: (id: Symptom) => t(`symptoms.${id}`),
    tooth: (tooth: number) => t('teeth.full', { name: t(`teeth.${placeOf(tooth)}`), side: t(`teeth.side.${Math.floor(tooth / 10)}`) }),
    /** Half hours, as people say them: "an hour and a half". */
    minutes: (minutes: number) => {
      const hours = Math.floor(minutes / 60);
      const half = minutes % 60 > 0;
      if (hours === 0) return t('duration.half');
      return half ? t('duration.andHalf', { hours: t('duration.hours', { count: hours }) }) : t('duration.hours', { count: hours });
    },
    price: (price: number) => formatPrice(price, language),
    time: (at: string | Date) => formatTime(at, language),
    /** '14:00' as people say it. */
    clock: (time: string) => formatClock(time, language),
    day: (day: string, options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) =>
      formatDay(day, language, options),
  };
};
