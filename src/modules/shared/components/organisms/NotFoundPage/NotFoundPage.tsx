import { useNavigate } from 'react-router-dom';

import { Button } from 'modules/shared/components/atoms';
import LogoLink from 'modules/shared/components/molecules/LogoLink/LogoLink';
import MobileShell from 'modules/shared/components/templates/MobileShell/MobileShell';
import { ROUTES } from 'modules/shared/constants/routes';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <MobileShell>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '70dvh',
          textAlign: 'center',
        }}
      >
        <LogoLink size="lg" />
        <h1 style={{ fontFamily: 'var(--bj-font-display)', fontSize: '2rem' }}>
          Esta página no existe
        </h1>
        <p style={{ color: 'var(--bj-text-muted)', fontSize: '0.9375rem' }}>
          El enlace que abriste no lleva a ningún lado.
        </p>
        <Button size="lg" onClick={() => navigate(ROUTES.BOOKING)}>
          Ir a reservar
        </Button>
      </div>
    </MobileShell>
  );
};

export default NotFoundPage;
