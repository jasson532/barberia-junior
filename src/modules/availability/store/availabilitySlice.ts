import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { resolveErrorMessage } from 'modules/shared/constants/errorMessages';
import logger from 'modules/shared/services/logger/logger';
import * as service from 'modules/availability/services/availability.service';
import type {
  BarberSettings,
  NewBreakInput,
  NewTimeOffInput,
  RecurringBreak,
  TimeOff,
  WorkingDay,
} from 'modules/availability/types/availability.types';

interface AvailabilityState {
  workingDays: WorkingDay[];
  breaks: RecurringBreak[];
  timeOff: TimeOff[];
  settings: BarberSettings | null;
  isLoading: boolean;
  /** Id del elemento que se esta guardando o borrando, para el spinner local. */
  pendingId: string | null;
  isSaving: boolean;
  error: string | null;
  successMessage: string | null;
}

const initialState: AvailabilityState = {
  workingDays: [],
  breaks: [],
  timeOff: [],
  settings: null,
  isLoading: false,
  pendingId: null,
  isSaving: false,
  error: null,
  successMessage: null,
};

interface LoadedAvailability {
  workingDays: WorkingDay[];
  breaks: RecurringBreak[];
  timeOff: TimeOff[];
  settings: BarberSettings;
}

export const loadAvailability = createAsyncThunk<
  LoadedAvailability,
  string,
  { rejectValue: string }
>('availability/load', async (barberId, { rejectWithValue }) => {
  try {
    const [workingDays, breaks, timeOff, settings] = await Promise.all([
      service.fetchWorkingHours(barberId),
      service.fetchBreaks(barberId),
      service.fetchTimeOff(barberId),
      service.fetchBarberSettings(barberId),
    ]);

    return { workingDays, breaks, timeOff, settings };
  } catch (error) {
    logger.error('No se pudo cargar la disponibilidad', { error: String(error) });
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const saveWorkingDay = createAsyncThunk<
  WorkingDay,
  { barberId: string; day: WorkingDay },
  { rejectValue: string }
>('availability/saveWorkingDay', async ({ barberId, day }, { rejectWithValue }) => {
  try {
    await service.saveWorkingDay(barberId, day);
    return day;
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const createBreak = createAsyncThunk<
  RecurringBreak[],
  { barberId: string; input: NewBreakInput },
  { rejectValue: string }
>('availability/createBreak', async ({ barberId, input }, { rejectWithValue }) => {
  try {
    await service.addBreak(barberId, input);
    return await service.fetchBreaks(barberId);
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const deleteBreak = createAsyncThunk<string, string, { rejectValue: string }>(
  'availability/deleteBreak',
  async (breakId, { rejectWithValue }) => {
    try {
      await service.removeBreak(breakId);
      return breakId;
    } catch (error) {
      return rejectWithValue(resolveErrorMessage(error));
    }
  },
);

export const createTimeOff = createAsyncThunk<
  TimeOff[],
  { barberId: string; input: NewTimeOffInput },
  { rejectValue: string }
>('availability/createTimeOff', async ({ barberId, input }, { rejectWithValue }) => {
  try {
    await service.addTimeOff(barberId, input);
    return await service.fetchTimeOff(barberId);
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const deleteTimeOff = createAsyncThunk<string, string, { rejectValue: string }>(
  'availability/deleteTimeOff',
  async (timeOffId, { rejectWithValue }) => {
    try {
      await service.removeTimeOff(timeOffId);
      return timeOffId;
    } catch (error) {
      return rejectWithValue(resolveErrorMessage(error));
    }
  },
);

export const saveSettings = createAsyncThunk<
  BarberSettings,
  { barberId: string; settings: BarberSettings },
  { rejectValue: string }
>('availability/saveSettings', async ({ barberId, settings }, { rejectWithValue }) => {
  try {
    await service.saveBarberSettings(barberId, settings);
    return settings;
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

const availabilitySlice = createSlice({
  name: 'availability',
  initialState,
  reducers: {
    clearFeedback(state) {
      state.error = null;
      state.successMessage = null;
    },
    /** Edicion local del horario semanal; se persiste al pulsar guardar. */
    updateWorkingDayDraft(
      state,
      action: { payload: { weekday: number; changes: Partial<WorkingDay> } },
    ) {
      const target = state.workingDays.find((day) => day.weekday === action.payload.weekday);
      if (target) Object.assign(target, action.payload.changes);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadAvailability.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadAvailability.fulfilled, (state, action) => {
        state.isLoading = false;
        state.workingDays = action.payload.workingDays;
        state.breaks = action.payload.breaks;
        state.timeOff = action.payload.timeOff;
        state.settings = action.payload.settings;
      })
      .addCase(loadAvailability.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? null;
      })

      .addCase(saveWorkingDay.pending, (state, action) => {
        state.pendingId = `weekday-${action.meta.arg.day.weekday}`;
      })
      .addCase(saveWorkingDay.fulfilled, (state) => {
        state.pendingId = null;
        state.successMessage = 'Horario actualizado.';
      })
      .addCase(saveWorkingDay.rejected, (state, action) => {
        state.pendingId = null;
        state.error = action.payload ?? null;
      })

      .addCase(createBreak.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(createBreak.fulfilled, (state, action) => {
        state.isSaving = false;
        state.breaks = action.payload;
        state.successMessage = 'Bloqueo agregado.';
      })
      .addCase(createBreak.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload ?? null;
      })

      .addCase(deleteBreak.fulfilled, (state, action) => {
        state.breaks = state.breaks.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteBreak.rejected, (state, action) => {
        state.error = action.payload ?? null;
      })

      .addCase(createTimeOff.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(createTimeOff.fulfilled, (state, action) => {
        state.isSaving = false;
        state.timeOff = action.payload;
        state.successMessage = 'Excepción agregada.';
      })
      .addCase(createTimeOff.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload ?? null;
      })

      .addCase(deleteTimeOff.fulfilled, (state, action) => {
        state.timeOff = state.timeOff.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteTimeOff.rejected, (state, action) => {
        state.error = action.payload ?? null;
      })

      .addCase(saveSettings.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(saveSettings.fulfilled, (state, action) => {
        state.isSaving = false;
        state.settings = action.payload;
        state.successMessage = 'Ajustes guardados.';
      })
      .addCase(saveSettings.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload ?? null;
      });
  },
});

export const { clearFeedback, updateWorkingDayDraft } = availabilitySlice.actions;

interface WithAvailability {
  availability: AvailabilityState;
}

export const selectAvailability = (state: WithAvailability): AvailabilityState =>
  state.availability;

export default availabilitySlice.reducer;
