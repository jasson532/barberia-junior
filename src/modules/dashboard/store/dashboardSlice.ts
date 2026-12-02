import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import { resolveErrorMessage } from 'modules/shared/constants/errorMessages';
import logger from 'modules/shared/services/logger/logger';
import { percentDelta } from 'modules/shared/utils/formatters';
import { fetchDashboardData } from 'modules/dashboard/services/dashboard.service';
import type { DashboardData, Granularity } from 'modules/dashboard/types/dashboard.types';

interface DashboardState {
  granularity: Granularity;
  data: DashboardData | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  granularity: 'semana',
  data: null,
  isLoading: false,
  error: null,
};

export const loadDashboard = createAsyncThunk<
  DashboardData,
  { barberId: string | null },
  { state: { dashboard: DashboardState }; rejectValue: string }
>('dashboard/load', async ({ barberId }, { getState, rejectWithValue }) => {
  try {
    return await fetchDashboardData({
      barberId,
      granularity: getState().dashboard.granularity,
    });
  } catch (error) {
    logger.error('No se pudieron cargar las metricas', { error: String(error) });
    return rejectWithValue(resolveErrorMessage(error));
  }
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setGranularity(state, action: PayloadAction<Granularity>) {
      state.granularity = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadDashboard.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadDashboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.data = action.payload;
      })
      .addCase(loadDashboard.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? null;
      });
  },
});

export const { setGranularity } = dashboardSlice.actions;

interface WithDashboard {
  dashboard: DashboardState;
}

export const selectDashboard = (state: WithDashboard): DashboardState => state.dashboard;

/** Variacion porcentual de cada metrica frente al periodo anterior. */
export const selectDeltas = createSelector([selectDashboard], ({ data }) => {
  if (!data) return null;

  const currentTicket = data.current.attended > 0 ? data.current.earnings / data.current.attended : 0;
  const previousTicket =
    data.previous.attended > 0 ? data.previous.earnings / data.previous.attended : 0;

  return {
    earnings: percentDelta(data.current.earnings, data.previous.earnings),
    attended: percentDelta(data.current.attended, data.previous.attended),
    ticket: percentDelta(currentTicket, previousTicket),
    currentTicket,
  };
});

export default dashboardSlice.reducer;
