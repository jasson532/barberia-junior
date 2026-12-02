import type { ReactNode } from 'react';

import './MobileShell.scss';

export interface MobileShellProps {
  children: ReactNode;
  header?: ReactNode;
  /** Barra fija inferior, p. ej. el CTA de confirmar reserva. */
  stickyFooter?: ReactNode;
  /** Barra de navegacion del panel admin. */
  bottomNav?: ReactNode;
  /** Deja que el contenido use todo el ancho en escritorio (dashboard). */
  isWide?: boolean;
}

/**
 * Contenedor principal. En movil ocupa toda la pantalla; en escritorio centra el
 * contenido con el ancho de un telefono, salvo las vistas marcadas como `isWide`.
 */
const MobileShell = ({
  children,
  header,
  stickyFooter,
  bottomNav,
  isWide = false,
}: MobileShellProps) => (
  <div className={`bj-shell ${isWide ? 'bj-shell--wide' : ''}`.trim()}>
    {header && <div className="bj-shell__header">{header}</div>}

    <main className="bj-shell__main">{children}</main>

    {stickyFooter && <div className="bj-shell__footer">{stickyFooter}</div>}
    {bottomNav && <div className="bj-shell__nav">{bottomNav}</div>}
  </div>
);

export default MobileShell;
