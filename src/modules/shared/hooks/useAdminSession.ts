import { useOutletContext } from 'react-router-dom';

import { useAppDispatch } from 'modules/shared/store/hooks';
import { signOut } from 'modules/shared/store/slices/sessionSlice';
import type { AdminSession } from 'modules/shared/types/session.types';

interface AdminSessionAccess {
  session: AdminSession;
  handleSignOut: () => void;
}

/**
 * Sesion del barbero dentro del panel. La ruta protegida la inyecta por el
 * contexto del Outlet, asi que aqui nunca es nula y las paginas no necesitan
 * comprobarlo.
 */
export const useAdminSession = (): AdminSessionAccess => {
  const dispatch = useAppDispatch();
  const session = useOutletContext<AdminSession>();

  return {
    session,
    handleSignOut: () => void dispatch(signOut()),
  };
};
