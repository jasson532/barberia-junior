export { default as bookingReducer } from './store/bookingSlice';
export { default as bookingHistoryReducer } from './store/historySlice';
export {
  loadAppointmentsByPhone,
  resetHistory,
  selectAppointments,
  selectHistory,
  selectQueriedClientName,
} from './store/historySlice';
export {
  applyWhatsAppIdentity,
  clearError,
  forgetClient,
  identifyClient,
  loadBookingEntry,
  loadDaySlots,
  loadOpenDays,
  resetBooking,
  selectActiveBarber,
  selectBarber,
  selectBarbers,
  selectBookingState,
  selectClient,
  selectConfirmation,
  selectCurrentStep,
  selectDay,
  selectDraft,
  selectOpenDays,
  selectPrefill,
  selectSelectedSlot,
  selectSlot,
  selectSlotGroups,
  submitBooking,
} from './store/bookingSlice';

// Las paginas NO se exportan aqui: las carga `routes.tsx` con lazy() y un
// import estatico en este barrel anularia la division de codigo.
export { bookingRoutes } from './routes';

export type {
  Barber,
  BookingConfirmation,
  BookingStep,
  BusinessInfo,
  ClientIdentity,
  MyAppointment,
  OpenDay,
  Slot,
} from './types/booking.types';
