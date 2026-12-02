import { useEffect } from 'react';

import { Spinner } from 'modules/shared/components/atoms';
import SegmentedControl from 'modules/shared/components/molecules/SegmentedControl/SegmentedControl';
import type { SegmentOption } from 'modules/shared/components/molecules/SegmentedControl/SegmentedControl';
import AdminShell from 'modules/shared/components/templates/AdminShell/AdminShell';
import { useAdminSession } from 'modules/shared/hooks/useAdminSession';
import { useAppDispatch, useAppSelector } from 'modules/shared/store/hooks';
import type { AppointmentStatus } from 'modules/shared/types/database.types';
import { businessToday, diffInDays, formatDateLong } from 'modules/shared/utils/datetime';
import { formatCurrency } from 'modules/shared/utils/formatters';
import AppointmentCard from 'modules/agenda/components/molecules/AppointmentCard/AppointmentCard';
import ExtraAmountSheet from 'modules/agenda/components/organisms/ExtraAmountSheet/ExtraAmountSheet';
import {
  changeStatus,
  loadAppointments,
  saveExtra,
  selectAgendaFilters,
  selectAgendaState,
  selectAgendaSummary,
  selectAppointmentGroups,
  selectEditingAppointment,
  setRangePreset,
  setStatusFilter,
  startEditingExtra,
  stopEditingExtra,
} from 'modules/agenda/store/agendaSlice';
import type { RangePreset } from 'modules/agenda/types/agenda.types';

import './AgendaPage.scss';

const RANGE_OPTIONS: readonly SegmentOption<RangePreset>[] = [
  { value: 'hoy', label: 'Hoy' },
  { value: 'proximas', label: 'Próximas' },
  { value: 'semana', label: '7 días' },
  { value: 'mes', label: '30 días' },
];

const STATUS_OPTIONS: readonly SegmentOption<AppointmentStatus | 'todas'>[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'registrada', label: 'Registradas' },
  { value: 'atendida', label: 'Atendidas' },
  { value: 'cancelada', label: 'Canceladas' },
];

const dayHeading = (date: string): string => {
  const offset = diffInDays(businessToday(), date);
  if (offset === 0) return 'Hoy';
  if (offset === 1) return 'Mañana';
  if (offset === -1) return 'Ayer';
  return formatDateLong(date);
};

const AgendaPage = () => {
  const dispatch = useAppDispatch();
  const { session, handleSignOut } = useAdminSession();

  const { isLoading, isSaving, error } = useAppSelector(selectAgendaState);
  const filters = useAppSelector(selectAgendaFilters);
  const groups = useAppSelector(selectAppointmentGroups);
  const summary = useAppSelector(selectAgendaSummary);
  const editingAppointment = useAppSelector(selectEditingAppointment);

  // El dueño ve la agenda de todos los barberos; un barbero solo la suya.
  const scopedBarberId = session.isOwner ? null : session.barberId;

  useEffect(() => {
    void dispatch(loadAppointments({ barberId: scopedBarberId }));
  }, [dispatch, scopedBarberId, filters.preset, filters.status]);

  return (
    <AdminShell
      title="Agenda"
      subtitle={
        session.isOwner ? 'Citas de todos los barberos' : `Tus citas, ${session.barberName}`
      }
      barberName={session.barberName}
      isOwner={session.isOwner}
      onSignOut={handleSignOut}
    >
      <div className="bj-agenda">
        <div className="bj-agenda__filters">
          <SegmentedControl
            options={RANGE_OPTIONS}
            value={filters.preset}
            ariaLabel="Rango de fechas"
            isBlock
            onChange={(preset) => dispatch(setRangePreset(preset))}
          />
          <SegmentedControl
            options={STATUS_OPTIONS}
            value={filters.status ?? 'todas'}
            ariaLabel="Estado de la cita"
            isBlock
            onChange={(status) =>
              dispatch(setStatusFilter(status === 'todas' ? null : (status as AppointmentStatus)))
            }
          />
        </div>

        <dl className="bj-agenda__summary">
          <div>
            <dt>Citas</dt>
            <dd>{summary.total}</dd>
          </div>
          <div>
            <dt>Atendidas</dt>
            <dd>{summary.attended}</dd>
          </div>
          <div>
            <dt>Canceladas</dt>
            <dd>{summary.cancelled}</dd>
          </div>
          <div>
            <dt>Ingresos</dt>
            <dd className="bj-agenda__earnings">{formatCurrency(summary.earnings)}</dd>
          </div>
        </dl>

        {error && (
          <p className="bj-agenda__error" role="alert">
            {error}
          </p>
        )}

        {isLoading ? (
          <div className="bj-agenda__loading">
            <Spinner size="lg" />
          </div>
        ) : groups.length === 0 ? (
          <p className="bj-agenda__empty">No hay citas en este rango.</p>
        ) : (
          groups.map((group) => (
            <section key={group.date} className="bj-agenda__group">
              <header className="bj-agenda__group-head">
                <h2 className="bj-agenda__group-title">{dayHeading(group.date)}</h2>
                <span className="bj-agenda__group-total">{formatCurrency(group.total)}</span>
              </header>

              <div className="bj-agenda__list">
                {group.appointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    showBarber={session.isOwner}
                    onChangeStatus={(id, status) => void dispatch(changeStatus({ id, status }))}
                    onEditExtra={(id) => dispatch(startEditingExtra(id))}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      {/* La key reinicia el formulario al cambiar de cita, sin efectos. */}
      {editingAppointment && (
        <ExtraAmountSheet
          key={editingAppointment.id}
          appointment={editingAppointment}
          isSaving={isSaving}
          onClose={() => dispatch(stopEditingExtra())}
          onSave={(extraAmount, extraNote) =>
            void dispatch(saveExtra({ id: editingAppointment.id, extraAmount, extraNote }))
          }
        />
      )}
    </AdminShell>
  );
};

export default AgendaPage;
