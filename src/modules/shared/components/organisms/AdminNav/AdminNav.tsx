import { NavLink } from 'react-router-dom';

import { Icon } from 'modules/shared/components/atoms';
import type { IconName } from 'modules/shared/components/atoms';
import { ROUTES } from 'modules/shared/constants/routes';

import './AdminNav.scss';

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  ownerOnly?: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { to: ROUTES.ADMIN_AGENDA, label: 'Agenda', icon: 'calendar' },
  { to: ROUTES.ADMIN_AVAILABILITY, label: 'Horarios', icon: 'clock' },
  { to: ROUTES.ADMIN_DASHBOARD, label: 'Métricas', icon: 'chart' },
  { to: ROUTES.ADMIN_BARBERS, label: 'Barberos', icon: 'team', ownerOnly: true },
];

export interface AdminNavProps {
  isOwner: boolean;
  /** `bar` es la barra inferior de movil; `tabs` la fila superior de escritorio. */
  layout: 'bar' | 'tabs';
}

const AdminNav = ({ isOwner, layout }: AdminNavProps) => (
  <nav className={`bj-admin-nav bj-admin-nav--${layout}`} aria-label="Secciones del panel">
    {NAV_ITEMS.filter((item) => !item.ownerOnly || isOwner).map((item) => (
      <NavLink
        key={item.to}
        to={item.to}
        className={({ isActive }) =>
          `bj-admin-nav__item ${isActive ? 'bj-admin-nav__item--active' : ''}`.trim()
        }
      >
        <span className="bj-admin-nav__icon">
          <Icon name={item.icon} size={20} />
        </span>
        <span className="bj-admin-nav__label">{item.label}</span>
      </NavLink>
    ))}
  </nav>
);

export default AdminNav;
