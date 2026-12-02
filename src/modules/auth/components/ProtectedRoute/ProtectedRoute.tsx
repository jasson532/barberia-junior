import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { Spinner } from 'modules/shared/components/atoms';
import { ROUTES } from 'modules/shared/constants/routes';
import { useAppDispatch, useAppSelector } from 'modules/shared/store/hooks';
import {
  restoreSession,
  selectAuthStatus,
  selectSession,
} from 'modules/shared/store/slices/sessionSlice';

/**
 * Puerta del panel. Intenta recuperar la sesion guardada antes de decidir, para
 * que recargar una pagina del admin no devuelva al login.
 */
const ProtectedRoute = () => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const status = useAppSelector(selectAuthStatus);
  const session = useAppSelector(selectSession);

  useEffect(() => {
    if (status === 'idle') void dispatch(restoreSession());
  }, [status, dispatch]);

  if (status === 'idle' || status === 'checking') {
    return (
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '100dvh' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to={ROUTES.ADMIN_LOGIN} replace state={{ from: location.pathname }} />;
  }

  return <Outlet context={session} />;
};

export default ProtectedRoute;
