import { useState } from 'react';
import type { FormEvent } from 'react';

import { Button, Switch } from 'modules/shared/components/atoms';
import Panel from 'modules/shared/components/molecules/Panel/Panel';
import { businessToday, formatClockTime, formatDateCompact } from 'modules/shared/utils/datetime';
import type { NewTimeOffInput, TimeOff } from 'modules/availability/types/availability.types';

import './TimeOffManager.scss';

export interface TimeOffManagerProps {
  timeOff: TimeOff[];
  isSaving: boolean;
  onAdd: (input: NewTimeOffInput) => void;
  onRemove: (timeOffId: string) => void;
}

const buildEmptyForm = (): NewTimeOffInput => ({
  date: businessToday(),
  isFullDay: true,
  startTime: '14:00',
  endTime: '16:00',
  reason: '',
});

/**
 * Excepciones para una fecha concreta: un dia libre completo, o solo las horas
 * de un evento. Pesan mas que el horario semanal.
 */
const TimeOffManager = ({ timeOff, isSaving, onAdd, onRemove }: TimeOffManagerProps) => {
  const [form, setForm] = useState<NewTimeOffInput>(buildEmptyForm);

  const isValid = form.date !== '' && (form.isFullDay || form.endTime > form.startTime);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid) return;
    onAdd(form);
    setForm(buildEmptyForm());
  };

  return (
    <Panel
      title="Días y horas puntuales"
      description="Para una fecha específica: cierra el día completo o bloquea solo las horas de un evento."
    >
      {timeOff.length === 0 ? (
        <p className="bj-timeoff__empty">No tienes excepciones programadas.</p>
      ) : (
        <ul className="bj-timeoff__list">
          {timeOff.map((item) => (
            <li key={item.id} className="bj-timeoff__item">
              <div className="bj-timeoff__info">
                <span className="bj-timeoff__date">{formatDateCompact(item.date)}</span>
                <span className="bj-timeoff__meta">
                  {item.startTime && item.endTime
                    ? `${formatClockTime(item.startTime)} — ${formatClockTime(item.endTime)}`
                    : 'Día completo cerrado'}
                  {item.reason ? ` · ${item.reason}` : ''}
                </span>
              </div>

              <Button
                size="sm"
                variant="ghost"
                aria-label={`Eliminar excepción del ${item.date}`}
                onClick={() => onRemove(item.id)}
              >
                Eliminar
              </Button>
            </li>
          ))}
        </ul>
      )}

      <form className="bj-timeoff__form" onSubmit={handleSubmit}>
        <label className="bj-timeoff__field">
          <span className="bj-timeoff__label">Fecha</span>
          <input
            type="date"
            value={form.date}
            min={businessToday()}
            required
            onChange={(event) => setForm({ ...form, date: event.target.value })}
          />
        </label>

        <div className="bj-timeoff__field bj-timeoff__field--switch">
          <Switch
            checked={form.isFullDay}
            label="Día completo"
            onChange={(checked) => setForm({ ...form, isFullDay: checked })}
          />
        </div>

        {!form.isFullDay && (
          <>
            <label className="bj-timeoff__field">
              <span className="bj-timeoff__label">Desde</span>
              <input
                type="time"
                value={form.startTime}
                step={900}
                required
                onChange={(event) => setForm({ ...form, startTime: event.target.value })}
              />
            </label>

            <label className="bj-timeoff__field">
              <span className="bj-timeoff__label">Hasta</span>
              <input
                type="time"
                value={form.endTime}
                step={900}
                required
                onChange={(event) => setForm({ ...form, endTime: event.target.value })}
              />
            </label>
          </>
        )}

        <label className="bj-timeoff__field bj-timeoff__field--grow">
          <span className="bj-timeoff__label">Motivo (opcional)</span>
          <input
            type="text"
            value={form.reason}
            placeholder="Viaje, evento, cita médica"
            maxLength={60}
            onChange={(event) => setForm({ ...form, reason: event.target.value })}
          />
        </label>

        <Button type="submit" size="sm" isLoading={isSaving} disabled={!isValid}>
          Agregar
        </Button>
      </form>

      {!isValid && (
        <p className="bj-timeoff__hint" role="alert">
          Revisa la fecha y que la hora de fin sea posterior a la de inicio.
        </p>
      )}
    </Panel>
  );
};

export default TimeOffManager;
