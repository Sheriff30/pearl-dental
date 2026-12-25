import type { DoctorForReadDto, DoctorId, ServiceForReadDto, ServiceId } from '@app-types';

/** What the clinic does. The database holds the same list and has the last word on price and length. */
export const SERVICES: readonly ServiceForReadDto[] = [
  { id: 'checkup', minutes: 30, price: 300 },
  { id: 'cleaning', minutes: 60, price: 750 },
  { id: 'filling', minutes: 60, price: 900 },
  { id: 'root-canal', minutes: 90, price: 2800 },
  { id: 'crown', minutes: 60, price: 3500 },
  { id: 'extraction', minutes: 30, price: 600 },
  { id: 'implant', minutes: 90, price: 14000 },
  { id: 'whitening', minutes: 60, price: 3800 },
  { id: 'braces', minutes: 30, price: 400 },
  { id: 'kids', minutes: 30, price: 350 },
];

export const DOCTORS: readonly DoctorForReadDto[] = [
  { id: 'omar', services: ['checkup', 'cleaning', 'crown', 'whitening'] },
  { id: 'karim', services: ['checkup', 'filling', 'root-canal', 'extraction'] },
  { id: 'yassin', services: ['checkup', 'cleaning', 'braces', 'kids'] },
  { id: 'tarek', services: ['checkup', 'crown', 'extraction', 'implant'] },
];

export const findService = (id: string | null | undefined): ServiceForReadDto | undefined => SERVICES.find((service) => service.id === id);
export const findDoctor = (id: string | null | undefined): DoctorForReadDto | undefined => DOCTORS.find((doctor) => doctor.id === id);
export const doctorsFor = (service: ServiceId): DoctorId[] =>
  DOCTORS.filter(({ services }) => services.includes(service)).map(({ id }) => id);

export const SYMPTOMS = ['cold', 'constant', 'broken', 'bleeding', 'missing', 'wisdom', 'colour'] as const;
export type Symptom = (typeof SYMPTOMS)[number];

/** Which treatment a complaint usually leads to. The dentist decides; this only finds the right first visit. */
const TREATMENT: Record<Symptom, ServiceId> = {
  cold: 'filling',
  constant: 'root-canal',
  broken: 'crown',
  bleeding: 'cleaning',
  missing: 'implant',
  wisdom: 'extraction',
  colour: 'whitening',
};
export const treatmentFor = (symptom: Symptom): ServiceId => TREATMENT[symptom];

/** A tooth in the dentists' own numbering (FDI): the quarter of the mouth, then its place from the middle. */
export const placeOf = (tooth: number): number => tooth % 10;

/** Only a wisdom tooth can trouble like one, and only front teeth are whitened for their colour. */
export const symptomsOf = (tooth: number): Symptom[] =>
  SYMPTOMS.filter((symptom) => {
    if (symptom === 'wisdom') return placeOf(tooth) === 8;
    if (symptom === 'colour') return placeOf(tooth) <= 3;
    return !(symptom === 'missing' && placeOf(tooth) === 8);
  });
