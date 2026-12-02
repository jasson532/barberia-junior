import supabase from 'modules/shared/services/supabase/supabaseClient';
import { normalizePhone } from 'modules/shared/utils/validators';
import type { BarberFormValues, ManagedBarber } from 'modules/barbers/types/barbers.types';

/** Código de Postgres para violación de llave foránea. */
const FOREIGN_KEY_VIOLATION = '23503';

/** Incluye los inactivos: el dueño necesita poder reactivarlos. */
export const fetchAllBarbers = async (): Promise<ManagedBarber[]> => {
  const { data, error } = await supabase
    .from('barbers')
    .select(
      'id, full_name, nickname, phone, role, slot_minutes, base_price, is_active, display_order, auth_user_id',
    )
    .order('display_order', { ascending: true });

  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    fullName: row.full_name,
    nickname: row.nickname,
    phone: row.phone,
    role: row.role,
    slotMinutes: row.slot_minutes,
    basePrice: Number(row.base_price),
    isActive: row.is_active,
    displayOrder: row.display_order,
    hasPanelAccess: row.auth_user_id !== null,
  }));
};

/** Normaliza lo que escribe el admin antes de enviarlo a la base. */
const toRowFields = (values: BarberFormValues) => ({
  full_name: values.fullName.trim(),
  nickname: values.nickname.trim() === '' ? null : values.nickname.trim(),
  phone: values.phone.trim() === '' ? null : normalizePhone(values.phone),
  slot_minutes: values.slotMinutes,
  base_price: values.basePrice,
});

/**
 * Crea el barbero y le deja una agenda usable desde el primer momento: lunes a
 * sabado de 9 a 19 y el almuerzo bloqueado. Sin esto su calendario saldria
 * vacio y ningun cliente podria reservar con el.
 */
export const createBarber = async (values: BarberFormValues): Promise<string> => {
  const { count } = await supabase.from('barbers').select('id', { count: 'exact', head: true });

  const { data, error } = await supabase
    .from('barbers')
    .insert({ ...toRowFields(values), role: 'barber', display_order: count ?? 0 })
    .select('id')
    .single();

  if (error) throw error;

  const barberId = data.id;

  const { error: hoursError } = await supabase.from('barber_working_hours').insert(
    Array.from({ length: 7 }, (_, weekday) => ({
      barber_id: barberId,
      weekday,
      is_working: weekday !== 0,
      start_time: '09:00',
      end_time: '19:00',
    })),
  );

  if (hoursError) throw hoursError;

  const { error: breakError } = await supabase.from('barber_breaks').insert({
    barber_id: barberId,
    weekday: null,
    start_time: '12:00',
    end_time: '13:00',
    label: 'Almuerzo',
  });

  if (breakError) throw breakError;

  return barberId;
};

/**
 * Cambiar la duración solo afecta las franjas futuras que aún no están
 * reservadas: las citas existentes conservan su hora de inicio y fin.
 */
export const updateBarber = async (
  barberId: string,
  values: BarberFormValues,
): Promise<void> => {
  const { error } = await supabase.from('barbers').update(toRowFields(values)).eq('id', barberId);
  if (error) throw error;
};

export const setBarberActive = async (barberId: string, isActive: boolean): Promise<void> => {
  const { error } = await supabase
    .from('barbers')
    .update({ is_active: isActive })
    .eq('id', barberId);

  if (error) throw error;
};

/** Cuántas citas tiene el barbero. Decide si se puede borrar. */
export const countAppointments = async (barberId: string): Promise<number> => {
  const { count, error } = await supabase
    .from('appointments')
    .select('id', { count: 'exact', head: true })
    .eq('barber_id', barberId);

  if (error) throw error;
  return count ?? 0;
};

/**
 * Elimina el barbero. Su horario, bloqueos y excepciones se van con él por
 * `on delete cascade`; las citas no, porque la llave foránea es `restrict`.
 * Eso es deliberado: borrar un barbero con historial falsearía las métricas.
 */
export const deleteBarber = async (barberId: string): Promise<void> => {
  const { error } = await supabase.from('barbers').delete().eq('id', barberId);

  if (!error) return;

  if (error.code === FOREIGN_KEY_VIOLATION) {
    throw new Error(
      'Ese barbero tiene citas registradas y borrarlo rompería el historial. Desactívalo: deja de aparecer en la reserva y sus números se conservan.',
    );
  }

  throw error;
};
