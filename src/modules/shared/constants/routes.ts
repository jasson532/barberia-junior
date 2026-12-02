export const ROUTES = {
  /** Flujo publico de reserva. */
  HOME: '/',
  BOOKING: '/reservar',
  BOOKING_CONFIRMED: '/reservar/confirmada',
  MY_APPOINTMENTS: '/mis-citas',

  /** Panel de administracion. */
  ADMIN_LOGIN: '/admin/login',
  ADMIN_AGENDA: '/admin/agenda',
  ADMIN_AVAILABILITY: '/admin/disponibilidad',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_BARBERS: '/admin/barberos',

  NOT_FOUND: '*',
} as const;

/** Parametro con el token firmado que enviara el bot de WhatsApp. */
export const WHATSAPP_TOKEN_PARAM = 't';

/** Permite enlazar directo a un barbero: /reservar?barbero=<id> */
export const BARBER_QUERY_PARAM = 'barbero';
