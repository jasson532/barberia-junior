import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

import { ROUTES } from 'modules/shared/constants/routes';

const LoginPage = lazy(() => import('./pages/LoginPage/LoginPage'));

export const authRoutes: RouteObject[] = [
  { path: ROUTES.ADMIN_LOGIN, element: <LoginPage /> },
];
