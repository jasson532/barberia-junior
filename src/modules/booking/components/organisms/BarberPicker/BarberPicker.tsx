import { Avatar } from 'modules/shared/components/atoms';
import { formatCurrency } from 'modules/shared/utils/formatters';
import type { Barber } from 'modules/booking/types/booking.types';

import './BarberPicker.scss';

export interface BarberPickerProps {
  barbers: Barber[];
  selectedBarberId: string | null;
  onSelect: (barberId: string) => void;
}

const BarberPicker = ({ barbers, selectedBarberId, onSelect }: BarberPickerProps) => (
  <div className="bj-barbers" role="radiogroup" aria-label="Elige tu barbero">
    {barbers.map((barber) => {
      const isSelected = barber.id === selectedBarberId;

      return (
        <button
          key={barber.id}
          type="button"
          className={`bj-barbers__card ${isSelected ? 'bj-barbers__card--selected' : ''}`.trim()}
          role="radio"
          aria-checked={isSelected}
          onClick={() => onSelect(barber.id)}
        >
          <Avatar name={barber.displayName} imageUrl={barber.avatarUrl} size="md" />

          <span className="bj-barbers__info">
            <span className="bj-barbers__name">{barber.displayName}</span>
            <span className="bj-barbers__meta">
              {formatCurrency(barber.basePrice)} · {barber.slotMinutes} min
            </span>
          </span>

          <span className="bj-barbers__check" aria-hidden="true">
            {isSelected ? '✓' : ''}
          </span>
        </button>
      );
    })}
  </div>
);

export default BarberPicker;
