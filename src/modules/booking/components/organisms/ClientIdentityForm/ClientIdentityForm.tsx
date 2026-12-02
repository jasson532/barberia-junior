import { useState } from 'react';
import type { FormEvent } from 'react';

import { Button, TextField } from 'modules/shared/components/atoms';
import { isValidMobile, isValidName, normalizePhone } from 'modules/shared/utils/validators';
import type { ClientIdentity } from 'modules/booking/types/booking.types';

import './ClientIdentityForm.scss';

export interface ClientIdentityFormProps {
  /** Datos que trajo el enlace de WhatsApp, si los hubo. */
  prefill: ClientIdentity | null;
  onSubmit: (identity: ClientIdentity) => void;
}

/**
 * Primer paso: quién reserva. El celular identifica al cliente en la base de
 * datos, así que se pide una sola vez y queda guardado en el dispositivo.
 */
const ClientIdentityForm = ({ prefill, onSubmit }: ClientIdentityFormProps) => {
  const [fullName, setFullName] = useState(prefill?.fullName ?? '');
  const [phone, setPhone] = useState(prefill?.phone ?? '');
  const [touched, setTouched] = useState(false);

  const nameError = isValidName(fullName) ? undefined : 'Escribe tu nombre completo.';
  const phoneError = isValidMobile(phone) ? undefined : 'Debe tener 10 dígitos y empezar por 3.';
  const isValid = !nameError && !phoneError;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (isValid) {
      onSubmit({ fullName: fullName.trim(), phone: normalizePhone(phone) });
    }
  };

  return (
    <form className="bj-identity" onSubmit={handleSubmit} noValidate>
      <header className="bj-identity__head">
        <p className="bj-identity__eyebrow">Antes de empezar</p>
        <h1 className="bj-identity__title">¿Quién reserva?</h1>
        <p className="bj-identity__text">
          Solo te lo pedimos una vez. La próxima vez entras directo a elegir tu hora.
        </p>
      </header>

      <div className="bj-identity__fields">
        <TextField
          label="Tu nombre"
          placeholder="Ej. Andrés Gómez"
          value={fullName}
          autoComplete="name"
          enterKeyHint="next"
          autoFocus
          error={touched ? nameError : undefined}
          onChange={(event) => setFullName(event.target.value)}
        />

        <TextField
          label="Tu celular"
          addon="+57"
          placeholder="300 123 4567"
          value={phone}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          enterKeyHint="done"
          error={touched ? phoneError : undefined}
          hint={
            prefill
              ? 'Tomamos tu número de WhatsApp. Puedes corregirlo.'
              : 'Con este número te confirmamos la cita por WhatsApp.'
          }
          onChange={(event) => setPhone(normalizePhone(event.target.value).slice(0, 10))}
        />
      </div>

      <Button type="submit" size="lg" isBlock disabled={touched && !isValid}>
        Continuar
      </Button>

      <p className="bj-identity__legal">
        Guardamos tu nombre y celular para gestionar tus citas. Nada más.
      </p>
    </form>
  );
};

export default ClientIdentityForm;
