import { configureStore } from '@reduxjs/toolkit';

import { agendaReducer } from 'modules/agenda';
import { availabilityReducer } from 'modules/availability';
import { barbersReducer } from 'modules/barbers';
import { bookingHistoryReducer, bookingReducer } from 'modules/booking';
import { dashboardReducer } from 'modules/dashboard';

import sessionReducer from './slices/sessionSlice';
import uiReducer from './slices/uiSlice';

/**
 * Store global. Unico punto de la app que conoce los reducers de todos los
 * modulos; cada modulo solo expone el suyo por su barrel.
 */
export const store = configureStore({
  reducer: {
    ui: uiReducer,
    session: sessionReducer,
    booking: bookingReducer,
    bookingHistory: bookingHistoryReducer,
    agenda: agendaReducer,
    availability: availabilityReducer,
    dashboard: dashboardReducer,
    barbers: barbersReducer,
  },
  /**
   * Explicito a proposito. Por defecto Redux Toolkit mira
   * `process.env.NODE_ENV`, que en el navegador no existe de forma nativa y
   * depende de que el empaquetador lo sustituya. `import.meta.env.DEV` es la
   * bandera propia de Vite y no deja lugar a dudas.
   */
  devTools: import.meta.env.DEV,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

/**
 * Atajo de depuracion solo en desarrollo: permite inspeccionar el estado desde
 * la consola sin la extension de Redux, con `__BJ_STORE__.getState()`.
 * No se incluye en el build de produccion.
 */
if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__BJ_STORE__ = store;
}
