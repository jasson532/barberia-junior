import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { Button, TextField } from 'modules/shared/components/atoms';
import LogoLink from 'modules/shared/components/molecules/LogoLink/LogoLink';
import { ROUTES } from 'modules/shared/constants/routes';
import { useAppDispatch, useAppSelector } from 'modules/shared/store/hooks';
import {
  restoreSession,
  selectAuthStatus,
  selectIsSigningIn,
  selectSession,
  selectSessionError,
  signIn,
} from 'modules/shared/store/slices/sessionSlice';

import './LoginPage.scss';

interface LocationState {
  from?: string;
}

const LoginPage = () => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const status = useAppSelector(selectAuthStatus);
  const session = useAppSelector(selectSession);
  const isSigningIn = useAppSelector(selectIsSigningIn);
  const error = useAppSelector(selectSessionError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (status === 'idle') void dispatch(restoreSession());
  }, [status, dispatch]);

  if (session) {
    const target = (location.state as LocationState | null)?.from ?? ROUTES.ADMIN_AGENDA;
    return <Navigate to={target} replace />;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void dispatch(signIn({ email: email.trim(), password }));
  };

  return (
    <div className="bj-login">
      <form className="bj-login__card" onSubmit={handleSubmit}>
        <LogoLink size="lg" />

        <div className="bj-login__intro">
          <h1 className="bj-login__title">Panel del barbero</h1>
          <p className="bj-login__text">Entra para ver tu agenda y tus métricas.</p>
        </div>

        <TextField
          label="Correo"
          type="email"
          placeholder="tu@correo.com"
          value={email}
          autoComplete="username"
          enterKeyHint="next"
          required
          onChange={(event) => setEmail(event.target.value)}
        />

        <TextField
          label="Contraseña"
          type="password"
          placeholder="••••••••"
          value={password}
          autoComplete="current-password"
          enterKeyHint="done"
          required
          onChange={(event) => setPassword(event.target.value)}
        />

        {error && (
          <p className="bj-login__error" role="alert">
            {error}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          isBlock
          isLoading={isSigningIn}
          disabled={email.trim() === '' || password === ''}
        >
          Entrar
        </Button>
      </form>
    </div>
  );
};

export default LoginPage;
