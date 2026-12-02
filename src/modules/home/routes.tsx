import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

import { ROUTES } from 'modules/shared/constants/routes';

const HomePage = lazy(() => import('./pages/HomePage/HomePage'));

/** Portada: reparte hacia la reserva publica o hacia el panel del barbero. */
export const homeRoutes: RouteObject[] = [{ path: ROUTES.HOME, element: <HomePage /> }];
