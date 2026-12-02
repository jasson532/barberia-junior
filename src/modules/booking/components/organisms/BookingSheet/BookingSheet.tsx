import { Button } from 'modules/shared/components/atoms';
import BottomSheet from 'modules/shared/components/organisms/BottomSheet/BottomSheet';
import { formatDateLong, formatTime } from 'modules/shared/utils/datetime';
import { formatCurrency, formatPhone } from 'modules/shared/utils/formatters';
import type { Barber, ClientIdentity, Slot } from 'modules/booking/types/booking.types';

import './BookingSheet.scss';

export interface BookingSheetProps {
  isOpen: boolean;
  onClose: () => void;
  client: ClientIdentity;
  barber: Barber;
  slot: Slot;
  date: string;
  onConfirm: () => void;
  isSubmitting: boolean;
  errorMessage: string | null;
}

/**
 * Último paso: repasar y confirmar. Ya no pide nombre ni celular porque el
 * cliente se registró al entrar; aquí solo se muestran para que los revise.
 */
const BookingSheet = ({
  isOpen,
  onClose,
  client,
  barber,
  slot,
  date,
  onConfirm,
  isSubmitting,
  errorMessage,
}: BookingSheetProps) => (
  <BottomSheet isOpen={isOpen} onClose={onClose} title="Confirma tu cita">
    <div className="bj-booking-form">
      <dl className="bj-booking-form__summary">
        <div className="bj-booking-form__row">
          <dt>Quién</dt>
          <dd>
            {client.fullName}
            <small>{formatPhone(client.phone)}</small>
          </dd>
        </div>
        <div className="bj-booking-form__row">
          <dt>Barbero</dt>
          <dd>{barber.displayName}</dd>
        </div>
        <div className="bj-booking-form__row">
          <dt>Día</dt>
          <dd>{formatDateLong(date)}</dd>
        </div>
        <div className="bj-booking-form__row">
          <dt>Hora</dt>
          <dd>
            {formatTime(slot.startsAt)} — {formatTime(slot.endsAt)}
          </dd>
        </div>
        <div className="bj-booking-form__row bj-booking-form__row--total">
          <dt>Valor</dt>
          <dd>{formatCurrency(barber.basePrice)}</dd>
        </div>
      </dl>

      {errorMessage && (
        <p className="bj-booking-form__error" role="alert">
          {errorMessage}
        </p>
      )}

      <Button size="lg" isBlock isLoading={isSubmitting} onClick={onConfirm}>
        {isSubmitting ? 'Reservando…' : 'Reservar mi cita'}
      </Button>

      <p className="bj-booking-form__note">
        El pago se hace en la barbería. Si no puedes venir, escríbenos por WhatsApp.
      </p>
    </div>
  </BottomSheet>
);

export default BookingSheet;
