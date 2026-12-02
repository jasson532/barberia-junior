import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';

import { Avatar, Button, CopyButton, Spinner, Switch } from 'modules/shared/components/atoms';
import Panel from 'modules/shared/components/molecules/Panel/Panel';
import ConfirmDialog from 'modules/shared/components/organisms/ConfirmDialog/ConfirmDialog';
import AdminShell from 'modules/shared/components/templates/AdminShell/AdminShell';
import { ROUTES } from 'modules/shared/constants/routes';
import { useAdminSession } from 'modules/shared/hooks/useAdminSession';
import { useAppDispatch, useAppSelector } from 'modules/shared/store/hooks';
import { formatCurrency, formatPhone } from 'modules/shared/utils/formatters';
import BarberFormSheet from 'modules/barbers/components/organisms/BarberFormSheet/BarberFormSheet';
import {
  addBarber,
  askDeleteBarber,
  cancelDelete,
  clearBarbersFeedback,
  closeForm,
  editBarber,
  loadBarbers,
  openCreateForm,
  openEditForm,
  removeBarber,
  selectBarberBeingDeleted,
  selectBarberBeingEdited,
  selectBarbersState,
  toggleBarberActive,
} from 'modules/barbers/store/barbersSlice';
import { toFormValues } from 'modules/barbers/types/barbers.types';
import { buildLinkAccountQuery } from 'modules/barbers/utils/supabaseQueries';

import './BarbersPage.scss';

