import supabase from 'modules/shared/services/supabase/supabaseClient';
import { PERIOD_LABELS, periodOf } from 'modules/shared/utils/datetime';
import type { DayPeriod } from 'modules/shared/utils/datetime';
import { normalizePhone } from 'modules/shared/utils/validators';
import type {
  Barber,
  BookingConfirmation,
  BusinessInfo,
  MyAppointment,
  OpenDay,
  Slot,
  SlotGroup,
} from 'modules/booking/types/booking.types';

/**
 * Capa publica de reservas. El visitante anonimo no toca las tablas: la
 * disponibilidad y el alta de citas pasan por funciones RPC, de modo que los
 * datos de otros clientes nunca salen de la base.
 */

export const fetchBusinessInfo = async (): Promise<BusinessInfo> => {
  const { data, error } = await supabase
    .from('app_settings')
    .select('business_name, booking_horizon_days, default_base_price')
    .single();

  if (error) throw error;

  return {
    name: data.business_name,
    bookingHorizonDays: data.booking_horizon_days,
    basePrice: Number(data.default_base_price),
  };
};

export const fetchBarbers = async (): Promise<Barber[]> => {
  const { data, error } = await supabase
    .from('barbers')
    .select('id, full_name, nickname, avatar_url, slot_minutes, base_price')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    name: row.full_name,
    displayName: row.nickname ?? row.full_name,
    avatarUrl: row.avatar_url,
    slotMinutes: row.slot_minutes,
    basePrice: Number(row.base_price),
  }));
};

export const fetchOpenDays = async (
  barberId: string,
  from: string,
  to: string,
): Promise<OpenDay[]> => {
  const { data, error } = await supabase.rpc('get_open_days', {
    p_barber_id: barberId,
    p_from: from,
    p_to: to,
  });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    date: row.day,
    isOpen: row.is_open,
    totalSlots: row.total_slots,
    freeSlots: row.free_slots,
  }));
};

export const fetchDaySlots = async (barberId: string, day: string): Promise<Slot[]> => {
  const { data, error } = await supabase.rpc('get_day_slots', {
    p_barber_id: barberId,
    p_day: day,
  });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    startsAt: row.slot_start,
    endsAt: row.slot_end,
    isFree: row.is_free,
  }));
};

/** Agrupa las franjas en mañana / tarde / noche y descarta los bloques vacios. */
export const groupSlotsByPeriod = (slots: Slot[]): SlotGroup[] => {
  const order: DayPeriod[] = ['manana', 'tarde', 'noche'];
  const buckets = new Map<DayPeriod, Slot[]>(order.map((period) => [period, []]));

  for (const slot of slots) {
    buckets.get(periodOf(slot.startsAt))?.push(slot);
  }

  return order
    .map((period) => ({
      period,
      label: PERIOD_LABELS[period],
      slots: buckets.get(period) ?? [],
    }))
    .filter((group) => group.slots.length > 0);
};

export const createBooking = async (input: {
  barberId: string;
  slotStart: string;
  clientName: string;
  clientPhone: string;
}): Promise<BookingConfirmation> => {
  const { data, error } = await supabase.rpc('create_booking', {
    p_barber_id: input.barberId,
    p_slot_start: input.slotStart,
    p_client_name: input.clientName.trim(),
    p_client_phone: normalizePhone(input.clientPhone),
  });

  if (error) throw error;

  const row = data?.[0];
  if (!row) throw new Error('La reserva no devolvió confirmación.');

  return {
    appointmentId: row.appointment_id,
    clientId: row.client_id,
    barberName: row.barber_name,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    totalAmount: Number(row.total_amount),
  };
};

/**
 * Historial de citas de un celular.
 *
 * La consulta no lleva autenticación: es una decisión de producto del negocio.
 * Escribir un número no prueba que sea propio, así que cualquiera que conozca o
 * adivine uno ve el nombre, los horarios y los pagos de esa persona.
 */
export const fetchAppointmentsByPhone = async (phone: string): Promise<MyAppointment[]> => {
  const { data, error } = await supabase.rpc('get_appointments_by_phone', {
    p_phone: normalizePhone(phone),
  });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.appointment_id,
    clientName: row.client_name,
    barberName: row.barber_name,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    status: row.status,
    basePrice: Number(row.base_price),
    extraAmount: Number(row.extra_amount),
    totalAmount: Number(row.total_amount),
  }));
};
