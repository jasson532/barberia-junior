import type { ReactNode } from 'react';

import './Panel.scss';

export interface PanelProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

/** Bloque con titulo. Unifica el aspecto de las secciones del panel admin. */
const Panel = ({ title, description, actions, children }: PanelProps) => (
  <section className="bj-panel">
    <header className="bj-panel__head">
      <div className="bj-panel__heading">
        <h2 className="bj-panel__title">{title}</h2>
        {description && <p className="bj-panel__description">{description}</p>}
      </div>
      {actions && <div className="bj-panel__actions">{actions}</div>}
    </header>

    <div className="bj-panel__body">{children}</div>
  </section>
);

export default Panel;
