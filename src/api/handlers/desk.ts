import type { AppointmentForReadDto, AppointmentStatus, DayOffForReadDto, DoctorId, WorkingHoursForReadDto } from '@app-types';

import { APPOINTMENT_COLUMNS, toAppointment } from './appointments';
import { demoDesk } from './deskDemo';

const client = async () => (await import('@api/config/SupabaseClient')).supabase;

export type StatusChange = { id: string; status: AppointmentStatus };
export type HoursChange = { doctorId: DoctorId; weekday: number; opens: string | null; closes: string | null };
export type DayOffChange = DayOffForReadDto & { isOff: boolean };

/** One Cairo day's appointments. `from` and `to` are the instants it starts and ends. */
export type DayQuery = { day: string; from: string; to: string };

/** What the desk page needs, from the clinic's database or from the demo's memory. */
export type Desk = {
  getDay: (query: DayQuery) => Promise<AppointmentForReadDto[]>;
  getHours: () => Promise<WorkingHoursForReadDto[]>;
  getDaysOff: () => Promise<DayOffForReadDto[]>;
  setStatus: (change: StatusChange) => Promise<void>;
  setHours: (change: HoursChange) => Promise<void>;
  setDayOff: (change: DayOffChange) => Promise<void>;
};

async function getHours(): Promise<WorkingHoursForReadDto[]> {
  const { data, error } = await (await client()).from('working_hours').select('doctor_id, weekday, opens, closes');
  if (error) throw error;
  return data.map(({ doctor_id, weekday, opens, closes }) => ({
    doctorId: doctor_id as DoctorId,
    weekday,
    opens: opens.slice(0, 5),
    closes: closes.slice(0, 5),
  }));
}

const liveDesk: Desk = {
  async getDay({ from, to }) {
    const { data, error } = await (
      await client()
    )
      .from('appointments')
      .select(APPOINTMENT_COLUMNS)
      .gte('starts_at', from)
      .lt('starts_at', to)
      .order('starts_at')
      .range(0, 199);
    if (error) throw error;
    return data.map(toAppointment);
  },
  getHours,
  async getDaysOff() {
    const { data, error } = await (await client()).from('days_off').select('doctor_id, day');
    if (error) throw error;
    return data.map((row) => ({ doctorId: row.doctor_id as DoctorId, day: row.day }));
  },
  async setStatus({ id, status }) {
    const { error } = await (await client()).rpc('set_status', { appointment_id: id, next_status: status });
    if (error) throw error;
  },
  async setHours({ doctorId, weekday, opens, closes }) {
    const times = opens && closes ? { opens_at: opens, closes_at: closes } : {};
    const { error } = await (await client()).rpc('set_hours', { doctor: doctorId, day_of_week: weekday, ...times });
    if (error) throw error;
  },
  async setDayOff({ doctorId, day, isOff }) {
    const { error } = await (await client()).rpc('set_day_off', { doctor: doctorId, off_day: day, is_off: isOff });
    if (error) throw error;
  },
};

/** Row level security shows a person only their own line here: none means a visitor. */
async function getIsStaff(): Promise<boolean> {
  const { data, error } = await (await client()).from('staff').select('user_id').limit(1);
  if (error) throw error;
  return data.length > 0;
}

export const deskHandler = {
  getIsStaff: { queryKey: 'desk/is-staff', request: getIsStaff },
  getHours: { queryKey: 'desk/hours', request: getHours },
  live: liveDesk,
  demo: demoDesk,
} as const;
