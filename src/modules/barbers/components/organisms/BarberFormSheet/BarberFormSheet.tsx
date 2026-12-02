import { useState } from 'react';
import type { FormEvent } from 'react';

import { Button, TextField } from 'modules/shared/components/atoms';
import SegmentedControl from 'modules/shared/components/molecules/SegmentedControl/SegmentedControl';
import type { SegmentOption } from 'modules/shared/components/molecules/SegmentedControl/SegmentedControl';
import BottomSheet from 'modules/shared/components/organisms/BottomSheet/BottomSheet';
import { formatCurrency } from 'modules/shared/utils/formatters';
import { emptyBarberForm } from 'modules/barbers/types/barbers.types';
import type { BarberFormValues } from 'modules/barbers/types/barbers.types';

import './BarberFormSheet.scss';

export interface BarberFormSheetProps {
  /** `null` crea uno nuevo; con valores, edita. */
  initialValues: BarberFormValues | null;
  isEditing: boolean;
  isSaving: boolean;
  errorMessage: string | null;
  onSave: (values: BarberFormValues) => void;
  onClose: () => void;
}

const DURATION_OPTIONS: readonly SegmentOption<string>[] = [
  { value: '30', label: '30 min' },
  { value: '45', label: '45 min' },
  { value: '60', label: '1 hora' },
  { value: '90', label: '1 h 30' },
];

/**
 * Mismo formulario para crear y editar. La pagina lo monta con una `key` por
 * barbero, asi que el estado arranca con los valores correctos sin efectos.
 */
const BarberFormSheet = ({
  initialValues,
  isEditing,
  isSaving,
  errorMessage,
  onSave,
  onClose,
}: BarberFormSheetProps) => {
  const [values, setValues] = useState<BarberFormValues>(initialValues ?? emptyBarberForm);
  const [touched, setTouched] = useState(false);

  const nameError =
    values.fullName.trim().length < 2 ? 'Escribe el nombre completo.' : undefined;
  const priceError = values.basePrice <= 0 ? 'El valor debe ser mayor que cero.' : undefined;
  const phoneError =
    values.phone !== '' && !/^3\d{9}$/.test(values.phone)
      ? 'Debe tener 10 dígitos y empezar por 3.'
      : undefined;

  const isValid = !nameError && !priceError && !phoneError;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (isValid) onSave(values);
  };

  return (
    <BottomSheet
      isOpen
      onClose={onClose}
      title={isEditing ? 'Editar barbero' : 'Agregar barbero'}
    >
      <form className="bj-barber-form" onSubmit={handleSubmit} noValidate>
        <TextField
          label="Nombre completo"
          placeholder="Carlos Rincón"
          value={values.fullName}
          autoComplete="off"
          error={touched ? nameError : undefined}
          onChange={(event) => setValues({ ...values, fullName: event.target.value })}
        />

        <TextField
          label="Cómo lo llaman"
          placeholder="Charlie"
          value={values.nickname}
          autoComplete="off"
          hint="Es el nombre que ve el cliente al reservar."
          onChange={(event) => setValues({ ...values, nickname: event.target.value })}
        />

        <TextField
          label="Celular"
          addon="+57"
          placeholder="300 123 4567"
          value={values.phone}
          type="tel"
          inputMode="numeric"
          maxLength={10}
          error={touched ? phoneError : undefined}
          onChange={(event) =>
            setValues({ ...values, phone: event.target.value.replace(/\D/g, '').slice(0, 10) })
          }
        />

        <div className="bj-barber-form__block">
          <span className="bj-barber-form__label">Duración de cada cita</span>
          <SegmentedControl
            options={DURATION_OPTIONS}
            value={String(values.slotMinutes)}
            ariaLabel="Duración de cada cita"
            isBlock
            onChange={(minutes) => setValues({ ...values, slotMinutes: Number(minutes) })}
          />
        </div>

        <TextField
          label="Valor del corte"
          addon="$"
          value={values.basePrice === 0 ? '' : String(values.basePrice)}
          type="text"
          inputMode="numeric"
          error={touched ? priceError : undefined}
          hint={values.basePrice > 0 ? formatCurrency(values.basePrice) : undefined}
          onChange={(event) =>
            setValues({
              ...values,
              basePrice: Number(event.target.value.replace(/\D/g, '')) || 0,
            })
          }
        />

        {errorMessage && (
          <p className="bj-barber-form__error" role="alert">
            {errorMessage}
          </p>
        )}

        {isEditing && (
          <p className="bj-barber-form__note">
            Cambiar la duración reorganiza las franjas libres. Las citas ya reservadas mantienen
            su hora.
          </p>
        )}

        <Button type="submit" size="lg" isBlock isLoading={isSaving}>
          {isEditing ? 'Guardar cambios' : 'Crear barbero'}
        </Button>
      </form>
    </BottomSheet>
  );
};

export default BarberFormSheet;
