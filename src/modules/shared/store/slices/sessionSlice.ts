import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { resolveErrorMessage } from 'modules/shared/constants/errorMessages';
import * as authService from 'modules/shared/services/auth/authService';
import logger from 'modules/shared/services/logger/logger';
import type { AdminSession, AuthStatus, Credentials } from 'modules/shared/types/session.types';

interface SessionState {
  status: AuthStatus;
  session: AdminSession | null;
  isSigningIn: boolean;
  error: string | null;
}

const initialState: SessionState = {
  status: 'idle',
  session: null,
  isSigningIn: false,
  error: null,
};

export const restoreSession = createAsyncThunk<AdminSession | null, void, { rejectValue: string }>(
  'session/restore',
  async (_, { rejectWithValue }) => {
    try {
      return await authService.restoreSession();
    } catch (error) {
      logger.warn('No se pudo restaurar la sesion', { error: String(error) });
      return rejectWithValue(resolveErrorMessage(error));
    }
  },
);

export const signIn = createAsyncThunk<AdminSession, Credentials, { rejectValue: string }>(
  'session/signIn',
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.signIn(credentials);
    } catch (error) {
      return rejectWithValue(resolveErrorMessage(error));
    }
  },
);

export const signOut = createAsyncThunk<void, void>('session/signOut', async () => {
  await authService.signOut();
});

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    clearSessionError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.status = 'checking';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.session = action.payload;
        state.status = action.payload ? 'authenticated' : 'unauthenticated';
      })
      .addCase(restoreSession.rejected, (state) => {
        state.session = null;
        state.status = 'unauthenticated';
      })

      .addCase(signIn.pending, (state) => {
        state.isSigningIn = true;
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.isSigningIn = false;
        state.session = action.payload;
        state.status = 'authenticated';
      })
      .addCase(signIn.rejected, (state, action) => {
        state.isSigningIn = false;
        state.error = action.payload ?? null;
      })

      .addCase(signOut.fulfilled, (state) => {
        state.session = null;
        state.status = 'unauthenticated';
      });
  },
});

export const { clearSessionError } = sessionSlice.actions;

interface WithSession {
  session: SessionState;
}

export const selectAuthStatus = (state: WithSession): AuthStatus => state.session.status;
export const selectSession = (state: WithSession): AdminSession | null => state.session.session;
export const selectIsSigningIn = (state: WithSession): boolean => state.session.isSigningIn;
export const selectSessionError = (state: WithSession): string | null => state.session.error;

/**
 * Barbero cuya agenda se esta administrando. Hoy es siempre el propio; cuando
 * el dueño pueda cambiar de barbero bastara con ampliar este selector.
 */
export const selectManagedBarberId = (state: WithSession): string | null =>
  state.session.session?.barberId ?? null;

export default sessionSlice.reducer;
