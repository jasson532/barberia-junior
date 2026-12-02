import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import { resolveErrorMessage } from 'modules/shared/constants/errorMessages';
import logger from 'modules/shared/services/logger/logger';
import type { AppointmentStatus } from 'modules/shared/types/database.types';
import * as agendaService from 'modules/agenda/services/agenda.service';
import type {
  AgendaFilters,
  Appointment,
  AppointmentDayGroup,
  RangePreset,
} from 'modules/agenda/types/agenda.types';

interface AgendaState {
  appointments: Appointment[];
  filters: AgendaFilters;
  /** Cita cuyo valor adicional se esta editando. */
  editingId: string | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

const initialState: AgendaState = {
  appointments: [],
  filters: { preset: 'hoy', status: null },
  editingId: null,
  isLoading: false,
  isSaving: false,
  error: null,
};

export const loadAppointments = createAsyncThunk<
  Appointment[],
  { barberId: string | null },
  { state: { agenda: AgendaState }; rejectValue: string }
>('agenda/load', async ({ barberId }, { getState, rejectWithValue }) => {
  const { preset, status } = getState().agenda.filters;

  try {
    // Pone al dia los estados vencidos antes de leer, para no mostrar una cita
    // pasada como 'registrada'.
    await agendaService.syncPastAppointments();

    const { from, to } = agendaService.resolveRange(preset);
    return await agendaService.fetchAppointments({ barberId, from, to, status });
  } catch (error) {
    logger.error('No se pudieron cargar las citas', { error: String(error) });
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const changeStatus = createAsyncThunk<
  { id: string; status: AppointmentStatus },
  { id: string; status: AppointmentStatus },
  { rejectValue: string }
>('agenda/changeStatus', async ({ id, status }, { rejectWithValue }) => {
  try {
    await agendaService.updateStatus(id, status);
    return { id, status };
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const saveExtra = createAsyncThunk<
  { id: string; extraAmount: number; extraNote: string | null },
  { id: string; extraAmount: number; extraNote: string | null },
  { rejectValue: string }
>('agenda/saveExtra', async ({ id, extraAmount, extraNote }, { rejectWithValue }) => {
  try {
    await agendaService.updateExtra(id, extraAmount, extraNote);
    return { id, extraAmount, extraNote };
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

const agendaSlice = createSlice({
  name: 'agenda',
  initialState,
  reducers: {
    setRangePreset(state, action: PayloadAction<RangePreset>) {
      state.filters.preset = action.payload;
    },
    setStatusFilter(state, action: PayloadAction<AppointmentStatus | null>) {
      state.filters.status = action.payload;
    },
    startEditingExtra(state, action: PayloadAction<string>) {
      state.editingId = action.payload;
      state.error = null;
    },
    stopEditingExtra(state) {
      state.editingId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadAppointments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadAppointments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.appointments = action.payload;
      })
      .addCase(loadAppointments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? null;
      })

      // Las mutaciones parchean la fila en memoria: evita recargar la lista
      // completa por un cambio de estado.
      .addCase(changeStatus.fulfilled, (state, action) => {
        const target = state.appointments.find((item) => item.id === action.payload.id);
        if (target) target.status = action.payload.status;
      })
      .addCase(changeStatus.rejected, (state, action) => {
        state.error = action.payload ?? null;
      })

      .addCase(saveExtra.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(saveExtra.fulfilled, (state, action) => {
        state.isSaving = false;
        state.editingId = null;

        const target = state.appointments.find((item) => item.id === action.payload.id);
        if (target) {
          target.extraAmount = action.payload.extraAmount;
          target.extraNote = action.payload.extraNote;
          target.totalAmount = target.basePrice + action.payload.extraAmount;
        }
      })
      .addCase(saveExtra.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload ?? null;
      });
  },
});

export const { setRangePreset, setStatusFilter, startEditingExtra, stopEditingExtra } =
  agendaSlice.actions;

interface WithAgenda {
  agenda: AgendaState;
}

export const selectAgendaState = (state: WithAgenda): AgendaState => state.agenda;
export const selectAppointments = (state: WithAgenda): Appointment[] => state.agenda.appointments;
export const selectAgendaFilters = (state: WithAgenda): AgendaFilters => state.agenda.filters;

export const selectAppointmentGroups = createSelector(
  [selectAppointments],
  (appointments): AppointmentDayGroup[] => agendaService.groupByDay(appointments),
);

export const selectEditingAppointment = createSelector(
  [selectAppointments, (state: WithAgenda) => state.agenda.editingId],
  (appointments, editingId): Appointment | null =>
    appointments.find((item) => item.id === editingId) ?? null,
);

/** Resumen del rango visible, para la cabecera de la agenda. */
export const selectAgendaSummary = createSelector([selectAppointments], (appointments) => ({
  total: appointments.length,
  attended: appointments.filter((item) => item.status === 'atendida').length,
  cancelled: appointments.filter((item) => item.status === 'cancelada').length,
  earnings: appointments
    .filter((item) => item.status === 'atendida')
    .reduce((sum, item) => sum + item.totalAmount, 0),
}));

export default agendaSlice.reducer;
