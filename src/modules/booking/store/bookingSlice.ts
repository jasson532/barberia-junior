import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import { resolveErrorMessage } from 'modules/shared/constants/errorMessages';
import logger from 'modules/shared/services/logger/logger';
import { addDays, businessToday } from 'modules/shared/utils/datetime';
import {
  createBooking,
  fetchBarbers,
  fetchBusinessInfo,
  fetchDaySlots,
  fetchOpenDays,
  groupSlotsByPeriod,
} from 'modules/booking/services/booking.service';
import {
  clearClientIdentity,
  loadClientIdentity,
  saveClientIdentity,
} from 'modules/booking/services/clientIdentity.service';
import type {
  Barber,
  BookingConfirmation,
  BookingDraft,
  BookingStep,
  BusinessInfo,
  ClientIdentity,
  OpenDay,
  Slot,
} from 'modules/booking/types/booking.types';

interface BookingState {
  business: BusinessInfo | null;
  barbers: Barber[];
  openDays: OpenDay[];
  slots: Slot[];
  draft: BookingDraft;
  /** Quién reserva. Se recupera del dispositivo al abrir la app. */
  client: ClientIdentity | null;
  /** Datos que el enlace de WhatsApp trajo prellenados, aún sin confirmar. */
  prefill: ClientIdentity | null;
  confirmation: BookingConfirmation | null;
  loadingEntry: boolean;
  loadingDays: boolean;
  loadingSlots: boolean;
  isSubmitting: boolean;
  error: string | null;
}

const emptyDraft: BookingDraft = {
  barberId: null,
  date: null,
  slotStart: null,
};

const initialState: BookingState = {
  business: null,
  barbers: [],
  openDays: [],
  slots: [],
  draft: emptyDraft,
  // Si el cliente ya reservó en este dispositivo, entra reconocido.
  client: loadClientIdentity(),
  prefill: null,
  confirmation: null,
  loadingEntry: false,
  loadingDays: false,
  loadingSlots: false,
  isSubmitting: false,
  error: null,
};

/** Carga el negocio y los barberos activos. Primera pantalla del flujo. */
export const loadBookingEntry = createAsyncThunk<
  { business: BusinessInfo; barbers: Barber[] },
  void,
  { rejectValue: string }
