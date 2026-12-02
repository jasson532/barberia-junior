import { Link } from 'react-router-dom';

import { Icon } from 'modules/shared/components/atoms';
import LogoLink from 'modules/shared/components/molecules/LogoLink/LogoLink';
import { ROUTES } from 'modules/shared/constants/routes';

import './HomePage.scss';

/**
 * Portada publica. No consulta la base: es la primera pantalla que ve cualquiera
 * y no tiene sentido que dependa de una llamada que pueda fallar.
 */
const HomePage = () => (
  <div className="bj-home">
    <div className="bj-home__card">
      <header className="bj-home__hero">
        <LogoLink size="lg" />
        <p className="bj-home__tagline">Cortes con cita. Sin filas, sin llamadas.</p>
      </header>

      <nav className="bj-home__options" aria-label="Elige a dónde entrar">
        <Link className="bj-home__option bj-home__option--primary" to={ROUTES.BOOKING}>
          <span className="bj-home__option-icon">
            <Icon name="calendar-check" size={22} />
          </span>
          <span className="bj-home__option-text">
            <strong>Reservar mi cita</strong>
            <small>Elige día y hora en segundos</small>
          </span>
          <span className="bj-home__option-arrow">
            <Icon name="arrow-right" size={20} />
          </span>
        </Link>

        <Link className="bj-home__option" to={ROUTES.ADMIN_AGENDA}>
          <span className="bj-home__option-icon">
            <Icon name="scissors" size={22} />
          </span>
          <span className="bj-home__option-text">
            <strong>Soy barbero</strong>
            <small>Agenda, horarios y métricas</small>
          </span>
          <span className="bj-home__option-arrow">
            <Icon name="arrow-right" size={20} />
          </span>
        </Link>
      </nav>

      <footer className="bj-home__footer">
        <p>Pagas en la barbería. Te confirmamos por WhatsApp.</p>
      </footer>
    </div>
  </div>
);

export default HomePage;
