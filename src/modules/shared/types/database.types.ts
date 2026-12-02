/**
 * Tipos de la base de datos, escritos a mano para que coincidan con
 * supabase/migrations. Cuando el proyecto este creado se pueden regenerar con:
 *   npx supabase gen types typescript --project-id <id> > database.types.ts
 *
 * Se declaran como alias de tipo y no como interfaces a proposito: el cliente
 * de Supabase exige que cada `Row` sea asignable a `Record<string, unknown>`, y
 * TypeScript solo infiere el indice implicito en alias de objeto.
 */

export type AppointmentStatus = 'registrada' | 'atendida' | 'cancelada';
export type BarberRole = 'owner' | 'barber';
export type AppointmentSource = 'web' | 'whatsapp' | 'admin';

export type BarberRow = {
  id: string;
  auth_user_id: string | null;
  full_name: string;
  nickname: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: BarberRole;
  slot_minutes: number;
  base_price: number;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
};

/** Columnas de barbers visibles para visitantes anonimos (ver 0003_rls.sql). */
export type PublicBarberRow = Pick<
  BarberRow,
  | 'id'
  | 'full_name'
  | 'nickname'
  | 'avatar_url'
  | 'slot_minutes'
  | 'base_price'
  | 'is_active'
  | 'display_order'
>;

export type WorkingHoursRow = {
  id: string;
  barber_id: string;
  /** 0 = domingo ... 6 = sabado */
  weekday: number;
  is_working: boolean;
  start_time: string;
  end_time: string;
};

export type BreakRow = {
  id: string;
  barber_id: string;
  /** null = aplica a todos los dias */
  weekday: number | null;
  start_time: string;
  end_time: string;
  label: string | null;
};

export type TimeOffRow = {
  id: string;
  barber_id: string;
  off_date: string;
  /** null en ambas horas = dia completo libre */
  start_time: string | null;
  end_time: string | null;
  reason: string | null;
  created_at: string;
};

export type ClientRow = {
  id: string;
  phone: string;
  full_name: string;
  created_at: string;
  updated_at: string;
};

export type AppointmentRow = {
  id: string;
  barber_id: string;
  client_id: string;
  starts_at: string;
  ends_at: string;
  status: AppointmentStatus;
  base_price: number;
  extra_amount: number;
  extra_note: string | null;
  total_amount: number;
  source: AppointmentSource;
  /** Secreto que autoriza al cliente a consultar esta cita sin login. */
  access_token: string;
  created_at: string;
  updated_at: string;
};

export type AppSettingsRow = {
  id: boolean;
  business_name: string;
  timezone: string;
  booking_horizon_days: number;
  default_base_price: number;
  default_slot_minutes: number;
  updated_at: string;
};

/* --- Formas devueltas por las funciones RPC -------------------------------- */

export type OpenDayRow = {
  day: string;
  is_open: boolean;
  total_slots: number;
  free_slots: number;
};

export type DaySlotRow = {
  slot_start: string;
  slot_end: string;
  is_free: boolean;
};

export type CreateBookingRow = {
  appointment_id: string;
  client_id: string;
  /** Se entrega una sola vez, al reservar. Es la prueba para el historial. */
  access_token: string;
  barber_name: string;
  starts_at: string;
  ends_at: string;
  total_amount: number;
};

export type MyAppointmentRow = {
  appointment_id: string;
  client_name: string;
  barber_name: string;
  starts_at: string;
  ends_at: string;
  status: AppointmentStatus;
  base_price: number;
  extra_amount: number;
  total_amount: number;
};
