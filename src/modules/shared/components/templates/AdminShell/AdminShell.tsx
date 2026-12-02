import type { ReactNode } from 'react';

import LogoLink from 'modules/shared/components/molecules/LogoLink/LogoLink';
import AdminNav from 'modules/shared/components/organisms/AdminNav/AdminNav';

import './AdminShell.scss';

export interface AdminShellProps {
  title: string;
  subtitle?: string;
  barberName: string;
  isOwner: boolean;
  onSignOut: () => void;
  /** Controles propios de la vista, a la derecha del titulo. */
  actions?: ReactNode;
  children: ReactNode;
}

/**
 * Marco del panel. En movil la navegacion va en una barra inferior; en
 * escritorio sube a pestañas junto al logo y el contenido se ensancha.
 */
const AdminShell = ({
  title,
  subtitle,
  barberName,
  isOwner,
  onSignOut,
  actions,
  children,
}: AdminShellProps) => (
  <div className="bj-admin">
    <header className="bj-admin__topbar">
      <div className="bj-admin__topbar-inner">
        <LogoLink variant="mark" />
        <AdminNav isOwner={isOwner} layout="tabs" />

        <div className="bj-admin__account">
          <span className="bj-admin__barber">{barberName}</span>
          <button type="button" className="bj-admin__signout" onClick={onSignOut}>
            Salir
          </button>
        </div>
      </div>
    </header>

    <main className="bj-admin__main">
      <div className="bj-admin__heading">
        <div>
          <h1 className="bj-admin__title">{title}</h1>
          {subtitle && <p className="bj-admin__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="bj-admin__actions">{actions}</div>}
      </div>

      {children}
    </main>

    <div className="bj-admin__bottom">
      <AdminNav isOwner={isOwner} layout="bar" />
    </div>
  </div>
);

export default AdminShell;
