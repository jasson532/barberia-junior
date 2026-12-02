import appConfig from 'modules/shared/services/config/appConfig';

const currencyFormatter = new Intl.NumberFormat(appConfig.locale, {
  style: 'currency',
  currency: appConfig.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat(appConfig.locale, {
  maximumFractionDigits: 0,
});

/** 40000 -> '$ 40.000' */
export const formatCurrency = (value: number): string => currencyFormatter.format(value);

/** 1250000 -> '$1,2 M'. Para ejes de graficas, donde el espacio es minimo. */
export const formatCurrencyCompact = (value: number): string => {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `$${(value / 1_000_000).toFixed(1).replace('.', ',')} M`;
  if (abs >= 1_000) return `$${Math.round(value / 1_000)} k`;
  return `$${value}`;
};

export const formatNumber = (value: number): string => numberFormatter.format(value);

/** 3001234567 -> '300 123 4567' */
export const formatPhone = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  if (digits.length !== 10) return phone;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
};

/** Diferencia porcentual de `current` respecto a `previous`. */
export const percentDelta = (current: number, previous: number): number | null => {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
};

/** 12.4 -> '+12,4 %' */
export const formatPercentDelta = (delta: number | null): string => {
  if (delta === null) return '—';
  const sign = delta > 0 ? '+' : '';
  return `${sign}${delta.toFixed(1).replace('.', ',')} %`;
};

export const initialsOf = (fullName: string): string =>
  fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
