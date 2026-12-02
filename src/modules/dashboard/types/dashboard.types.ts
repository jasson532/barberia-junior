/** Granularidad de la comparacion que elige el admin. */
export type Granularity = 'semana' | 'mes' | 'anio';

/** Un punto del eje X: un dia o un mes, segun la granularidad. */
export interface EarningsBucket {
  /** Clave estable: 'YYYY-MM-DD' para dias, 'YYYY-MM' para meses. */
  key: string;
  label: string;
  /** Ingresos del periodo actual en ese punto. */
  current: number;
  /** Ingresos del periodo anterior en el punto equivalente. */
  previous: number;
  attended: number;
  extras: number;
}

export interface PeriodTotals {
  attended: number;
  cancelled: number;
  registered: number;
  earnings: number;
  extras: number;
}

export interface DashboardData {
  granularity: Granularity;
  /** Etiquetas legibles de los dos periodos comparados. */
  currentLabel: string;
  previousLabel: string;
  current: PeriodTotals;
  previous: PeriodTotals;
  buckets: EarningsBucket[];
}

export interface StatsQuery {
  barberId: string | null;
  granularity: Granularity;
}
