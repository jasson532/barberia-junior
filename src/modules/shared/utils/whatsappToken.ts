import logger from 'modules/shared/services/logger/logger';
import { normalizePhone } from 'modules/shared/utils/validators';

/**
 * Identidad que el bot de WhatsApp adjunta al enlace de reserva.
 *
 * Contexto: un enlace plano de WhatsApp (wa.me, perfil, estado) NO transmite el
 * telefono del remitente al navegador. Con la Cloud API de WhatsApp Business si
 * se conoce: el webhook de Meta entrega el numero en `messages[].from`. Con eso
 * el bot arma un enlace por persona:
 *
 *   https://<app>/reservar?t=<payload-base64url>.<firma>
 *
 * Aqui solo se decodifica el payload para rellenar el formulario. La firma se
 * valida en el servidor cuando se conecte WhatsApp; mientras tanto el prellenado
 * es una comodidad, no una credencial, asi que el usuario puede corregirlo.
 */
export interface WhatsAppIdentity {
  phone: string;
  name?: string;
}

interface TokenPayload {
  phone?: string;
  name?: string;
  /** Vencimiento en segundos epoch. */
  exp?: number;
}

const decodeBase64Url = (value: string): string => {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const withPadding = padded.padEnd(padded.length + ((4 - (padded.length % 4)) % 4), '=');
  const binary = atob(withPadding);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

/**
 * Devuelve la identidad contenida en el token, o null si viene vacio, mal
 * formado o vencido.
 */
export const parseWhatsAppToken = (token: string | null): WhatsAppIdentity | null => {
  if (!token) return null;

  try {
    const [payloadSegment] = token.split('.');
    if (!payloadSegment) return null;

    const payload = JSON.parse(decodeBase64Url(payloadSegment)) as TokenPayload;

    if (payload.exp !== undefined && payload.exp * 1000 < Date.now()) {
      logger.info('Token de WhatsApp vencido; el cliente escribira sus datos a mano.');
      return null;
    }

    const phone = normalizePhone(payload.phone ?? '');
    if (phone.length < 10) return null;

    // La Cloud API entrega el numero con indicativo (57 para Colombia).
    const localPhone = phone.length > 10 ? phone.slice(-10) : phone;

    return {
      phone: localPhone,
      ...(payload.name ? { name: payload.name } : {}),
    };
  } catch (error) {
    logger.warn('Token de WhatsApp ilegible', { error: String(error) });
    return null;
  }
};
