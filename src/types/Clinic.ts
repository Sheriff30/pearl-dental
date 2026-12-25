export type ServiceId =
  | 'checkup'
  | 'cleaning'
  | 'filling'
  | 'root-canal'
  | 'crown'
  | 'extraction'
  | 'implant'
  | 'whitening'
  | 'braces'
  | 'kids';

export type DoctorId = 'omar' | 'karim' | 'yassin' | 'tarek';

export type ServiceForReadDto = { id: ServiceId; minutes: number; price: number };

export type DoctorForReadDto = { id: DoctorId; services: readonly ServiceId[] };

export type AppointmentStatus = 'booked' | 'confirmed' | 'done' | 'missed' | 'cancelled';

/** A start one doctor could still take. Times are ISO strings; the clinic's days and hours are Cairo's. */
export type SlotForReadDto = { doctorId: DoctorId; startsAt: string };

export type AppointmentForCreateDto = {
  /** Made in the browser, so sending the same booking twice books once. */
  id: string;
  serviceId: ServiceId;
  doctorId: DoctorId;
  startsAt: string;
  name: string;
  phone: string;
  note: string;
  tooth: number | null;
};

export type AppointmentForReadDto = Omit<AppointmentForCreateDto, 'startsAt'> & {
  number: number;
  startsAt: string;
  endsAt: string;
  price: number;
  status: AppointmentStatus;
};

/** One doctor's stretch of work on one weekday (0 is Sunday), as HH:MM. No entry: a day off. */
export type WorkingHoursForReadDto = { doctorId: DoctorId; weekday: number; opens: string; closes: string };

export type DayOffForReadDto = { doctorId: DoctorId; day: string };
