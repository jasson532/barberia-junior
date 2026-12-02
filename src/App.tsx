import { Suspense } from 'react';
import { Navigate, useRoutes } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';

import { Spinner } from 'modules/shared/components/atoms';
import ErrorBoundary from 'modules/shared/components/organisms/ErrorBoundary/ErrorBoundary';
import NotFoundPage from 'modules/shared/components/organisms/NotFoundPage/NotFoundPage';
import SetupNotice from 'modules/shared/components/organisms/SetupNotice/SetupNotice';
import ToastStack from 'modules/shared/components/organisms/ToastStack/ToastStack';
import { ROUTES } from 'modules/shared/constants/routes';
import appConfig from 'modules/shared/services/config/appConfig';
import { agendaRoutes } from 'modules/agenda';
import { ProtectedRoute, authRoutes } from 'modules/auth';
import { availabilityRoutes } from 'modules/availability';
import { barbersRoutes } from 'modules/barbers';
import { bookingRoutes } from 'modules/booking';
import { dashboardRoutes } from 'modules/dashboard';
import { homeRoutes } from 'modules/home';

/**
 * Cada modulo define sus rutas; aqui solo se componen. Todo lo del panel cuelga
 * de /admin detras de ProtectedRoute, que inyecta la sesion por contexto.
 */
const routes: RouteObject[] = [
  ...homeRoutes,
  ...bookingRoutes,
  ...authRoutes,
  {
    path: '/admin',
    element: <ProtectedRoute />,
    children: [
      { index: true, element: <Navigate to={ROUTES.ADMIN_AGENDA} replace /> },
      ...agendaRoutes,
      ...availabilityRoutes,
      ...dashboardRoutes,
      ...barbersRoutes,
    ],
  },
  { path: '*', element: <NotFoundPage /> },
];

const RouteFallback = () => (
  <div style={{ display: 'grid', placeItems: 'center', minHeight: '100dvh' }}>
    <Spinner size="lg" />
  </div>
);

const App = () => {
  const element = useRoutes(routes);

  if (!appConfig.isSupabaseConfigured) return <SetupNotice />;

  return (
    <ErrorBoundary>
      <Suspense fallback={<RouteFallback />}>{element}</Suspense>
      <ToastStack />
    </ErrorBoundary>
  );
};

export default App;
