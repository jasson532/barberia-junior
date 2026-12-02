import { useNavigate } from 'react-router-dom';

import { Button } from 'modules/shared/components/atoms';
import LogoLink from 'modules/shared/components/molecules/LogoLink/LogoLink';
import MobileShell from 'modules/shared/components/templates/MobileShell/MobileShell';
import { ROUTES } from 'modules/shared/constants/routes';
import { useAppDispatch, useAppSelector } from 'modules/shared/store/hooks';
import { formatDateLong, formatTime, toIsoDate } from 'modules/shared/utils/datetime';
import { formatCurrency } from 'modules/shared/utils/formatters';
import { resetBooking, selectConfirmation } from 'modules/booking/store/bookingSlice';

import './BookingConfirmedPage.scss';

const BookingConfirmedPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const confirmation = useAppSelector(selectConfirmation);

  const goToBooking = () => {
    dispatch(resetBooking());
    navigate(ROUTES.BOOKING);
  };

  // Al recargar la pagina el estado se pierde: la cita existe, el detalle no.
  if (!confirmation) {
    return (
      <MobileShell header={<div className="bj-confirmed__topbar"><LogoLink /></div>}>
        <div className="bj-confirmed bj-confirmed--empty">
          <h1 className="bj-confirmed__title">Tu cita quedó registrada</h1>
          <p className="bj-confirmed__text">
            No podemos mostrar el detalle porque se recargó la página, pero la reserva está hecha.
            Te confirmamos por WhatsApp.
          </p>
          <Button size="lg" isBlock onClick={goToBooking}>
            Reservar otra cita
          </Button>
        </div>
      </MobileShell>
    );
  }

  const appointmentDate = toIsoDate(new Date(confirmation.startsAt));

  return (
    <MobileShell header={<div className="bj-confirmed__topbar"><LogoLink /></div>}>
      <div className="bj-confirmed">
        <div className="bj-confirmed__badge" aria-hidden="true">
          <svg viewBox="0 0 48 48" className="bj-confirmed__check">
            <circle cx="24" cy="24" r="22" className="bj-confirmed__check-ring" />
            <path d="M15 24.5 L21.5 31 L33 19" className="bj-confirmed__check-mark" />
          </svg>
        </div>

        <h1 className="bj-confirmed__title">¡Listo, nos vemos!</h1>
        <p className="bj-confirmed__text">
          Tu cita quedó registrada. Te la confirmamos por WhatsApp.
        </p>

        <dl className="bj-confirmed__card">
          <div className="bj-confirmed__row">
            <dt>Barbero</dt>
            <dd>{confirmation.barberName}</dd>
          </div>
          <div className="bj-confirmed__row">
            <dt>Día</dt>
            <dd>{formatDateLong(appointmentDate)}</dd>
          </div>
          <div className="bj-confirmed__row">
            <dt>Hora</dt>
            <dd>
              {formatTime(confirmation.startsAt)} — {formatTime(confirmation.endsAt)}
            </dd>
          </div>
          <div className="bj-confirmed__row bj-confirmed__row--total">
            <dt>Valor</dt>
            <dd>{formatCurrency(confirmation.totalAmount)}</dd>
          </div>
        </dl>

        <p className="bj-confirmed__note">
          Llega 5 minutos antes. Si no puedes venir, avísanos por WhatsApp.
        </p>

        <div className="bj-confirmed__actions">
          <Button size="lg" isBlock onClick={() => navigate(ROUTES.MY_APPOINTMENTS)}>
            Ver mis citas
          </Button>
          <Button variant="secondary" size="lg" isBlock onClick={goToBooking}>
            Reservar otra cita
          </Button>
        </div>
      </div>
    </MobileShell>
  );
};

export default BookingConfirmedPage;
