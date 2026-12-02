/** Deja solo digitos. Es la forma en que el telefono se guarda en la base. */
export const normalizePhone = (value: string): string => value.replace(/\D/g, '');

/**
 * Celular colombiano: 10 digitos que empiezan por 3. Se exige movil porque la
 * confirmacion se envia por WhatsApp.
 */
export const isValidMobile = (value: string): boolean => /^3\d{9}$/.test(normalizePhone(value));

export const isValidName = (value: string): boolean => value.trim().length >= 2;

/** 'HH:MM' o 'HH:MM:SS' en rango valido. */
export const isValidTime = (value: string): boolean =>
  /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value);

export const isValidAmount = (value: string): boolean => {
  if (value.trim() === '') return true;
  const parsed = Number(value.replace(/[^\d]/g, ''));
  return Number.isFinite(parsed) && parsed >= 0;
};
