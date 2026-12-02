import { useEffect, useState } from 'react';

import './CopyButton.scss';

type CopyState = 'idle' | 'copied' | 'error';

export interface CopyButtonProps {
  /** Contenido que se lleva al portapapeles. */
  text: string;
  label?: string;
  copiedLabel?: string;
  size?: 'sm' | 'md';
}

/**
 * Copia texto al portapapeles y confirma en el propio botón. La API exige un
 * contexto seguro: funciona en localhost y en HTTPS, no en HTTP plano, por eso
 * el fallo se informa en lugar de silenciarse.
 */
const CopyButton = ({
  text,
  label = 'Copiar',
  copiedLabel = 'Copiado',
  size = 'sm',
}: CopyButtonProps) => {
  const [state, setState] = useState<CopyState>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const timer = window.setTimeout(() => setState('idle'), 2200);
    return () => window.clearTimeout(timer);
  }, [state]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('error');
    }
  };

  return (
    <button
      type="button"
      className={`bj-copy bj-copy--${size} bj-copy--${state}`}
      onClick={() => void handleCopy()}
    >
      <span className="bj-copy__icon" aria-hidden="true">
        {state === 'copied' ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="m5 13 4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
            <rect x="9" y="9" width="11" height="11" rx="2.2" />
            <path d="M15 5.5A2.5 2.5 0 0 0 12.5 3h-6A3.5 3.5 0 0 0 3 6.5v6A2.5 2.5 0 0 0 5.5 15" />
          </svg>
        )}
      </span>

      <span>
        {state === 'copied' ? copiedLabel : state === 'error' ? 'No se pudo copiar' : label}
      </span>
    </button>
  );
};

export default CopyButton;
