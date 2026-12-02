import { useState } from 'react';

import { Button } from 'modules/shared/components/atoms';
import Panel from 'modules/shared/components/molecules/Panel/Panel';
import SegmentedControl from 'modules/shared/components/molecules/SegmentedControl/SegmentedControl';
import type { SegmentOption } from 'modules/shared/components/molecules/SegmentedControl/SegmentedControl';
import { formatCurrency } from 'modules/shared/utils/formatters';
import type { BarberSettings } from 'modules/availability/types/availability.types';

import './SlotSettings.scss';

export interface SlotSettingsProps {
  settings: BarberSettings;
  isSaving: boolean;
  onSave: (settings: BarberSettings) => void;
}

const DURATION_OPTIONS: readonly SegmentOption<string>[] = [
  { value: '30', label: '30 min' },
  { value: '45', label: '45 min' },
  { value: '60', label: '1 hora' },
  { value: '90', label: '1 h 30' },
];

/**
 * Duracion de cada cita y tarifa base. La duracion define la grilla completa de
 * horarios, asi que cambiarla reorganiza las franjas que ve el cliente.
 *
 * La pagina lo monta con una `key` derivada de los ajustes guardados: al
 * guardar, el formulario se reinicia solo y no hace falta sincronizarlo.
 */
const SlotSettings = ({ settings, isSaving, onSave }: SlotSettingsProps) => {
  const [slotMinutes, setSlotMinutes] = useState(String(settings.slotMinutes));
  const [price, setPrice] = useState(String(settings.basePrice));

  const parsedPrice = Number(price.replace(/\D/g, '')) || 0;
  const hasChanges =
    Number(slotMinutes) !== settings.slotMinutes || parsedPrice !== settings.basePrice;

  return (
    <Panel
      title="Duración y tarifa"
      description="La duración define las franjas que se ofrecen. Cambiarla no mueve las citas ya reservadas."
    >
      <div className="bj-slot-settings">
        <div className="bj-slot-settings__block">
          <span className="bj-slot-settings__label">Duración de cada cita</span>
          <SegmentedControl
            options={DURATION_OPTIONS}
            value={slotMinutes}
            ariaLabel="Duración de la cita"
            isBlock
            onChange={setSlotMinutes}
          />
        </div>

        <div className="bj-slot-settings__block">
          <label className="bj-slot-settings__label" htmlFor="bj-base-price">
            Valor del corte
          </label>
          <div className="bj-slot-settings__price">
            <span aria-hidden="true">$</span>
            <input
              id="bj-base-price"
              type="text"
              inputMode="numeric"
              value={price}
              onChange={(event) => setPrice(event.target.value.replace(/\D/g, ''))}
            />
          </div>
          <span className="bj-slot-settings__preview">{formatCurrency(parsedPrice)}</span>
        </div>
      </div>

      <Button
        size="md"
        isLoading={isSaving}
        disabled={!hasChanges || parsedPrice <= 0}
        onClick={() => onSave({ slotMinutes: Number(slotMinutes), basePrice: parsedPrice })}
      >
        Guardar cambios
      </Button>
    </Panel>
  );
};

export default SlotSettings;
