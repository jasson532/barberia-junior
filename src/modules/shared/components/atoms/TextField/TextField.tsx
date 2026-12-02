import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

import './TextField.scss';

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'prefix'> {
  label: string;
  error?: string | undefined;
  hint?: string | undefined;
  /** Contenido fijo a la izquierda del campo, p. ej. el indicativo '+57'. */
  addon?: ReactNode;
}

const TextField = ({ label, error, hint, addon, className, ...rest }: TextFieldProps) => {
  const inputId = useId();
  const describedById = `${inputId}-desc`;
  const hasError = Boolean(error);

  return (
    <div className={`bj-field ${hasError ? 'bj-field--error' : ''} ${className ?? ''}`.trim()}>
      <label className="bj-field__label" htmlFor={inputId}>
        {label}
      </label>

      <div className="bj-field__control">
        {addon && <span className="bj-field__addon">{addon}</span>}
        <input
          id={inputId}
          className="bj-field__input"
          aria-invalid={hasError}
          aria-describedby={error ?? hint ? describedById : undefined}
          {...rest}
        />
      </div>

      {(error ?? hint) && (
        <p className="bj-field__message" id={describedById} role={hasError ? 'alert' : undefined}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
};

export default TextField;
