import { StatusPill } from 'modules/shared/components/atoms';
import { formatDateLong, formatTime, toIsoDate } from 'modules/shared/utils/datetime';
import { formatCurrency } from 'modules/shared/utils/formatters';
import type { MyAppointment } from 'modules/booking/types/booking.types';

import './MyAppointmentCard.scss';

export interface MyAppointmentCardProps {
  appointment: MyAppointment;
}

const MyAppointmentCard = ({ appointment }: MyAppointmentCardProps) => {
  const date = toIsoDate(new Date(appointment.startsAt));

  return (
    <article className={`bj-my-appt bj-my-appt--${appointment.status}`}>
      <header className="bj-my-appt__head">
        <div className="bj-my-appt__when">
          <span className="bj-my-appt__date">{formatDateLong(date)}</span>
          <span className="bj-my-appt__time">
            {formatTime(appointment.startsAt)} — {formatTime(appointment.endsAt)}
          </span>
        </div>
        <StatusPill status={appointment.status} size="sm" />
      </header>

      <footer className="bj-my-appt__foot">
        <span className="bj-my-appt__barber">Con {appointment.barberName}</span>
        <span className="bj-my-appt__total">
          {formatCurrency(appointment.totalAmount)}
          {appointment.extraAmount > 0 && (
            <small>incluye {formatCurrency(appointment.extraAmount)} extra</small>
          )}
        </span>
      </footer>
    </article>
  );
};

export default MyAppointmentCard;