>('booking/loadEntry', async (_, { rejectWithValue }) => {
  try {
    const [business, barbers] = await Promise.all([fetchBusinessInfo(), fetchBarbers()]);
    return { business, barbers };
  } catch (error) {
    logger.error('No se pudo cargar la informacion de reserva', { error: String(error) });
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const loadOpenDays = createAsyncThunk<
  OpenDay[],
  { barberId: string; horizonDays: number },
  { rejectValue: string }
>('booking/loadOpenDays', async ({ barberId, horizonDays }, { rejectWithValue }) => {
  try {
    const from = businessToday();
    return await fetchOpenDays(barberId, from, addDays(from, horizonDays - 1));
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const loadDaySlots = createAsyncThunk<
  Slot[],
  { barberId: string; date: string },
  { rejectValue: string }
>('booking/loadDaySlots', async ({ barberId, date }, { rejectWithValue }) => {
  try {
    return await fetchDaySlots(barberId, date);
  } catch (error) {
    return rejectWithValue(resolveErrorMessage(error));
  }
});

export const submitBooking = createAsyncThunk<
  BookingConfirmation,
  void,
  { state: { booking: BookingState }; rejectValue: string }
>('booking/submit', async (_, { getState, rejectWithValue }) => {
  const { draft, client } = getState().booking;

  if (!client) return rejectWithValue('Falta registrar tus datos.');
  if (!draft.barberId || !draft.slotStart) {
    return rejectWithValue('Falta elegir barbero y hora.');
  }

  try {
    // El nombre y el celular viajan en cada reserva: `create_booking` los
    // revalida y hace el upsert sobre `clients`. Lo guardado en el dispositivo
    // es comodidad, nunca la fuente de verdad.
    return await createBooking({
      barberId: draft.barberId,
      slotStart: draft.slotStart,
      clientName: client.fullName,
      clientPhone: client.phone,
    });
  } catch (error) {
    logger.warn('Reserva rechazada', { error: String(error) });
    return rejectWithValue(resolveErrorMessage(error));
  }
});

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    selectBarber(state, action: PayloadAction<string>) {
      if (state.draft.barberId === action.payload) return;
      state.draft.barberId = action.payload;
      // Cambiar de barbero invalida dia y hora: cada agenda es distinta.
      state.draft.date = null;
      state.draft.slotStart = null;
      state.openDays = [];
      state.slots = [];
      state.error = null;
    },
    selectDay(state, action: PayloadAction<string>) {
      state.draft.date = action.payload;
      state.draft.slotStart = null;
      state.slots = [];
      state.error = null;
    },
    selectSlot(state, action: PayloadAction<string>) {
      state.draft.slotStart = action.payload;
      state.error = null;
    },

    /** Registra al cliente y lo recuerda en este dispositivo. */
    identifyClient(state, action: PayloadAction<ClientIdentity>) {
      state.client = action.payload;
      state.prefill = null;
      state.error = null;
      saveClientIdentity(action.payload);
    },

    /** Para cuando otra persona usa el mismo teléfono. */
    forgetClient(state) {
      state.client = null;
      state.draft = emptyDraft;
      state.openDays = [];
      state.slots = [];
      state.error = null;
      clearClientIdentity();
    },

    /** Datos que trae el enlace de WhatsApp. Rellenan el formulario, no lo saltan. */
    applyWhatsAppIdentity(state, action: PayloadAction<{ phone: string; name?: string }>) {
      state.prefill = {
        phone: action.payload.phone,
        fullName: action.payload.name ?? '',
      };
    },

    clearError(state) {
      state.error = null;
    },

    /** Vuelve al inicio del flujo conservando al cliente ya registrado. */
    resetBooking(state) {
      return { ...initialState, client: state.client, business: state.business, barbers: state.barbers };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadBookingEntry.pending, (state) => {
        state.loadingEntry = true;
        state.error = null;
      })
      .addCase(loadBookingEntry.fulfilled, (state, action) => {
        state.loadingEntry = false;
        state.business = action.payload.business;
        state.barbers = action.payload.barbers;
        /* La preseleccion cuando hay un solo barbero NO se hace aqui: esta
           accion ocurre una vez y `forgetClient` vacia el borrador despues,
           con lo que el barbero quedaba en null para siempre y la agenda no se
           pintaba. La regla vive en la pagina, que la reaplica siempre. */
      })
      .addCase(loadBookingEntry.rejected, (state, action) => {
        state.loadingEntry = false;
        state.error = action.payload ?? null;
      })

      .addCase(loadOpenDays.pending, (state) => {
        state.loadingDays = true;
      })
      .addCase(loadOpenDays.fulfilled, (state, action) => {
        state.loadingDays = false;
        state.openDays = action.payload;

        // Preselecciona el primer dia con cupo para que el usuario vea horas ya.
        if (!state.draft.date) {
          state.draft.date = action.payload.find((day) => day.freeSlots > 0)?.date ?? null;
        }
      })
      .addCase(loadOpenDays.rejected, (state, action) => {
        state.loadingDays = false;
        state.error = action.payload ?? null;
      })

      .addCase(loadDaySlots.pending, (state) => {
        state.loadingSlots = true;
      })
      .addCase(loadDaySlots.fulfilled, (state, action) => {
        state.loadingSlots = false;
        state.slots = action.payload;
      })
      .addCase(loadDaySlots.rejected, (state, action) => {
        state.loadingSlots = false;
        state.error = action.payload ?? null;
      })

      .addCase(submitBooking.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(submitBooking.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.confirmation = action.payload;
      })
      .addCase(submitBooking.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload ?? null;
      });
  },
});

export const {
  applyWhatsAppIdentity,
  clearError,
  forgetClient,
  identifyClient,
  resetBooking,
  selectBarber,
  selectDay,
  selectSlot,
} = bookingSlice.actions;

/* --- Selectores ------------------------------------------------------------ */

interface WithBooking {
  booking: BookingState;
}

export const selectBookingState = (state: WithBooking): BookingState => state.booking;
export const selectBarbers = (state: WithBooking): Barber[] => state.booking.barbers;
export const selectOpenDays = (state: WithBooking): OpenDay[] => state.booking.openDays;
export const selectDraft = (state: WithBooking): BookingDraft => state.booking.draft;
export const selectClient = (state: WithBooking): ClientIdentity | null => state.booking.client;
export const selectPrefill = (state: WithBooking): ClientIdentity | null => state.booking.prefill;
export const selectConfirmation = (state: WithBooking): BookingConfirmation | null =>
  state.booking.confirmation;

export const selectActiveBarber = createSelector(
  [selectBarbers, selectDraft],
  (barbers, draft): Barber | null => barbers.find((barber) => barber.id === draft.barberId) ?? null,
);

export const selectSlotGroups = createSelector(
  [(state: WithBooking) => state.booking.slots],
  (slots) => groupSlotsByPeriod(slots),
);

export const selectSelectedSlot = createSelector(
  [(state: WithBooking) => state.booking.slots, selectDraft],
  (slots, draft): Slot | null => slots.find((slot) => slot.startsAt === draft.slotStart) ?? null,
);

/** Paso actual del flujo, derivado del estado. Nada de estado duplicado. */
export const selectCurrentStep = createSelector(
  [selectDraft, selectBarbers, selectClient],
  (draft, barbers, client): BookingStep => {
    if (!client) return 'identity';
    if (!draft.barberId && barbers.length > 1) return 'barber';
    if (!draft.date) return 'day';
    if (!draft.slotStart) return 'slot';
    return 'confirm';
  },
);

export default bookingSlice.reducer;
