import appConfig from 'modules/shared/services/config/appConfig';

const { timezone, locale } = appConfig;

/**
 * Las fechas sin hora viajan como 'YYYY-MM-DD' y representan un dia del
 * calendario del negocio. Para formatearlas se interpretan en UTC, de modo que
 * el dia de la semana no cambie segun la zona horaria del dispositivo.
 */
const dateOnlyFormatter = (options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });

/** Las marcas de tiempo completas se muestran siempre en la hora del negocio. */
const instantFormatter = (options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: timezone });

export type IsoDate = string;

/**
 * Mayuscula solo en la primera letra. En español los dias y los meses van en
 * minuscula, asi que `text-transform: capitalize` produciria "2 De Diciembre".
 */
const capitalizeFirst = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** Fecha de hoy en la zona horaria del negocio, como 'YYYY-MM-DD'. */
export const businessToday = (): IsoDate => toIsoDate(new Date());

/** Convierte un instante a la fecha de calendario del negocio. */
export const toIsoDate = (instant: Date): IsoDate => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant);

  // en-CA con 2-digit produce exactamente 'YYYY-MM-DD'.
  return parts;
};

export const addDays = (date: IsoDate, days: number): IsoDate => {
  const base = new Date(`${date}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
};

export const diffInDays = (from: IsoDate, to: IsoDate): number => {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
};

/** 0 = domingo ... 6 = sabado. Coincide con extract(dow) en Postgres. */
export const weekdayOf = (date: IsoDate): number => new Date(`${date}T00:00:00Z`).getUTCDay();

export const buildDateRange = (from: IsoDate, days: number): IsoDate[] =>
  Array.from({ length: days }, (_, index) => addDays(from, index));

/* --- Formato de fechas de calendario -------------------------------------- */

/** 'Mié' */
export const formatWeekdayShort = (date: IsoDate): string =>
  capitalizeFirst(
    dateOnlyFormatter({ weekday: 'short' }).format(new Date(`${date}T00:00:00Z`)).replace('.', ''),
  );

/** 'Miércoles' */
export const formatWeekdayLong = (date: IsoDate): string =>
  capitalizeFirst(dateOnlyFormatter({ weekday: 'long' }).format(new Date(`${date}T00:00:00Z`)));

/** '12' */
export const formatDayNumber = (date: IsoDate): string =>
  dateOnlyFormatter({ day: 'numeric' }).format(new Date(`${date}T00:00:00Z`));

/** 'Mar' */
export const formatMonthShort = (date: IsoDate): string =>
  capitalizeFirst(
    dateOnlyFormatter({ month: 'short' }).format(new Date(`${date}T00:00:00Z`)).replace('.', ''),
  );

/** 'Miércoles, 12 de marzo' */
export const formatDateLong = (date: IsoDate): string =>
  capitalizeFirst(
    dateOnlyFormatter({ weekday: 'long', day: 'numeric', month: 'long' }).format(
      new Date(`${date}T00:00:00Z`),
    ),
  );

/** 'Marzo 2026' */
export const formatMonthYear = (date: IsoDate): string =>
  capitalizeFirst(
    dateOnlyFormatter({ month: 'long', year: 'numeric' }).format(new Date(`${date}T00:00:00Z`)),
  ).replace(' de ', ' ');

/** '12 mar 2026' */
export const formatDateCompact = (date: IsoDate): string =>
  dateOnlyFormatter({ day: '2-digit', month: 'short', year: 'numeric' }).format(
    new Date(`${date}T00:00:00Z`),
  );

/* --- Formato de instantes ------------------------------------------------- */

/** '9:00 a. m.' */
export const formatTime = (isoInstant: string): string =>
  instantFormatter({ hour: 'numeric', minute: '2-digit', hour12: true }).format(
    new Date(isoInstant),
  );

/** '09:00' */
export const formatTime24 = (isoInstant: string): string =>
  instantFormatter({ hour: '2-digit', minute: '2-digit', hour12: false }).format(
    new Date(isoInstant),
  );

/** 'mié 12 mar, 9:00 a. m.' */
export const formatInstantFull = (isoInstant: string): string =>
  instantFormatter({
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(isoInstant));

/** Hora del dia (0-23) de un instante, leida en la zona del negocio. */
export const hourOf = (isoInstant: string): number =>
  Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      hour12: false,
    }).format(new Date(isoInstant)),
  );

export type DayPeriod = 'manana' | 'tarde' | 'noche';

export const PERIOD_LABELS: Record<DayPeriod, string> = {
  manana: 'Mañana',
  tarde: 'Tarde',
  noche: 'Noche',
};

/** Agrupa las franjas en bloques legibles en lugar de una lista plana de horas. */
export const periodOf = (isoInstant: string): DayPeriod => {
  const hour = hourOf(isoInstant);
  if (hour < 12) return 'manana';
  if (hour < 18) return 'tarde';
  return 'noche';
};

/* --- Limites de dia, para filtrar por rango ------------------------------- */

/**
 * Desplazamiento de la zona del negocio en esa fecha, como '-05:00'. Se calcula
 * en vez de fijarlo para que el codigo siga siendo correcto si el negocio opera
 * en una zona con horario de verano.
 */
const offsetAt = (instant: Date): string => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    timeZoneName: 'longOffset',
  }).formatToParts(instant);

  const zoneName = parts.find((part) => part.type === 'timeZoneName')?.value ?? 'GMT-05:00';
  const offset = zoneName.replace('GMT', '');
  return offset === '' ? '+00:00' : offset;
};

/** Instante ISO en que empieza ese dia del calendario del negocio. */
export const startOfDayInstant = (date: IsoDate): string => {
  const probe = new Date(`${date}T12:00:00Z`);
  return new Date(`${date}T00:00:00${offsetAt(probe)}`).toISOString();
};

/** Instante ISO en que empieza el dia siguiente: limite superior exclusivo. */
export const endOfDayInstant = (date: IsoDate): string => startOfDayInstant(addDays(date, 1));

/** 'HH:MM' a partir de un 'HH:MM:SS' de Postgres. */
export const trimSeconds = (time: string): string => time.slice(0, 5);

/** '09:00' -> '9:00 a. m.' sin depender de una fecha concreta. */
export const formatClockTime = (time: string): string => {
  const [rawHour = '0', rawMinute = '00'] = time.split(':');
  const hour = Number(rawHour);
  const suffix = hour < 12 ? 'a. m.' : 'p. m.';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${rawMinute} ${suffix}`;
};