const BarbersPage = () => {
  const dispatch = useAppDispatch();
  const { session, handleSignOut } = useAdminSession();

  const {
    barbers,
    formMode,
    pendingDeleteAppointments,
    isLoading,
    isSaving,
    isDeleting,
    error,
    successMessage,
  } = useAppSelector(selectBarbersState);

  const barberBeingEdited = useAppSelector(selectBarberBeingEdited);
  const barberBeingDeleted = useAppSelector(selectBarberBeingDeleted);

  useEffect(() => {
    if (session.isOwner) void dispatch(loadBarbers());
  }, [dispatch, session.isOwner]);

  useEffect(() => {
    if (!successMessage) return;
    const timer = window.setTimeout(() => dispatch(clearBarbersFeedback()), 3000);
    return () => window.clearTimeout(timer);
  }, [successMessage, dispatch]);

  // Solo el dueño gestiona la plantilla; la RLS lo impone, esto evita la vista.
  if (!session.isOwner) return <Navigate to={ROUTES.ADMIN_AGENDA} replace />;

  const ownerCount = barbers.filter((barber) => barber.role === 'owner').length;

  /** Razón por la que no se puede borrar, o null si sí se puede. */
  const deleteBlockedReason = (barberId: string): string | null => {
    const barber = barbers.find((item) => item.id === barberId);
    if (!barber) return null;
    if (barber.id === session.barberId) return 'No puedes eliminar tu propia cuenta.';
    if (barber.role === 'owner' && ownerCount <= 1) return 'Es el único dueño del negocio.';
    return null;
  };

  const hasAppointments = (pendingDeleteAppointments ?? 0) > 0;

  return (
    <AdminShell
      title="Barberos"
      subtitle="Cada barbero tiene su propia agenda y configuración"
      barberName={session.barberName}
      isOwner={session.isOwner}
      onSignOut={handleSignOut}
      actions={
        <Button size="sm" onClick={() => dispatch(openCreateForm())}>
          Agregar barbero
        </Button>
      }
    >
      {isLoading ? (
        <div className="bj-barbers-admin__loading">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="bj-barbers-admin">
          {error && (
            <p
              className="bj-barbers-admin__feedback bj-barbers-admin__feedback--error"
              role="alert"
            >
              {error}
            </p>
          )}
          {successMessage && (
            <p className="bj-barbers-admin__feedback bj-barbers-admin__feedback--ok" role="status">
              {successMessage}
            </p>
          )}

          <Panel
            title="Equipo"
            description="Desactivar quita al barbero de la reserva pero conserva su historial. Eliminar solo es posible si nunca tuvo citas."
          >
            <ul className="bj-barbers-admin__list">
              {barbers.map((barber) => {
                const blockedReason = deleteBlockedReason(barber.id);
                const isSelf = barber.id === session.barberId;

                return (
                  <li key={barber.id} className="bj-barbers-admin__item">
                    <div className="bj-barbers-admin__who">
                      <Avatar name={barber.nickname ?? barber.fullName} size="md" />

                      <div className="bj-barbers-admin__info">
                        <span className="bj-barbers-admin__name">
                          {barber.nickname ?? barber.fullName}
                        </span>
                        <span className="bj-barbers-admin__meta">
                          {formatCurrency(barber.basePrice)} · {barber.slotMinutes} min
                          {barber.phone ? ` · ${formatPhone(barber.phone)}` : ''}
                        </span>

                        <span className="bj-barbers-admin__tags">
                          {barber.role === 'owner' && (
                            <span className="bj-barbers-admin__tag bj-barbers-admin__tag--owner">
                              Dueño
                            </span>
                          )}
                          {!barber.isActive && (
                            <span className="bj-barbers-admin__tag bj-barbers-admin__tag--inactive">
                              Inactivo
                            </span>
                          )}
                          {!barber.hasPanelAccess && (
                            <span className="bj-barbers-admin__tag bj-barbers-admin__tag--no-access">
                              Sin acceso al panel
                            </span>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="bj-barbers-admin__actions">
                      <Switch
                        checked={barber.isActive}
                        label={`Activar a ${barber.nickname ?? barber.fullName}`}
                        hideLabel
                        disabled={isSelf}
                        onChange={(isActive) =>
                          void dispatch(toggleBarberActive({ id: barber.id, isActive }))
                        }
                      />

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => dispatch(openEditForm(barber.id))}
                      >
                        Editar
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={blockedReason !== null}
                        title={blockedReason ?? undefined}
                        onClick={() => void dispatch(askDeleteBarber(barber.id))}
                      >
                        Eliminar
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <div className="bj-barbers-admin__technical">
            <span className="bj-barbers-admin__technical-label">Acción técnica en Supabase</span>
            <CopyButton
              text={buildLinkAccountQuery(barbers)}
              label="Copiar query"
              copiedLabel="Query copiada"
              size="md"
            />
          </div>
        </div>
      )}

      {formMode.kind !== 'closed' && (
        <BarberFormSheet
          key={formMode.kind === 'edit' ? formMode.barberId : 'nuevo'}
          initialValues={barberBeingEdited ? toFormValues(barberBeingEdited) : null}
          isEditing={formMode.kind === 'edit'}
          isSaving={isSaving}
          errorMessage={error}
          onClose={() => dispatch(closeForm())}
          onSave={(values) => {
            if (formMode.kind === 'edit') {
              void dispatch(editBarber({ barberId: formMode.barberId, values }));
            } else {
              void dispatch(addBarber(values));
            }
          }}
        />
      )}

      {barberBeingDeleted && (
        <ConfirmDialog
          isOpen
          title="Eliminar barbero"
          message={`Vas a eliminar a ${barberBeingDeleted.nickname ?? barberBeingDeleted.fullName}, junto con su horario y sus bloqueos.`}
          warning={
            pendingDeleteAppointments === null
              ? 'Comprobando si tiene citas…'
              : hasAppointments
                ? `Tiene ${pendingDeleteAppointments} cita${pendingDeleteAppointments === 1 ? '' : 's'} registrada${pendingDeleteAppointments === 1 ? '' : 's'}. No se puede eliminar sin romper el historial: desactívalo en su lugar.`
                : 'No tiene citas registradas, así que no se pierde historial.'
          }
          confirmLabel="Eliminar"
          isDestructive
          isWorking={isDeleting}
          isConfirmDisabled={hasAppointments || pendingDeleteAppointments === null}
          onCancel={() => dispatch(cancelDelete())}
          onConfirm={() => void dispatch(removeBarber(barberBeingDeleted.id))}
        />
      )}
    </AdminShell>
  );
};

export default BarbersPage;
