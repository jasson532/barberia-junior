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
  DashboardData,
  EarningsBucket,
  Granularity,
  PeriodTotals,
  StatsQuery,
} from 'modules/dashboard/types/dashboard.types';

interface StatRow {
  starts_at: string;
  status: AppointmentStatus;
  base_price: number;
  extra_amount: number;
  total_amount: number;
}

/** Ventanas moviles: se comparan contra el tramo inmediatamente anterior. */
const WINDOW_DAYS: Record<Granularity, number> = {
  semana: 7,
  mes: 30,
  anio: 365,
};

const PERIOD_LABELS: Record<Granularity, { current: string; previous: string }> = {
  semana: { current: 'Últimos 7 días', previous: '7 días previos' },
  mes: { current: 'Últimos 30 días', previous: '30 días previos' },
  anio: { current: 'Últimos 12 meses', previous: '12 meses previos' },
};

interface Window {
  from: string;
  to: string;
}

const buildWindows = (granularity: Granularity): { current: Window; previous: Window } => {
  const today = businessToday();
  const span = WINDOW_DAYS[granularity];

  return {
    current: { from: addDays(today, -(span - 1)), to: today },
    previous: { from: addDays(today, -(span * 2 - 1)), to: addDays(today, -span) },
  };
};

const fetchRows = async (
  barberId: string | null,
  window: Window,
): Promise<StatRow[]> => {
  let request = supabase
    .from('appointments')
    .select('starts_at, status, base_price, extra_amount, total_amount')
    .gte('starts_at', startOfDayInstant(window.from))
    .lt('starts_at', endOfDayInstant(window.to));

  if (barberId) request = request.eq('barber_id', barberId);

  const { data, error } = await request;
  if (error) throw error;

  return data as StatRow[];
};

const emptyTotals = (): PeriodTotals => ({
  attended: 0,
  cancelled: 0,
  registered: 0,
  earnings: 0,
  extras: 0,
});

/** Solo las citas atendidas cuentan como ingreso. */
const aggregate = (rows: StatRow[]): PeriodTotals =>
  rows.reduce<PeriodTotals>((totals, row) => {
    if (row.status === 'atendida') {
      totals.attended += 1;
      totals.earnings += Number(row.total_amount);
      totals.extras += Number(row.extra_amount);
    } else if (row.status === 'cancelada') {
      totals.cancelled += 1;
    } else {
      totals.registered += 1;
    }

    return totals;
  }, emptyTotals());

const monthFormatter = new Intl.DateTimeFormat('es-CO', { month: 'short', timeZone: 'UTC' });
const dayFormatter = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

/** La vista anual agrupa por mes; las demas, por dia. */
const bucketKeyOf = (isoInstant: string, granularity: Granularity): string => {
  const date = toIsoDate(new Date(isoInstant));
  return granularity === 'anio' ? date.slice(0, 7) : date;
};

const bucketLabelOf = (key: string, granularity: Granularity): string => {
  const raw =
    granularity === 'anio'
      ? monthFormatter.format(new Date(`${key}-01T00:00:00Z`))
      : dayFormatter.format(new Date(`${key}T00:00:00Z`));

  // 'dic.' -> 'Dic'. Se capitaliza aqui para no depender de CSS, que en
  // español pondria mayuscula en cada palabra ('2 Dic').
  const clean = raw.replace(/\./g, '');
  return clean.charAt(0).toUpperCase() + clean.slice(1);
};

/** Claves de todos los puntos del eje, incluso los que no tienen citas. */
const buildBucketKeys = (window: Window, granularity: Granularity): string[] => {
  if (granularity !== 'anio') {
    const keys: string[] = [];
    for (let cursor = window.from; cursor <= window.to; cursor = addDays(cursor, 1)) {
      keys.push(cursor);
    }
    return keys;
  }

  const keys: string[] = [];
  const seen = new Set<string>();
  for (let cursor = window.from; cursor <= window.to; cursor = addDays(cursor, 1)) {
    const month = cursor.slice(0, 7);
    if (!seen.has(month)) {
      seen.add(month);
      keys.push(month);
    }
  }
  return keys;
};

const sumByBucket = (rows: StatRow[], granularity: Granularity): Map<string, StatRow[]> => {
  const buckets = new Map<string, StatRow[]>();

  for (const row of rows) {
    if (row.status !== 'atendida') continue;
    const key = bucketKeyOf(row.starts_at, granularity);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(row);
    else buckets.set(key, [row]);
  }

  return buckets;
};

/**
 * Reune las metricas del periodo elegido y del inmediatamente anterior para
 * poder mostrar la diferencia entre ambos.
 */
export const fetchDashboardData = async (query: StatsQuery): Promise<DashboardData> => {
  const windows = buildWindows(query.granularity);

  const [currentRows, previousRows] = await Promise.all([
    fetchRows(query.barberId, windows.current),
    fetchRows(query.barberId, windows.previous),
  ]);

  const currentBuckets = sumByBucket(currentRows, query.granularity);
  const previousBuckets = sumByBucket(previousRows, query.granularity);

  const currentKeys = buildBucketKeys(windows.current, query.granularity);
  const previousKeys = buildBucketKeys(windows.previous, query.granularity);

  // Las dos series se alinean por posicion, no por fecha: asi el punto n del
  // periodo actual se compara con el punto n del anterior.
  const buckets: EarningsBucket[] = currentKeys.map((key, index) => {
    const currentRowsOfBucket = currentBuckets.get(key) ?? [];
    const previousKey = previousKeys[index];
    const previousRowsOfBucket = previousKey ? (previousBuckets.get(previousKey) ?? []) : [];

    return {
      key,
      label: bucketLabelOf(key, query.granularity),
      current: currentRowsOfBucket.reduce((sum, row) => sum + Number(row.total_amount), 0),
      previous: previousRowsOfBucket.reduce((sum, row) => sum + Number(row.total_amount), 0),
      attended: currentRowsOfBucket.length,
      extras: currentRowsOfBucket.reduce((sum, row) => sum + Number(row.extra_amount), 0),
    };
  });

  return {
    granularity: query.granularity,
    currentLabel: PERIOD_LABELS[query.granularity].current,
    previousLabel: PERIOD_LABELS[query.granularity].previous,
    current: aggregate(currentRows),
    previous: aggregate(previousRows),
    buckets,
  };
};
