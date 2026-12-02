import { useId } from 'react';

import './Switch.scss';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  /** Oculta el texto dejandolo solo para lectores de pantalla. */
  hideLabel?: boolean;
  disabled?: boolean;
}

const Switch = ({ checked, onChange, label, hideLabel = false, disabled = false }: SwitchProps) => {
  const id = useId();

  return (
    <div className="bj-switch">
      <button
        type="button"
        id={id}
        className={`bj-switch__track ${checked ? 'bj-switch__track--on' : ''}`}
        role="switch"
        aria-checked={checked}
        aria-label={hideLabel ? label : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
      >
        <span className="bj-switch__thumb" />
      </button>

      {!hideLabel && (
        <label className="bj-switch__label" htmlFor={id}>
          {label}
        </label>
      )}
    </div>
  );
};

export default Switch;
