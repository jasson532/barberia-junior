import { Link } from 'react-router-dom';

import { Logo } from 'modules/shared/components/atoms';
import type { LogoProps } from 'modules/shared/components/atoms';
import { ROUTES } from 'modules/shared/constants/routes';

import './LogoLink.scss';

export interface LogoLinkProps {
  /** Destino del clic. Por defecto la portada. */
  to?: string;
  size?: LogoProps['size'];
  variant?: LogoProps['variant'];
}

/**
 * La marca como enlace de vuelta al inicio. Vive aquí y no en el átomo `Logo`
 * para que este siga siendo pura presentación, sin conocer el enrutador: hay
 * sitios donde la marca se muestra y no debe navegar, como el login.
 */
const LogoLink = ({ to = ROUTES.HOME, size = 'sm', variant = 'full' }: LogoLinkProps) => (
  <Link className="bj-logo-link" to={to} aria-label="Ir al inicio">
    <Logo size={size} variant={variant} />
  </Link>
);

export default LogoLink;
