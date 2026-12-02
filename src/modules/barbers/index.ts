export { default as barbersReducer } from './store/barbersSlice';
export {
  addBarber,
  askDeleteBarber,
  cancelDelete,
  clearBarbersFeedback,
  closeForm,
  editBarber,
  loadBarbers,
  openCreateForm,
  openEditForm,
  removeBarber,
  selectBarberBeingDeleted,
  selectBarberBeingEdited,
  selectBarbersState,
  toggleBarberActive,
} from './store/barbersSlice';

export { barbersRoutes } from './routes';

export type { BarberFormValues, ManagedBarber } from './types/barbers.types';
