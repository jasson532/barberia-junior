import type { AppointmentStatus } from 'modules/shared/types/database.types';

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  registrada: 'Registrada',
  atendida: 'Atendida',
  cancelada: 'Cancelada',
};

export const STATUS_ORDER: readonly AppointmentStatus[] = ['registrada', 'atendida', 'cancelada'];
