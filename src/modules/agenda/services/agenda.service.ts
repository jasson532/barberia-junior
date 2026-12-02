import supabase from 'modules/shared/services/supabase/supabaseClient';
import type { AppointmentStatus } from 'modules/shared/types/database.types';
import {
  addDays,
  businessToday,
  endOfDayInstant,
  startOfDayInstant,
  toIsoDate,
} from 'modules/shared/utils/datetime';
import type {
  Appointment,
  AppointmentDayGroup,
  AppointmentsQuery,
  RangePreset,
} from 'modules/agenda/types/agenda.types';

/** Columnas de la cita mas el cliente y el barbero relacionados. */
const APPOINTMENT_SELECT =
  'id, barber_id, starts_at, ends_at, status, base_price, extra_amount, extra_note, total_amount, clients(full_name, phone), barbers(full_name, nickname)';

interface JoinedRow {
  id: string;
  barber_id: string;
  starts_at: string;
  ends_at: string;
  status: AppointmentStatus;
  base_price: number;
  extra_amount: number;
  extra_note: string | null;
  total_amount: number;
  clients: { full_name: string; phone: string } | null;
  barbers: { full_name: string; nickname: string | null } | null;
}

const toAppointment = (row: JoinedRow): Appointment => ({
  id: row.id,
  barberId: row.barber_id,
  barberName: row.barbers?.nickname ?? row.barbers?.full_name ?? 'Sin barbero',
  clientName: row.clients?.full_name ?? 'Cliente',
  clientPhone: row.clients?.phone ?? '',
  startsAt: row.starts_at,
  endsAt: row.ends_at,
  status: row.status,
  basePrice: Number(row.base_price),
  extraAmount: Number(row.extra_amount),
  extraNote: row.extra_note,
  totalAmount: Number(row.total_amount),
});

/** Traduce el rango elegido en la UI a fechas concretas del negocio. */
export const resolveRange = (preset: RangePreset): { from: string; to: string } => {
  const today = businessToday();

  switch (preset) {
    case 'hoy':
      return { from: today, to: today };
    case 'semana':
      return { from: addDays(today, -6), to: today };
    case 'mes':
      return { from: addDays(today, -29), to: today };
    case 'proximas':
      return { from: today, to: addDays(today, 30) };
  }
};

export const fetchAppointments = async (query: AppointmentsQuery): Promise<Appointment[]> => {
  let request = supabase
    .from('appointments')
    .select(APPOINTMENT_SELECT)
    .gte('starts_at', startOfDayInstant(query.from))
    .lt('starts_at', endOfDayInstant(query.to))
    .order('starts_at', { ascending: true });

  // Sin barberId el dueño ve la agenda completa; RLS igual limita el alcance.
  if (query.barberId) request = request.eq('barber_id', query.barberId);
  if (query.status) request = request.eq('status', query.status);

  const { data, error } = await request;
  if (error) throw error;

  return (data as unknown as JoinedRow[]).map(toAppointment);
};

export const updateStatus = async (
  appointmentId: string,
  status: AppointmentStatus,
): Promise<void> => {
  const { error } = await supabase.from('appointments').update({ status }).eq('id', appointmentId);
  if (error) throw error;
};

export const updateExtra = async (
  appointmentId: string,
  extraAmount: number,
  extraNote: string | null,
): Promise<void> => {
  const { error } = await supabase
    .from('appointments')
    .update({ extra_amount: extraAmount, extra_note: extraNote })
    .eq('id', appointmentId);

  if (error) throw error;
};

/**
 * Cierra las citas vencidas al abrir el panel. El job de pg_cron hace lo mismo
 * cada 5 minutos; esto evita que el admin vea un estado desactualizado en los
 * minutos intermedios.
 */
export const syncPastAppointments = async (): Promise<number> => {
  const { data, error } = await supabase.rpc('mark_past_appointments_attended');
  if (error) throw error;
  return data ?? 0;
};

/** Agrupa por dia del negocio y suma el total facturado de cada grupo. */
export const groupByDay = (appointments: Appointment[]): AppointmentDayGroup[] => {
  const groups = new Map<string, Appointment[]>();

  for (const appointment of appointments) {
    const date = toIsoDate(new Date(appointment.startsAt));
    const bucket = groups.get(date);
    if (bucket) bucket.push(appointment);
    else groups.set(date, [appointment]);
  }

  return [...groups.entries()]
    .map(([date, items]) => ({
      date,
      appointments: items,
      total: items
        .filter((item) => item.status === 'atendida')
        .reduce((sum, item) => sum + item.totalAmount, 0),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
};
