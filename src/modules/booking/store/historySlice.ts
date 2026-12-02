import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { resolveErrorMessage } from 'modules/shared/constants/errorMessages';
import logger from 'modules/shared/services/logger/logger';
import { fetchAppointmentsByPhone } from 'modules/booking/services/booking.service';
import { forgetClient, submitBooking } from 'modules/booking/store/bookingSlice';
import type { MyAppointment } from 'modules/booking/types/booking.types';

interface HistoryState {
  /** Celular consultado. Puede no ser el del cliente guardado. */
  phone: string | null;
  appointments: MyAppointment[];
  /** true cuando ya se consultó, para distinguir "vacío" de "sin consultar". */
  hasQueried: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: HistoryState = {
  phone: null,
  appointments: [],
  hasQueried: false,
  isLoading: false,
  error: null,
};

/**
 * Trae el historial de un celular. Sin autenticación, por decisión de producto:
 * cualquiera que escriba el número ve esas citas.
 */
export const loadAppointmentsByPhone = createAsyncThunk<
  MyAppointment[],
  string,
  { rejectValue: string }
>('history/loadByPhone', async (phone, { rejectWithValue }) => {
  try {
    return await fetchAppointmentsByPhone(phone);
  } catch (error) {
    logger.error('No se pudo cargar el historial', { error: String(error) });
    return rejectWithValue(resolveErrorMessage(error));
  }
});

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    /** Vuelve al formulario para consultar otro número. */
    resetHistory() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      // Una reserva nueva invalida lo consultado: habría que pedirlo otra vez.
      .addCase(submitBooking.fulfilled, (state) => {
        state.appointments = [];
        state.hasQueried = false;
      })
      .addCase(forgetClient, () => initialState)

      .addCase(loadAppointmentsByPhone.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        state.phone = action.meta.arg;
      })
      .addCase(loadAppointmentsByPhone.fulfilled, (state, action) => {
        state.isLoading = false;
        state.hasQueried = true;
        state.appointments = action.payload;
      })
      .addCase(loadAppointmentsByPhone.rejected, (state, action) => {
        state.isLoading = false;
        state.hasQueried = true;
        state.appointments = [];
        state.error = action.payload ?? null;
      });
  },
});

export const { resetHistory } = historySlice.actions;

interface WithHistory {
  bookingHistory: HistoryState;
}

export const selectHistory = (state: WithHistory): HistoryState => state.bookingHistory;

/** Nombre registrado para el número consultado, si devolvió citas. */
export const selectQueriedClientName = (state: WithHistory): string | null =>
  state.bookingHistory.appointments[0]?.clientName ?? null;

/**
 * Las citas tal como llegan: registradas primero y, dentro de cada bloque, por
 * fecha de cita descendente. No se reordenan aquí a propósito, porque dos
 * criterios de orden en sitios distintos acaban discrepando.
 */
export const selectAppointments = (state: WithHistory): MyAppointment[] =>
  state.bookingHistory.appointments;

export default historySlice.reducer;
