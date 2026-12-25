import type { AppointmentForCreateDto, AppointmentForReadDto, AppointmentStatus, DoctorId, ServiceId, SlotForReadDto } from '@app-types';

import { getPersistentData, persistData } from '@utils';

// Loaded when free times are first asked for, so the page itself never waits for Supabase.
const client = async () => (await import('@api/config/SupabaseClient')).supabase;

/** Bookings made in this browser without an account: they join the account on the next sign-in. */
const MINE_KEY = 'pearl-bookings';

const heldIds = (): string[] => {
  const held: unknown = getPersistentData(MINE_KEY);
  return Array.isArray(held) ? held.filter((id): id is string => typeof id === 'string') : [];
};
const holdIds = (ids: string[]) => {
  try {
    persistData(MINE_KEY, ids);
  } catch {
    // Storage blocked: the booking stands, it just won't join an account by itself.
  }
};

export const APPOINTMENT_COLUMNS = 'id, number, doctor_id, service_id, starts_at, ends_at, name, phone, note, tooth, price, status';

export type AppointmentRow = {
  id: string;
  number: number;
  doctor_id: string;
  service_id: string;
  starts_at: string;
  ends_at: string;
  name: string;
  phone: string;
  note: string;
  tooth: number | null;
  price: number;
  status: string;
};

export const toAppointment = ({
  doctor_id,
  service_id,
  starts_at: startsAt,
  ends_at: endsAt,
  status,
  ...row
}: AppointmentRow): AppointmentForReadDto => ({
  ...row,
  doctorId: doctor_id as DoctorId,
  serviceId: service_id as ServiceId,
  startsAt,
  endsAt,
  status: status as AppointmentStatus,
});

type SlotsQuery = { service: ServiceId; from: string; to: string };

/** Every start that is still free for a service, between two Cairo days, earliest first. */
async function getFreeSlots({ service, from, to }: SlotsQuery): Promise<SlotForReadDto[]> {
  const { data, error } = await (await client()).rpc('free_slots', { service, day_from: from, day_to: to });
  if (error) throw error;
  return data.map((row) => ({ doctorId: row.doctor_id as DoctorId, startsAt: row.starts_at }));
}

/** Books, and answers with the appointment's number. `taken`: someone else got there first. */
async function book({ id, serviceId, doctorId, startsAt, name, phone, note, tooth }: AppointmentForCreateDto): Promise<number> {
  const supabase = await client();
  const { data, error } = await supabase.rpc('book', {
    appointment_id: id,
    service: serviceId,
    doctor: doctorId,
    at: startsAt,
    name,
    phone,
    note,
    ...(tooth ? { tooth } : {}),
  });
  if (error) throw error;
  const { data: auth } = await supabase.auth.getSession();
  if (!auth.session) holdIds([...heldIds().filter((held) => held !== id), id].slice(-20));
  return (data as { number: number }).number;
}

/** The signed-in patient's own, soonest last, with what they booked before signing in. */
async function getMine(userId: string): Promise<AppointmentForReadDto[]> {
  const supabase = await client();
  const held = heldIds();
  if (held.length) {
    const { error } = await supabase.rpc('claim', { ids: held });
    if (!error) holdIds([]);
  }
  const { data, error } = await supabase
    .from('appointments')
    .select(APPOINTMENT_COLUMNS)
    // Staff can read everyone's; this page is only ever about one's own.
    .eq('user_id', userId)
    .order('starts_at', { ascending: false })
    .range(0, 49);
  if (error) throw error;
  return data.map(toAppointment);
}

async function cancel(id: string): Promise<void> {
  const { error } = await (await client()).rpc('cancel', { appointment_id: id });
  if (error) throw error;
}

async function move({ id, doctorId, startsAt }: { id: string } & SlotForReadDto): Promise<void> {
  const { error } = await (await client()).rpc('move', { appointment_id: id, doctor: doctorId, at: startsAt });
  if (error) throw error;
}

export const appointmentsHandler = {
  getFreeSlots: { queryKey: 'appointments/free-slots', request: getFreeSlots },
  getMine: { queryKey: 'appointments/mine', request: getMine },
  book: { mutationKey: 'appointments/book', request: book },
  cancel: { mutationKey: 'appointments/cancel', request: cancel },
  move: { mutationKey: 'appointments/move', request: move },
} as const;
