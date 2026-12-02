import { useCallback, useEffect, useRef } from 'react';

import {
  businessToday,
  diffInDays,
  formatDayNumber,
  formatMonthShort,
  formatMonthYear,
  formatWeekdayShort,
} from 'modules/shared/utils/datetime';
import type { OpenDay } from 'modules/booking/types/booking.types';

import './DayStrip.scss';

export interface DayStripProps {
  days: OpenDay[];
  selectedDate: string | null;
  onSelect: (date: string) => void;
  isLoading?: boolean;
}

/** 'Hoy' y 'Mañana' orientan mejor que la fecha en los dos primeros dias. */
const relativeLabel = (date: string, today: string): string | null => {
  const offset = diffInDays(today, date);
  if (offset === 0) return 'Hoy';
  if (offset === 1) return 'Mañana';
  return null;
};

const DayStrip = ({ days, selectedDate, onSelect, isLoading = false }: DayStripProps) => {
  const today = businessToday();
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef(new Map<string, HTMLButtonElement>());

  const registerCard = useCallback((date: string, node: HTMLButtonElement | null) => {
    if (node) cardRefs.current.set(date, node);
    else cardRefs.current.delete(date);
  }, []);

  // Trae el dia elegido a la vista, incluido el preseleccionado al cargar.
  useEffect(() => {
    if (!selectedDate) return;
    cardRefs.current.get(selectedDate)?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [selectedDate]);

  if (isLoading) {
    return (
      <div className="bj-day-strip" aria-busy="true">
        <p className="bj-day-strip__month-header bj-day-strip__month-header--skeleton" />
        <div className="bj-day-strip__track">
          {Array.from({ length: 7 }, (_, index) => (
            <div key={index} className="bj-day-strip__card bj-day-strip__card--skeleton" />
          ))}
        </div>
      </div>
    );
  }

  /* Mes del día elegido. Si todavía no hay elección, el del primer día de la
     tira, que es hoy. */
  const referenceDate = selectedDate ?? days[0]?.date ?? today;

  return (
    <div className="bj-day-strip">
      <p className="bj-day-strip__month-header">
        <span className="bj-day-strip__month-name">{formatMonthYear(referenceDate)}</span>
      </p>

      <div className="bj-day-strip__track" ref={scrollRef} role="radiogroup" aria-label="Elige el día">
        {days.map((day, index) => {
          const isSelected = day.date === selectedDate;
          const isFull = day.isOpen && day.freeSlots === 0;
          const isPickable = day.isOpen && day.freeSlots > 0;
          const occupancy = day.totalSlots > 0 ? day.freeSlots / day.totalSlots : 0;
          const relative = relativeLabel(day.date, today);
          const previousDay = index > 0 ? days[index - 1] : undefined;

          /* El distintivo de mes solo marca el salto dentro de la tira: el mes
             de arranque ya lo dice la cabecera. */
          const startsNewMonth =
            index > 0 &&
            formatMonthShort(previousDay?.date ?? day.date) !== formatMonthShort(day.date);

          const modifiers = [
            isSelected ? 'bj-day-strip__card--selected' : '',
            !day.isOpen ? 'bj-day-strip__card--closed' : '',
            isFull ? 'bj-day-strip__card--full' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={day.date}
              type="button"
              ref={(node) => registerCard(day.date, node)}
              className={`bj-day-strip__card ${modifiers}`.trim()}
              role="radio"
              aria-checked={isSelected}
              disabled={!isPickable}
              onClick={() => onSelect(day.date)}
            >
              {startsNewMonth && (
                <span className="bj-day-strip__month">{formatMonthShort(day.date)}</span>
              )}

              <span className="bj-day-strip__weekday">
                {relative ?? formatWeekdayShort(day.date)}
              </span>

              <span className="bj-day-strip__number">{formatDayNumber(day.date)}</span>

              {day.isOpen ? (
                <span className="bj-day-strip__meter" title={`${day.freeSlots} cupos libres`}>
                  <span
                    className="bj-day-strip__meter-fill"
                    style={{ width: `${Math.round(occupancy * 100)}%` }}
                  />
                </span>
              ) : (
                <span className="bj-day-strip__meter bj-day-strip__meter--closed" />
              )}

              {/* 'Sin cupos' cubre los dos motivos: agenda copada u horas ya
                  pasadas. Decir 'Lleno' en el segundo caso seria falso. */}
              <span className="bj-day-strip__hint">
                {!day.isOpen ? 'Cerrado' : isFull ? 'Sin cupos' : `${day.freeSlots} libres`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DayStrip;
