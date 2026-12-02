import { Button, Switch } from 'modules/shared/components/atoms';
import Panel from 'modules/shared/components/molecules/Panel/Panel';
import { WEEKDAY_NAMES } from 'modules/availability/types/availability.types';
import type { WorkingDay } from 'modules/availability/types/availability.types';

import './WeeklySchedule.scss';

export interface WeeklyScheduleProps {
  days: WorkingDay[];
  pendingId: string | null;
  onChange: (weekday: number, changes: Partial<WorkingDay>) => void;
  onSave: (day: WorkingDay) => void;
}

/**
 * Horario general: para cada dia de la semana, si se trabaja y en que franja.
 * Apagar un dia lo retira de la agenda publica por completo.
 */
const WeeklySchedule = ({ days, pendingId, onChange, onSave }: WeeklyScheduleProps) => (
  <Panel
    title="Horario de la semana"
    description="Define los días que trabajas y entre qué horas. Apagar un día lo quita de la agenda."
  >
    <ul className="bj-week">
      {days.map((day) => {
        const isPending = pendingId === `weekday-${day.weekday}`;

        return (
          <li
            key={day.weekday}
            className={`bj-week__row ${day.isWorking ? '' : 'bj-week__row--off'}`.trim()}
          >
            <div className="bj-week__toggle">
              <Switch
                checked={day.isWorking}
                label={WEEKDAY_NAMES[day.weekday] ?? ''}
                onChange={(checked) => onChange(day.weekday, { isWorking: checked })}
              />
            </div>

            <div className="bj-week__times">
              <label className="bj-week__time">
                <span className="sr-only">
                  Hora de inicio del {WEEKDAY_NAMES[day.weekday] ?? ''}
                </span>
                <input
                  type="time"
                  value={day.startTime}
                  disabled={!day.isWorking}
                  step={900}
                  onChange={(event) => onChange(day.weekday, { startTime: event.target.value })}
                />
              </label>

              <span className="bj-week__dash" aria-hidden="true">
                —
              </span>

              <label className="bj-week__time">
                <span className="sr-only">Hora de cierre del {WEEKDAY_NAMES[day.weekday] ?? ''}</span>
                <input
                  type="time"
                  value={day.endTime}
                  disabled={!day.isWorking}
                  step={900}
                  onChange={(event) => onChange(day.weekday, { endTime: event.target.value })}
                />
              </label>
            </div>

            <Button
              size="sm"
              variant="secondary"
              isLoading={isPending}
              disabled={day.isWorking && day.endTime <= day.startTime}
              onClick={() => onSave(day)}
            >
              Guardar
            </Button>
          </li>
        );
      })}
    </ul>
  </Panel>
);

export default WeeklySchedule;
