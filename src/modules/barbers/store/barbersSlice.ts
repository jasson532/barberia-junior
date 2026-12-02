import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import { resolveErrorMessage } from 'modules/shared/constants/errorMessages';
import logger from 'modules/shared/services/logger/logger';
import * as service from 'modules/barbers/services/barbers.service';
import type { BarberFormValues, ManagedBarber } from 'modules/barbers/types/barbers.types';

/** Qué está abierto en la hoja de formulario. */
type FormMode = { kind: 'closed' } | { kind: 'create' } | { kind: 'edit'; barberId: string };

interface BarbersState {
  barbers: ManagedBarber[];
  formMode: FormMode;
  /** Barbero en espera de confirmación de borrado. */
  pendingDeleteId: string | null;
  /** Citas que tiene el barbero que se quiere borrar; null mientras se consulta. */
  pendingDeleteAppointments: number | null;
  isLoading: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  error: string | null;
  successMessage: string | null;
}

const initialState: BarbersState = {
  barbers: [],
  formMode: { kind: 'closed' },
  pendingDeleteId: null,
  pendingDeleteAppointments: null,
  isLoading: false,
  isSaving: false,
  isDeleting: false,
  error: null,
  successMessage: null,
};

export const loadBarbers = createAsyncThunk<ManagedBarber[], void, { rejectValue: string }>(
  'barbers/load',
  async (_, { rejectWithValue }) => {
    try {
      return await service.fetchAllBarbers();
    } catch (error) {
      logger.error('No se pudieron cargar los barberos', { error: String(error) });
      return rejectWithValue(resolveErrorMessage(error));
    }
  },
);

export const addBarber = createAsyncThunk<
  ManagedBarber[],
  BarberFormValues,
  { rejectValue: string }
>('barbers/add', async (values, { rejectWithValue }) => {
  try {
    await service.createBarber(values);
    return await service.fetchAllBarbers();
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const editBarber = createAsyncThunk<
  ManagedBarber[],
  { barberId: string; values: BarberFormValues },
  { rejectValue: string }
>('barbers/edit', async ({ barberId, values }, { rejectWithValue }) => {
  try {
    await service.updateBarber(barberId, values);
    return await service.fetchAllBarbers();
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const toggleBarberActive = createAsyncThunk<
  { id: string; isActive: boolean },
  { id: string; isActive: boolean },
  { rejectValue: string }
>('barbers/toggleActive', async ({ id, isActive }, { rejectWithValue }) => {
  try {
    await service.setBarberActive(id, isActive);
    return { id, isActive };
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

/**
 * Abre la confirmación de borrado consultando antes cuántas citas tiene, para
 * poder advertir en lugar de dejar que falle la llave foránea.
 */
export const askDeleteBarber = createAsyncThunk<
  { barberId: string; appointments: number },
  string,
  { rejectValue: string }
>('barbers/askDelete', async (barberId, { rejectWithValue }) => {
  try {
    return { barberId, appointments: await service.countAppointments(barberId) };
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const removeBarber = createAsyncThunk<string, string, { rejectValue: string }>(
  'barbers/remove',
  async (barberId, { rejectWithValue }) => {
    try {
      await service.deleteBarber(barberId);
      return barberId;
    } catch (error) {
      logger.warn('Borrado de barbero rechazado', { error: String(error) });
      return rejectWithValue(resolveErrorMessage(error));
    }
  },
);

const barbersSlice = createSlice({
  name: 'barbers',
  initialState,
  reducers: {
    clearBarbersFeedback(state) {
      state.error = null;
      state.successMessage = null;
    },
    openCreateForm(state) {
      state.formMode = { kind: 'create' };
      state.error = null;
    },
    openEditForm(state, action: PayloadAction<string>) {
      state.formMode = { kind: 'edit', barberId: action.payload };
      state.error = null;
    },
    closeForm(state) {
      state.formMode = { kind: 'closed' };
    },
    cancelDelete(state) {
      state.pendingDeleteId = null;
      state.pendingDeleteAppointments = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadBarbers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadBarbers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.barbers = action.payload;
      })
      .addCase(loadBarbers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? null;
      })

      .addCase(addBarber.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(addBarber.fulfilled, (state, action) => {
        state.isSaving = false;
        state.barbers = action.payload;
        state.formMode = { kind: 'closed' };
        state.successMessage = 'Barbero creado con su horario base.';
      })
      .addCase(addBarber.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload ?? null;
      })

      .addCase(editBarber.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(editBarber.fulfilled, (state, action) => {
        state.isSaving = false;
        state.barbers = action.payload;
        state.formMode = { kind: 'closed' };
        state.successMessage = 'Datos actualizados.';
      })
      .addCase(editBarber.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload ?? null;
      })

      .addCase(toggleBarberActive.fulfilled, (state, action) => {
        const target = state.barbers.find((item) => item.id === action.payload.id);
        if (target) target.isActive = action.payload.isActive;
      })
      .addCase(toggleBarberActive.rejected, (state, action) => {
        state.error = action.payload ?? null;
      })

      .addCase(askDeleteBarber.pending, (state, action) => {
        state.pendingDeleteId = action.meta.arg;
        state.pendingDeleteAppointments = null;
        state.error = null;
      })
      .addCase(askDeleteBarber.fulfilled, (state, action) => {
        state.pendingDeleteId = action.payload.barberId;
        state.pendingDeleteAppointments = action.payload.appointments;
      })
      .addCase(askDeleteBarber.rejected, (state, action) => {
        state.pendingDeleteId = null;
        state.error = action.payload ?? null;
      })

      .addCase(removeBarber.pending, (state) => {
        state.isDeleting = true;
        state.error = null;
      })
      .addCase(removeBarber.fulfilled, (state, action) => {
        state.isDeleting = false;
        state.barbers = state.barbers.filter((item) => item.id !== action.payload);
        state.pendingDeleteId = null;
        state.pendingDeleteAppointments = null;
        state.successMessage = 'Barbero eliminado.';
      })
      .addCase(removeBarber.rejected, (state, action) => {
        state.isDeleting = false;
        state.pendingDeleteId = null;
        state.pendingDeleteAppointments = null;
        state.error = action.payload ?? null;
      });
  },
});

export const {
  cancelDelete,
  clearBarbersFeedback,
  closeForm,
  openCreateForm,
  openEditForm,
} = barbersSlice.actions;

interface WithBarbers {
  barbers: BarbersState;
}

export const selectBarbersState = (state: WithBarbers): BarbersState => state.barbers;

/** Barbero que el formulario está editando, o null si está creando o cerrado. */
export const selectBarberBeingEdited = createSelector(
  [selectBarbersState],
  ({ formMode, barbers }): ManagedBarber | null => {
    if (formMode.kind !== 'edit') return null;
    return barbers.find((item) => item.id === formMode.barberId) ?? null;
  },
);

export const selectBarberBeingDeleted = createSelector(
  [selectBarbersState],
  (state): ManagedBarber | null =>
    state.barbers.find((item) => item.id === state.pendingDeleteId) ?? null,
);

export default barbersSlice.reducer;
