import logger from 'modules/shared/services/logger/logger';
import { isValidMobile, isValidName, normalizePhone } from 'modules/shared/utils/validators';
import type { ClientIdentity } from 'modules/booking/types/booking.types';

/**
 * Identidad del cliente guardada en el dispositivo, para que quien ya reservó
 * una vez no vuelva a escribir sus datos.
 *
 * NO es una credencial: cualquiera puede editarla desde el navegador. La fuente
 * de verdad es `create_booking`, que revalida nombre y celular en el servidor y
 * hace el upsert sobre `clients`. Aquí solo se evita volver a teclear.
 */
const STORAGE_KEY = 'bj-client-v1';

/** Caduca al año: un teléfono cambia de manos y los datos no deben quedarse. */
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

interface StoredIdentity {
  phone: string;
  fullName: string;
  savedAt: number;
}

const isStoredIdentity = (value: unknown): value is StoredIdentity => {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<StoredIdentity>;
  return (
    typeof candidate.phone === 'string' &&
    typeof candidate.fullName === 'string' &&
    typeof candidate.savedAt === 'number'
  );
};

/**
 * Lee la identidad guardada. Devuelve null si no hay, si está corrupta, si
 * caducó o si el navegador no da acceso al almacenamiento (modo privado de
 * Safari lanza excepción al escribir).
 */
export const loadClientIdentity = (): ClientIdentity | null => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isStoredIdentity(parsed)) return null;

    if (Date.now() - parsed.savedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    // Revalida: el contenido pudo editarse a mano.
    if (!isValidMobile(parsed.phone) || !isValidName(parsed.fullName)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return { phone: parsed.phone, fullName: parsed.fullName };
  } catch (error) {
    logger.info('No se pudo leer la identidad guardada', { error: String(error) });
    return null;
  }
};

export const saveClientIdentity = (identity: ClientIdentity): void => {
  try {
    const payload: StoredIdentity = {
      phone: normalizePhone(identity.phone),
      fullName: identity.fullName.trim(),
      savedAt: Date.now(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    // Sin almacenamiento la app sigue funcionando: solo pedirá los datos otra vez.
    logger.info('No se pudo guardar la identidad', { error: String(error) });
  }
};

export const clearClientIdentity = (): void => {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    logger.info('No se pudo borrar la identidad', { error: String(error) });
  }
};
