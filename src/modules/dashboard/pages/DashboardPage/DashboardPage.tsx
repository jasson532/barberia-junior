import { useEffect } from 'react';

import { Spinner } from 'modules/shared/components/atoms';
import Panel from 'modules/shared/components/molecules/Panel/Panel';
import SegmentedControl from 'modules/shared/components/molecules/SegmentedControl/SegmentedControl';
import type { SegmentOption } from 'modules/shared/components/molecules/SegmentedControl/SegmentedControl';
import StatCard from 'modules/shared/components/molecules/StatCard/StatCard';
import AdminShell from 'modules/shared/components/templates/AdminShell/AdminShell';
import { useAdminSession } from 'modules/shared/hooks/useAdminSession';
import { useAppDispatch, useAppSelector } from 'modules/shared/store/hooks';
import { formatCurrency, formatNumber } from 'modules/shared/utils/formatters';
import EarningsChart from 'modules/dashboard/components/organisms/EarningsChart/EarningsChart';
import EarningsTable from 'modules/dashboard/components/organisms/EarningsTable/EarningsTable';
import {
  loadDashboard,
  selectDashboard,
  selectDeltas,
  setGranularity,
} from 'modules/dashboard/store/dashboardSlice';
import type { Granularity } from 'modules/dashboard/types/dashboard.types';

import './DashboardPage.scss';

const GRANULARITY_OPTIONS: readonly SegmentOption<Granularity>[] = [
  { value: 'semana', label: 'Semana' },
  { value: 'mes', label: 'Mes' },
  { value: 'anio', label: 'Año' },
];

const DashboardPage = () => {
  const dispatch = useAppDispatch();
  const { session, handleSignOut } = useAdminSession();

  const { granularity, data, isLoading, error } = useAppSelector(selectDashboard);
  const deltas = useAppSelector(selectDeltas);

  const scopedBarberId = session.isOwner ? null : session.barberId;

  useEffect(() => {
    void dispatch(loadDashboard({ barberId: scopedBarberId }));
  }, [dispatch, scopedBarberId, granularity]);

  return (
    <AdminShell
      title="Métricas"
      subtitle={session.isOwner ? 'Todos los barberos' : `Tus números, ${session.barberName}`}
      barberName={session.barberName}
      isOwner={session.isOwner}
      onSignOut={handleSignOut}
      actions={
        <SegmentedControl
          options={GRANULARITY_OPTIONS}
          value={granularity}
          ariaLabel="Periodo de comparación"
          onChange={(value) => dispatch(setGranularity(value))}
        />
      }
    >
      {error && (
        <p className="bj-dashboard__error" role="alert">
          {error}
        </p>
      )}

      {isLoading || !data || !deltas ? (
        <div className="bj-dashboard__loading">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="bj-dashboard">
          <div className="bj-dashboard__kpis">
            <StatCard
              label="Ingresos"
              value={formatCurrency(data.current.earnings)}
              delta={deltas.earnings}
              deltaCaption={`vs ${data.previousLabel.toLowerCase()}`}
              tone="gold"
            />
            <StatCard
              label="Citas atendidas"
              value={formatNumber(data.current.attended)}
              delta={deltas.attended}
              deltaCaption={`vs ${data.previousLabel.toLowerCase()}`}
            />
            <StatCard
              label="Ticket promedio"
              value={formatCurrency(Math.round(deltas.currentTicket))}
              delta={deltas.ticket}
              deltaCaption={`vs ${data.previousLabel.toLowerCase()}`}
            />
            <StatCard
              label="Canceladas"
              value={formatNumber(data.current.cancelled)}
              tone={data.current.cancelled > 0 ? 'danger' : 'default'}
            />
          </div>

          <Panel
            title="Ganancias comparadas"
            description={`${data.currentLabel} frente a ${data.previousLabel.toLowerCase()}. La distancia entre las líneas es la diferencia.`}
          >
            <EarningsChart
              buckets={data.buckets}
              currentLabel={data.currentLabel}
              previousLabel={data.previousLabel}
            />
          </Panel>

          <Panel
            title="Detalle de ganancias"
            description="Incluye el valor adicional cobrado en cada cita."
          >
            <EarningsTable
              buckets={data.buckets}
              currentLabel={data.currentLabel}
              previousLabel={data.previousLabel}
            />
          </Panel>
        </div>
      )}
    </AdminShell>
  );
};

export default DashboardPage;
