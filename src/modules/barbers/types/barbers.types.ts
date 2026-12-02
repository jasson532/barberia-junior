export interface ManagedBarber {
  id: string;
  fullName: string;
  nickname: string | null;
  phone: string | null;
  role: 'owner' | 'barber';
  slotMinutes: number;
  basePrice: number;
  isActive: boolean;
  displayOrder: number;
  /** false cuando todavia no tiene cuenta para entrar al panel. */
  hasPanelAccess: boolean;
}

/** Campos editables. Los mismos al crear y al modificar. */
export interface BarberFormValues {
  fullName: string;
  nickname: string;
  phone: string;
  slotMinutes: number;
  basePrice: number;
}

export const emptyBarberForm: BarberFormValues = {
  fullName: '',
  nickname: '',
  phone: '',
  slotMinutes: 60,
  basePrice: 40000,
};

export const toFormValues = (barber: ManagedBarber): BarberFormValues => ({
  fullName: barber.fullName,
  nickname: barber.nickname ?? '',
  phone: barber.phone ?? '',
  slotMinutes: barber.slotMinutes,
  basePrice: barber.basePrice,
});

/** Motivo por el que un barbero no se puede eliminar. */
export type DeleteBlockReason = 'has-appointments' | 'is-self' | 'last-owner';
