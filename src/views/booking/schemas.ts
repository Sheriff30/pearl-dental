import { z } from 'zod';

export type BookingForm = { name: string; phone: string; note: string };

export type BookingMessages = Record<'name' | 'phone' | 'note', string>;

/** The same limits the database checks. */
export const bookingSchema = (messages: BookingMessages) =>
  z.object({
    name: z.string().trim().min(2, messages.name).max(80, messages.name),
    phone: z
      .string()
      .trim()
      .refine((value) => /^\+?[\d\s().-]+$/.test(value) && /^\d{8,15}$/.test(value.replace(/\D/g, '')), messages.phone),
    note: z.string().trim().max(500, messages.note),
  });
