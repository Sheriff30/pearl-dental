/** The part of the shared Supabase project that belongs to this app: the `clinic` schema. */
type ReadOnly<Row> = { Row: Row; Insert: never; Update: never; Relationships: [] };

type Tables = {
  working_hours: ReadOnly<{ doctor_id: string; weekday: number; opens: string; closes: string }>;
  days_off: ReadOnly<{ doctor_id: string; day: string }>;
  staff: ReadOnly<{ user_id: string }>;
  appointments: ReadOnly<{
    id: string;
    number: number;
    user_id: string | null;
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
    created_at: string;
  }>;
};

export type Database = {
  clinic: {
    Tables: Tables;
    Views: Record<never, never>;
    Functions: {
      free_slots: {
        Args: { service: string; day_from: string; day_to: string };
        Returns: { doctor_id: string; starts_at: string }[];
      };
      book: {
        Args: {
          appointment_id: string;
          service: string;
          doctor: string;
          at: string;
          name: string;
          phone: string;
          note?: string;
          tooth?: number;
        };
        Returns: unknown;
      };
      claim: { Args: { ids: string[] }; Returns: number };
      cancel: { Args: { appointment_id: string }; Returns: undefined };
      move: { Args: { appointment_id: string; doctor: string; at: string }; Returns: undefined };
      set_status: { Args: { appointment_id: string; next_status: string }; Returns: undefined };
      set_hours: { Args: { doctor: string; day_of_week: number; opens_at?: string; closes_at?: string }; Returns: undefined };
      set_day_off: { Args: { doctor: string; off_day: string; is_off: boolean }; Returns: undefined };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
