import type {
  AppSettingsRow,
  AppointmentRow,
  AppointmentSource,
  AppointmentStatus,
  BarberRole,
  BarberRow,
  BreakRow,
  ClientRow,
  CreateBookingRow,
  DaySlotRow,
  MyAppointmentRow,
  OpenDayRow,
  TimeOffRow,
  WorkingHoursRow,
} from './database.types';

/** Campos que la base de datos genera sola y nunca se envian en un insert. */
type Generated = 'id' | 'created_at' | 'updated_at';

type InsertOf<TRow, TRequired extends keyof TRow> = Partial<Omit<TRow, Generated>> &
  Pick<TRow, TRequired>;

type UpdateOf<TRow> = Partial<Omit<TRow, Generated>>;

/** Funciones sin argumentos. */
type NoArgs = Record<PropertyKey, never>;

/**
 * Relacion hacia `barbers`, declarada para que PostgREST permita selects
 * anidados del tipo `select('*, barbers(full_name)')`.
 */
type BarberRelationship<TTable extends string> = {
  foreignKeyName: `${TTable}_barber_id_fkey`;
  columns: ['barber_id'];
  isOneToOne: false;
  referencedRelation: 'barbers';
  referencedColumns: ['id'];
};

/**
 * Esquema que consume el cliente de Supabase para tipar `.from()` y `.rpc()`.
 * Debe mantenerse alineado con supabase/migrations.
 */
export interface Database {
  public: {
    Tables: {
      barbers: {
        Row: BarberRow;
        Insert: InsertOf<BarberRow, 'full_name'>;
        Update: UpdateOf<BarberRow>;
        Relationships: [];
      };
      barber_working_hours: {
        Row: WorkingHoursRow;
        Insert: InsertOf<WorkingHoursRow, 'barber_id' | 'weekday'>;
        Update: UpdateOf<WorkingHoursRow>;
        Relationships: [BarberRelationship<'barber_working_hours'>];
      };
      barber_breaks: {
        Row: BreakRow;
        Insert: InsertOf<BreakRow, 'barber_id' | 'start_time' | 'end_time'>;
        Update: UpdateOf<BreakRow>;
        Relationships: [BarberRelationship<'barber_breaks'>];
      };
      barber_time_off: {
        Row: TimeOffRow;
        Insert: InsertOf<TimeOffRow, 'barber_id' | 'off_date'>;
        Update: UpdateOf<TimeOffRow>;
        Relationships: [BarberRelationship<'barber_time_off'>];
      };
      clients: {
        Row: ClientRow;
        Insert: InsertOf<ClientRow, 'phone' | 'full_name'>;
        Update: UpdateOf<ClientRow>;
        Relationships: [];
      };
      appointments: {
        Row: AppointmentRow;
        Insert: InsertOf<AppointmentRow, 'barber_id' | 'client_id' | 'starts_at' | 'ends_at'>;
        Update: UpdateOf<AppointmentRow>;
        Relationships: [
          BarberRelationship<'appointments'>,
          {
            foreignKeyName: 'appointments_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      app_settings: {
        Row: AppSettingsRow;
        Insert: Partial<AppSettingsRow>;
        Update: Partial<Omit<AppSettingsRow, 'id' | 'updated_at'>>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_open_days: {
        Args: { p_barber_id: string; p_from: string; p_to: string };
        Returns: OpenDayRow[];
      };
      get_day_slots: {
        Args: { p_barber_id: string; p_day: string };
        Returns: DaySlotRow[];
      };
      create_booking: {
        Args: {
          p_barber_id: string;
          p_slot_start: string;
          p_client_name: string;
          p_client_phone: string;
        };
        Returns: CreateBookingRow[];
      };
      get_appointments_by_phone: {
        Args: { p_phone: string };
        Returns: MyAppointmentRow[];
      };
      mark_past_appointments_attended: {
        Args: NoArgs;
        Returns: number;
      };
      current_barber_id: {
        Args: NoArgs;
        Returns: string | null;
      };
      is_owner: {
        Args: NoArgs;
        Returns: boolean;
      };
    };
    Enums: {
      appointment_status: AppointmentStatus;
      barber_role: BarberRole;
      appointment_source: AppointmentSource;
    };
    CompositeTypes: Record<string, never>;
  };
}
