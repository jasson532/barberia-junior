import { Avatar, Button, StatusPill } from 'modules/shared/components/atoms';
import { formatTime } from 'modules/shared/utils/datetime';
import { formatCurrency, formatPhone } from 'modules/shared/utils/formatters';
import type { AppointmentStatus } from 'modules/shared/types/database.types';
import type { Appointment } from 'modules/agenda/types/agenda.types';

import './AppointmentCard.scss';

export interface AppointmentCardProps {
  appointment: Appointment;
  /** El dueño ve citas de varios barberos y necesita saber de quién es cada una. */
  showBarber: boolean;
  onChangeStatus: (id: string, status: AppointmentStatus) => void;
  onEditExtra: (id: string) => void;
}

const AppointmentCard = ({
  appointment,
  showBarber,
  onChangeStatus,
  onEditExtra,
}: AppointmentCardProps) => {
  const whatsappUrl = `https://wa.me/57${appointment.clientPhone}`;

  return (
    <article className={`bj-appt bj-appt--${appointment.status}`}>
      <div className="bj-appt__time">
        <span className="bj-appt__hour">{formatTime(appointment.startsAt)}</span>
        <span className="bj-appt__hour-end">{formatTime(appointment.endsAt)}</span>
      </div>

      <div className="bj-appt__body">
        <header className="bj-appt__head">
          <Avatar name={appointment.clientName} size="sm" />
          <div className="bj-appt__who">
            <span className="bj-appt__client">{appointment.clientName}</span>
            <a className="bj-appt__phone" href={whatsappUrl} target="_blank" rel="noreferrer">
              {formatPhone(appointment.clientPhone)}
            </a>
          </div>
          <StatusPill status={appointment.status} size="sm" />
        </header>

        {showBarber && <p className="bj-appt__barber">Barbero: {appointment.barberName}</p>}

        <div className="bj-appt__money">
          <span className="bj-appt__total">{formatCurrency(appointment.totalAmount)}</span>
          {appointment.extraAmount > 0 && (
            <span className="bj-appt__extra">
              incluye {formatCurrency(appointment.extraAmount)} extra
              {appointment.extraNote ? ` · ${appointment.extraNote}` : ''}
            </span>
          )}
        </div>

        <footer className="bj-appt__actions">
          {appointment.status !== 'atendida' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onChangeStatus(appointment.id, 'atendida')}
            >
              Atendida
            </Button>
          )}

          {appointment.status !== 'cancelada' && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => onChangeStatus(appointment.id, 'cancelada')}
            >
              Cancelar
            </Button>
          )}

          {appointment.status === 'cancelada' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onChangeStatus(appointment.id, 'registrada')}
            >
              Reactivar
            </Button>
          )}

          <Button size="sm" variant="ghost" onClick={() => onEditExtra(appointment.id)}>
            {appointment.extraAmount > 0 ? 'Editar extra' : 'Agregar extra'}
          </Button>
        </footer>
      </div>
    </article>
  );
};

export default AppointmentCard;
