import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

import { ROUTES } from 'modules/shared/constants/routes';

const AgendaPage = lazy(() => import('./pages/AgendaPage/AgendaPage'));

/** Hijas de la ruta protegida /admin. */
export const agendaRoutes: RouteObject[] = [
  { path: ROUTES.ADMIN_AGENDA, element: <AgendaPage /> },
];
