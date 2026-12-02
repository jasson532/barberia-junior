import type { AppointmentStatus } from 'modules/shared/types/database.types';

export interface Appointment {
  id: string;
  barberId: string;
  barberName: string;
  clientName: string;
  clientPhone: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  basePrice: number;
  extraAmount: number;
  extraNote: string | null;
  totalAmount: number;
}

/** Rangos que el admin usa a diario. */
export type RangePreset = 'hoy' | 'semana' | 'mes' | 'proximas';

export interface AgendaFilters {
  preset: RangePreset;
  /** `null` = todos los estados. */
  status: AppointmentStatus | null;
}

export interface AppointmentsQuery {
  /** `null` solo lo usa el dueño para ver la agenda de todos. */
  barberId: string | null;
  from: string;
  to: string;
  status: AppointmentStatus | null;
}

/** Citas de un mismo dia, para pintarlas agrupadas. */
export interface AppointmentDayGroup {
  date: string;
  appointments: Appointment[];
  total: number;
}
