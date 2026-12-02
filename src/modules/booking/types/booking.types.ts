import type { AppointmentStatus } from 'modules/shared/types/database.types';
import type { DayPeriod } from 'modules/shared/utils/datetime';

export interface Barber {
  id: string;
  name: string;
  displayName: string;
  avatarUrl: string | null;
  slotMinutes: number;
  basePrice: number;
}

export interface OpenDay {
  /** 'YYYY-MM-DD' en la zona horaria del negocio. */
  date: string;
  isOpen: boolean;
  totalSlots: number;
  freeSlots: number;
}

export interface Slot {
  /** Instante ISO con zona. Es la clave que se envia al reservar. */
  startsAt: string;
  endsAt: string;
  isFree: boolean;
}

export interface SlotGroup {
  period: DayPeriod;
  label: string;
  slots: Slot[];
}

/**
 * Quién reserva. El celular es la clave del cliente en la base de datos
 * (`clients.phone` es único), así que identifica a la persona entre visitas.
 */
export interface ClientIdentity {
  phone: string;
  fullName: string;
}

export interface BookingDraft {
  barberId: string | null;
  date: string | null;
  slotStart: string | null;
}

export interface BookingConfirmation {
  appointmentId: string;
  clientId: string;
  barberName: string;
  startsAt: string;
  endsAt: string;
  totalAmount: number;
}

/**
 * Una cita del historial, tal como la devuelve la consulta por celular. Llega
 * ya ordenada desde la base: registradas primero y, dentro de cada bloque, la
 * fecha de la cita más reciente arriba.
 */
export interface MyAppointment {
  id: string;
  clientName: string;
  barberName: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  basePrice: number;
  extraAmount: number;
  totalAmount: number;
}

export interface BusinessInfo {
  name: string;
  bookingHorizonDays: number;
  basePrice: number;
}

export type BookingStep = 'identity' | 'barber' | 'day' | 'slot' | 'confirm';
