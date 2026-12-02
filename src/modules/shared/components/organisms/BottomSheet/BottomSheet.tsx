import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

import './BottomSheet.scss';

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  /** Oculta el titulo visualmente pero lo mantiene para lectores de pantalla. */
  hideTitle?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Panel que entra desde abajo. Es el patron nativo en movil para un paso
 * puntual, y en escritorio queda centrado como dialogo.
 */
const BottomSheet = ({
  isOpen,
  onClose,
  title,
  hideTitle = false,
  children,
  footer,
}: BottomSheetProps) => {
  const panelRef = useRef<HTMLDivElement>(null);

  /**
   * `onClose` suele venir como funcion nueva en cada render del padre. Guardarla
   * en una ref permite que los efectos de abajo dependan solo de `isOpen`: si
   * dependieran de `onClose`, se reejecutarian con cada tecla que el usuario
   * escribe dentro del panel y el foco saltaria del input al contenedor.
   */
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Bloqueo del scroll de fondo y cierre con Escape.
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Foco inicial, una sola vez al abrir, para que el lector de pantalla entre
  // al dialogo y no se quede en el contenido de atras.
  useEffect(() => {
    if (isOpen) panelRef.current?.focus();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="bj-sheet" role="presentation">
      <div className="bj-sheet__backdrop" onClick={onClose} />

      <div
        className="bj-sheet__panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <div className="bj-sheet__grabber" aria-hidden="true" />

        <header className="bj-sheet__header">
          <h2 className={hideTitle ? 'sr-only' : 'bj-sheet__title'}>{title}</h2>
          <button type="button" className="bj-sheet__close" aria-label="Cerrar" onClick={onClose}>
            ✕
          </button>
        </header>

        <div className="bj-sheet__body">{children}</div>

        {footer && <footer className="bj-sheet__footer">{footer}</footer>}
      </div>
    </div>
  );
};

export default BottomSheet;
