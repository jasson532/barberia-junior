/**
 * Las funciones RPC de Postgres lanzan codigos en mayusculas (ver
 * 0002_functions.sql). Aqui se traducen a algo que el cliente entienda.
 */
export const RPC_ERROR_MESSAGES: Record<string, string> = {
  TELEFONO_INVALIDO: 'Revisa el número de celular. Debe tener 10 dígitos y empezar por 3.',
  NOMBRE_INVALIDO: 'Escribe tu nombre completo.',
  BARBERO_NO_DISPONIBLE: 'Ese barbero ya no está disponible. Elige otro.',
  FRANJA_NO_DISPONIBLE: 'Alguien acaba de tomar esa hora. Elige otra franja disponible.',
  RANGO_INVALIDO: 'El rango de fechas solicitado no es válido.',
};

export const ERROR_MESSAGES = {
  NETWORK: 'No pudimos conectarnos. Revisa tu internet e intenta de nuevo.',
  GENERIC: 'Algo salió mal. Intenta de nuevo en un momento.',
  UNAUTHORIZED: 'Tu sesión expiró. Inicia sesión de nuevo.',
  INVALID_CREDENTIALS: 'Correo o contraseña incorrectos.',
  NOT_A_BARBER: 'Esta cuenta no está vinculada a ningún barbero. Contacta al administrador.',
  OVERLAP: 'Esa franja choca con otra cita ya registrada.',
  SUPABASE_UNCONFIGURED: 'Falta configurar la conexión con Supabase.',
} as const;

interface SupabaseLikeError {
  message?: string;
  code?: string;
}

/** Extrae un mensaje presentable de cualquier error que devuelva Supabase. */
export const resolveErrorMessage = (error: unknown): string => {
  if (!error) return ERROR_MESSAGES.GENERIC;

  const candidate = error as SupabaseLikeError;
  const raw = candidate.message ?? '';

  for (const [code, message] of Object.entries(RPC_ERROR_MESSAGES)) {
    if (raw.includes(code)) return message;
  }

  // Violacion de la restriccion de exclusion: dos citas solapadas.
  if (candidate.code === '23P01' || raw.includes('appointments_no_overlap')) {
    return ERROR_MESSAGES.OVERLAP;
  }

  if (raw.includes('Invalid login credentials')) return ERROR_MESSAGES.INVALID_CREDENTIALS;
  if (raw.includes('Failed to fetch') || raw.includes('NetworkError')) return ERROR_MESSAGES.NETWORK;

  return raw.length > 0 ? raw : ERROR_MESSAGES.GENERIC;
};
