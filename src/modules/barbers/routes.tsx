import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

import { ROUTES } from 'modules/shared/constants/routes';

const BarbersPage = lazy(() => import('./pages/BarbersPage/BarbersPage'));

export const barbersRoutes: RouteObject[] = [
  { path: ROUTES.ADMIN_BARBERS, element: <BarbersPage /> },
];
