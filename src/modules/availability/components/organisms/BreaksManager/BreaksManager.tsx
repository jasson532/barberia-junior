import { useState } from 'react';
import type { FormEvent } from 'react';

import { Button } from 'modules/shared/components/atoms';
import Panel from 'modules/shared/components/molecules/Panel/Panel';
import { formatClockTime } from 'modules/shared/utils/datetime';
import { WEEKDAY_NAMES } from 'modules/availability/types/availability.types';
import type { NewBreakInput, RecurringBreak } from 'modules/availability/types/availability.types';

import './BreaksManager.scss';

export interface BreaksManagerProps {
  breaks: RecurringBreak[];
  isSaving: boolean;
  onAdd: (input: NewBreakInput) => void;
  onRemove: (breakId: string) => void;
}

const ALL_DAYS = 'todos';

const emptyForm: NewBreakInput = {
  weekday: null,
  startTime: '12:00',
  endTime: '13:00',
  label: '',
};

/**
 * Bloqueos que se repiten cada semana. El caso tipico es el almuerzo, que
 * aplica a todos los dias; tambien sirve para una franja fija de un solo dia.
 */
const BreaksManager = ({ breaks, isSaving, onAdd, onRemove }: BreaksManagerProps) => {
  const [form, setForm] = useState<NewBreakInput>(emptyForm);

  const isValid = form.endTime > form.startTime;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid) return;
    onAdd(form);
    setForm(emptyForm);
  };

  return (
    <Panel
      title="Horas bloqueadas cada semana"
      description="Franjas que nunca se ofrecen, como el almuerzo. Déjalo en «Todos los días» para que aplique a la semana completa."
    >
      {breaks.length === 0 ? (
        <p className="bj-breaks__empty">Todavía no hay bloqueos recurrentes.</p>
      ) : (
        <ul className="bj-breaks__list">
          {breaks.map((item) => (
            <li key={item.id} className="bj-breaks__item">
              <div className="bj-breaks__info">
                <span className="bj-breaks__range">
                  {formatClockTime(item.startTime)} — {formatClockTime(item.endTime)}
                </span>
                <span className="bj-breaks__meta">
                  {item.weekday === null
                    ? 'Todos los días'
                    : (WEEKDAY_NAMES[item.weekday] ?? '')}
                  {item.label ? ` · ${item.label}` : ''}
                </span>
              </div>

              <Button
                size="sm"
                variant="ghost"
                aria-label={`Eliminar bloqueo de ${item.startTime}`}
                onClick={() => onRemove(item.id)}
              >
                Eliminar
              </Button>
            </li>
          ))}
        </ul>
      )}

      <form className="bj-breaks__form" onSubmit={handleSubmit}>
        <label className="bj-breaks__field">
          <span className="bj-breaks__label">Día</span>
          <select
            value={form.weekday === null ? ALL_DAYS : String(form.weekday)}
            onChange={(event) =>
              setForm({
                ...form,
                weekday: event.target.value === ALL_DAYS ? null : Number(event.target.value),
              })
            }
          >
            <option value={ALL_DAYS}>Todos los días</option>
            {WEEKDAY_NAMES.map((name, weekday) => (
              <option key={name} value={weekday}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label className="bj-breaks__field">
          <span className="bj-breaks__label">Desde</span>
          <input
            type="time"
            value={form.startTime}
            step={900}
            required
            onChange={(event) => setForm({ ...form, startTime: event.target.value })}
          />
        </label>

        <label className="bj-breaks__field">
          <span className="bj-breaks__label">Hasta</span>
          <input
            type="time"
            value={form.endTime}
            step={900}
            required
            onChange={(event) => setForm({ ...form, endTime: event.target.value })}
          />
        </label>

        <label className="bj-breaks__field bj-breaks__field--grow">
          <span className="bj-breaks__label">Motivo (opcional)</span>
          <input
            type="text"
            value={form.label}
            placeholder="Almuerzo"
            maxLength={40}
            onChange={(event) => setForm({ ...form, label: event.target.value })}
          />
        </label>

        <Button type="submit" size="sm" isLoading={isSaving} disabled={!isValid}>
          Agregar
        </Button>
      </form>

      {!isValid && (
        <p className="bj-breaks__hint" role="alert">
          La hora de fin debe ser posterior a la de inicio.
        </p>
      )}
    </Panel>
  );
};

export default BreaksManager;
