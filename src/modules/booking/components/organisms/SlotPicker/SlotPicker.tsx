import { formatTime } from 'modules/shared/utils/datetime';
import type { SlotGroup } from 'modules/booking/types/booking.types';

import './SlotPicker.scss';

const PERIOD_ICONS: Record<string, string> = {
  manana: '☀',
  tarde: '⛅',
  noche: '☾',
};

export interface SlotPickerProps {
  groups: SlotGroup[];
  selectedSlotStart: string | null;
  onSelect: (slotStart: string) => void;
  isLoading?: boolean;
}

const SlotPicker = ({
  groups,
  selectedSlotStart,
  onSelect,
  isLoading = false,
}: SlotPickerProps) => {
  if (isLoading) {
    return (
      <div className="bj-slots" aria-busy="true">
        {Array.from({ length: 8 }, (_, index) => (
          <span key={index} className="bj-slots__chip bj-slots__chip--skeleton" />
        ))}
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <p className="bj-slots__empty">
        Este día no tiene horarios disponibles. Prueba con otro día de la tira.
      </p>
    );
  }

  return (
    <div className="bj-slots">
      {groups.map((group) => (
        <section key={group.period} className="bj-slots__group">
          <h3 className="bj-slots__group-title">
            <span aria-hidden="true">{PERIOD_ICONS[group.period]}</span>
            {group.label}
          </h3>

          <div className="bj-slots__chips" role="radiogroup" aria-label={`Horarios de ${group.label}`}>
            {group.slots.map((slot) => {
              const isSelected = slot.startsAt === selectedSlotStart;

              return (
                <button
                  key={slot.startsAt}
                  type="button"
                  className={[
                    'bj-slots__chip',
                    isSelected ? 'bj-slots__chip--selected' : '',
                    !slot.isFree ? 'bj-slots__chip--taken' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  role="radio"
                  aria-checked={isSelected}
                  disabled={!slot.isFree}
                  onClick={() => onSelect(slot.startsAt)}
                >
                  {formatTime(slot.startsAt)}
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};

export default SlotPicker;
