import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

import { ROUTES } from 'modules/shared/constants/routes';

const DashboardPage = lazy(() => import('./pages/DashboardPage/DashboardPage'));

export const dashboardRoutes: RouteObject[] = [
  { path: ROUTES.ADMIN_DASHBOARD, element: <DashboardPage /> },
];
