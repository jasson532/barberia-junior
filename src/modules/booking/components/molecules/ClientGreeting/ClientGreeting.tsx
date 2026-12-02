import { Avatar } from 'modules/shared/components/atoms';
import { formatPhone } from 'modules/shared/utils/formatters';
import type { ClientIdentity } from 'modules/booking/types/booking.types';

import './ClientGreeting.scss';

export interface ClientGreetingProps {
  client: ClientIdentity;
  onForget: () => void;
}

/** Solo el primer nombre: en un saludo el apellido sobra. */
const firstNameOf = (fullName: string): string => fullName.trim().split(/\s+/)[0] ?? fullName;

/**
 * Confirma al cliente reconocido y le deja salir. El escape importa: varias
 * personas comparten un mismo teléfono y hay que poder reservar para otra.
 */
const ClientGreeting = ({ client, onForget }: ClientGreetingProps) => (
  <div className="bj-greeting">
    <Avatar name={client.fullName} size="sm" />

    <div className="bj-greeting__text">
      <span className="bj-greeting__hello">Hola, {firstNameOf(client.fullName)}</span>
      <span className="bj-greeting__phone">{formatPhone(client.phone)}</span>
    </div>

    <button type="button" className="bj-greeting__switch" onClick={onForget}>
      No soy yo
    </button>
  </div>
);

export default ClientGreeting;
