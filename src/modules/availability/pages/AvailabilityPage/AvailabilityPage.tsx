import { useEffect } from 'react';

import { Spinner } from 'modules/shared/components/atoms';
import AdminShell from 'modules/shared/components/templates/AdminShell/AdminShell';
import { useAdminSession } from 'modules/shared/hooks/useAdminSession';
import { useAppDispatch, useAppSelector } from 'modules/shared/store/hooks';
import BreaksManager from 'modules/availability/components/organisms/BreaksManager/BreaksManager';
import SlotSettings from 'modules/availability/components/organisms/SlotSettings/SlotSettings';
import TimeOffManager from 'modules/availability/components/organisms/TimeOffManager/TimeOffManager';
import WeeklySchedule from 'modules/availability/components/organisms/WeeklySchedule/WeeklySchedule';
import {
  clearFeedback,
  createBreak,
  createTimeOff,
  deleteBreak,
  deleteTimeOff,
  loadAvailability,
  saveSettings,
  saveWorkingDay,
  selectAvailability,
  updateWorkingDayDraft,
} from 'modules/availability/store/availabilitySlice';

import './AvailabilityPage.scss';

const AvailabilityPage = () => {
  const dispatch = useAppDispatch();
  const { session, handleSignOut } = useAdminSession();

  const {
    workingDays,
    breaks,
    timeOff,
    settings,
    isLoading,
    isSaving,
    pendingId,
    error,
    successMessage,
  } = useAppSelector(selectAvailability);

  const barberId = session.barberId;

  useEffect(() => {
    void dispatch(loadAvailability(barberId));
  }, [dispatch, barberId]);

  // Los avisos de exito se retiran solos; no ensucian la pantalla.
  useEffect(() => {
    if (!successMessage) return;
    const timer = window.setTimeout(() => dispatch(clearFeedback()), 2500);
    return () => window.clearTimeout(timer);
  }, [successMessage, dispatch]);

  return (
    <AdminShell
      title="Horarios"
      subtitle="Configura cuándo estás disponible"
      barberName={session.barberName}
      isOwner={session.isOwner}
      onSignOut={handleSignOut}
    >
      {isLoading || !settings ? (
        <div className="bj-availability__loading">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="bj-availability">
          {error && (
            <p className="bj-availability__feedback bj-availability__feedback--error" role="alert">
              {error}
            </p>
          )}
          {successMessage && (
            <p className="bj-availability__feedback bj-availability__feedback--ok" role="status">
              {successMessage}
            </p>
          )}

          <SlotSettings
            key={`${settings.slotMinutes}-${settings.basePrice}`}
            settings={settings}
            isSaving={isSaving}
            onSave={(next) => void dispatch(saveSettings({ barberId, settings: next }))}
          />

          <WeeklySchedule
            days={workingDays}
            pendingId={pendingId}
            onChange={(weekday, changes) => dispatch(updateWorkingDayDraft({ weekday, changes }))}
            onSave={(day) => void dispatch(saveWorkingDay({ barberId, day }))}
          />

          <BreaksManager
            breaks={breaks}
            isSaving={isSaving}
            onAdd={(input) => void dispatch(createBreak({ barberId, input }))}
            onRemove={(breakId) => void dispatch(deleteBreak(breakId))}
          />

          <TimeOffManager
            timeOff={timeOff}
            isSaving={isSaving}
            onAdd={(input) => void dispatch(createTimeOff({ barberId, input }))}
            onRemove={(timeOffId) => void dispatch(deleteTimeOff(timeOffId))}
          />
        </div>
      )}
    </AdminShell>
  );
};

export default AvailabilityPage;
