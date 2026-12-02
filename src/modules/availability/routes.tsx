import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

import { ROUTES } from 'modules/shared/constants/routes';

const AvailabilityPage = lazy(() => import('./pages/AvailabilityPage/AvailabilityPage'));

export const availabilityRoutes: RouteObject[] = [
  { path: ROUTES.ADMIN_AVAILABILITY, element: <AvailabilityPage /> },
];
