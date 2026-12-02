import supabase from 'modules/shared/services/supabase/supabaseClient';
import { businessToday, trimSeconds } from 'modules/shared/utils/datetime';
import type {
  BarberSettings,
  NewBreakInput,
  NewTimeOffInput,
  RecurringBreak,
  TimeOff,
  WorkingDay,
} from 'modules/availability/types/availability.types';

/* --- Horario semanal recurrente ------------------------------------------- */

/**
 * Devuelve siempre las siete filas. Si la base no tiene una, se rellena como
 * dia no laboral para que el formulario no tenga huecos.
 */
export const fetchWorkingHours = async (barberId: string): Promise<WorkingDay[]> => {
  const { data, error } = await supabase
    .from('barber_working_hours')
    .select('id, weekday, is_working, start_time, end_time')
    .eq('barber_id', barberId);

  if (error) throw error;

  return Array.from({ length: 7 }, (_, weekday) => {
    const row = data.find((item) => item.weekday === weekday);

    return {
      id: row?.id ?? null,
      weekday,
      isWorking: row?.is_working ?? false,
      startTime: trimSeconds(row?.start_time ?? '09:00'),
      endTime: trimSeconds(row?.end_time ?? '19:00'),
    };
  });
};

export const saveWorkingDay = async (barberId: string, day: WorkingDay): Promise<void> => {
  const { error } = await supabase.from('barber_working_hours').upsert(
    {
      barber_id: barberId,
      weekday: day.weekday,
      is_working: day.isWorking,
      start_time: day.startTime,
      end_time: day.endTime,
    },
    { onConflict: 'barber_id,weekday' },
  );

  if (error) throw error;
};

/* --- Bloqueos recurrentes -------------------------------------------------- */

export const fetchBreaks = async (barberId: string): Promise<RecurringBreak[]> => {
  const { data, error } = await supabase
    .from('barber_breaks')
    .select('id, weekday, start_time, end_time, label')
    .eq('barber_id', barberId)
    .order('start_time', { ascending: true });

  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    weekday: row.weekday,
    startTime: trimSeconds(row.start_time),
    endTime: trimSeconds(row.end_time),
    label: row.label,
  }));
};

export const addBreak = async (barberId: string, input: NewBreakInput): Promise<void> => {
  const { error } = await supabase.from('barber_breaks').insert({
    barber_id: barberId,
    weekday: input.weekday,
    start_time: input.startTime,
    end_time: input.endTime,
    label: input.label.trim() === '' ? null : input.label.trim(),
  });

  if (error) throw error;
};

export const removeBreak = async (breakId: string): Promise<void> => {
  const { error } = await supabase.from('barber_breaks').delete().eq('id', breakId);
  if (error) throw error;
};

/* --- Excepciones por fecha ------------------------------------------------- */

/** Solo las de hoy en adelante: el pasado no se puede cambiar. */
export const fetchTimeOff = async (barberId: string): Promise<TimeOff[]> => {
  const { data, error } = await supabase
    .from('barber_time_off')
    .select('id, off_date, start_time, end_time, reason')
    .eq('barber_id', barberId)
    .gte('off_date', businessToday())
    .order('off_date', { ascending: true });

  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    date: row.off_date,
    startTime: row.start_time ? trimSeconds(row.start_time) : null,
    endTime: row.end_time ? trimSeconds(row.end_time) : null,
    reason: row.reason,
  }));
};

export const addTimeOff = async (barberId: string, input: NewTimeOffInput): Promise<void> => {
  const { error } = await supabase.from('barber_time_off').insert({
    barber_id: barberId,
    off_date: input.date,
    start_time: input.isFullDay ? null : input.startTime,
    end_time: input.isFullDay ? null : input.endTime,
    reason: input.reason.trim() === '' ? null : input.reason.trim(),
  });

  if (error) throw error;
};

export const removeTimeOff = async (timeOffId: string): Promise<void> => {
  const { error } = await supabase.from('barber_time_off').delete().eq('id', timeOffId);
  if (error) throw error;
};

/* --- Ajustes del barbero --------------------------------------------------- */

export const fetchBarberSettings = async (barberId: string): Promise<BarberSettings> => {
  const { data, error } = await supabase
    .from('barbers')
    .select('slot_minutes, base_price')
    .eq('id', barberId)
    .single();

  if (error) throw error;

  return {
    slotMinutes: data.slot_minutes,
    basePrice: Number(data.base_price),
  };
};

export const saveBarberSettings = async (
  barberId: string,
  settings: BarberSettings,
): Promise<void> => {
  const { error } = await supabase
    .from('barbers')
    .update({ slot_minutes: settings.slotMinutes, base_price: settings.basePrice })
    .eq('id', barberId);

  if (error) throw error;
};
