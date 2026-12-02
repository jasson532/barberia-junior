import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

import { ROUTES } from 'modules/shared/constants/routes';

const BookingPage = lazy(() => import('./pages/BookingPage/BookingPage'));
const BookingConfirmedPage = lazy(
  () => import('./pages/BookingConfirmedPage/BookingConfirmedPage'),
);
const MyAppointmentsPage = lazy(() => import('./pages/MyAppointmentsPage/MyAppointmentsPage'));

/** Rutas publicas del flujo de reserva. La portada vive en modules/home. */
export const bookingRoutes: RouteObject[] = [
  { path: ROUTES.BOOKING, element: <BookingPage /> },
  { path: `${ROUTES.BOOKING_CONFIRMED}/:appointmentId`, element: <BookingConfirmedPage /> },
  { path: ROUTES.MY_APPOINTMENTS, element: <MyAppointmentsPage /> },
];
