export interface WorkingDay {
  id: string | null;
  /** 0 = domingo ... 6 = sabado */
  weekday: number;
  isWorking: boolean;
  /** 'HH:MM' */
  startTime: string;
  endTime: string;
}

/** Bloqueo que se repite cada semana, como el almuerzo. */
export interface RecurringBreak {
  id: string;
  /** null = todos los dias */
  weekday: number | null;
  startTime: string;
  endTime: string;
  label: string | null;
}

/** Excepcion para una fecha concreta: dia libre o franja bloqueada. */
export interface TimeOff {
  id: string;
  date: string;
  /** null en ambas horas = el dia completo queda inhabilitado. */
  startTime: string | null;
  endTime: string | null;
  reason: string | null;
}

/** Ajustes del barbero que afectan la grilla de horarios. */
export interface BarberSettings {
  slotMinutes: number;
  basePrice: number;
}

export interface NewBreakInput {
  weekday: number | null;
  startTime: string;
  endTime: string;
  label: string;
}

export interface NewTimeOffInput {
  date: string;
  isFullDay: boolean;
  startTime: string;
  endTime: string;
  reason: string;
}

export const WEEKDAY_NAMES: readonly string[] = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];
