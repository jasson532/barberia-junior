import { useState } from 'react';
import type { FormEvent } from 'react';

import { Button, TextField } from 'modules/shared/components/atoms';
import BottomSheet from 'modules/shared/components/organisms/BottomSheet/BottomSheet';
import { formatCurrency } from 'modules/shared/utils/formatters';
import type { Appointment } from 'modules/agenda/types/agenda.types';

import './ExtraAmountSheet.scss';

export interface ExtraAmountSheetProps {
  appointment: Appointment | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (extraAmount: number, extraNote: string | null) => void;
}

/** Atajos para lo que se cobra de más con más frecuencia. */
const QUICK_AMOUNTS = [5000, 10000, 15000, 20000] as const;

/**
 * El estado se inicializa desde la cita y no se sincroniza con un efecto: la
 * pagina monta este componente con `key={appointment.id}`, asi que abrir otra
 * cita crea una instancia nueva con sus propios valores.
 */
const ExtraAmountSheet = ({ appointment, isSaving, onClose, onSave }: ExtraAmountSheetProps) => {
  const [amount, setAmount] = useState(() =>
    appointment && appointment.extraAmount > 0 ? String(appointment.extraAmount) : '',
  );
  const [note, setNote] = useState(() => appointment?.extraNote ?? '');

  if (!appointment) return null;

  const parsedAmount = Number(amount.replace(/\D/g, '')) || 0;
  const newTotal = appointment.basePrice + parsedAmount;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave(parsedAmount, note.trim() === '' ? null : note.trim());
  };

  return (
    <BottomSheet isOpen onClose={onClose} title="Valor adicional">
      <form className="bj-extra" onSubmit={handleSubmit}>
        <p className="bj-extra__context">
          Cita de <strong>{appointment.clientName}</strong> · corte{' '}
          {formatCurrency(appointment.basePrice)}
        </p>

        <TextField
          label="Valor adicional"
          addon="$"
          value={amount}
          type="text"
          inputMode="numeric"
          placeholder="0"
          enterKeyHint="done"
          onChange={(event) => setAmount(event.target.value.replace(/\D/g, ''))}
        />

        <div className="bj-extra__quick">
          {QUICK_AMOUNTS.map((value) => (
            <button
              key={value}
              type="button"
              className="bj-extra__quick-chip"
              onClick={() => setAmount(String(parsedAmount + value))}
            >
              +{formatCurrency(value)}
            </button>
          ))}
          {parsedAmount > 0 && (
            <button type="button" className="bj-extra__quick-chip" onClick={() => setAmount('')}>
              Limpiar
            </button>
          )}
        </div>

        <TextField
          label="Concepto (opcional)"
          value={note}
          placeholder="Ej. barba, cera, diseño"
          maxLength={80}
          onChange={(event) => setNote(event.target.value)}
        />

        <p className="bj-extra__total">
          Total de la cita <strong>{formatCurrency(newTotal)}</strong>
        </p>

        <Button type="submit" size="lg" isBlock isLoading={isSaving}>
          Guardar
        </Button>
      </form>
    </BottomSheet>
  );
};

export default ExtraAmountSheet;
