import './SegmentedControl.scss';

export interface SegmentOption<TValue extends string> {
  value: TValue;
  label: string;
}

export interface SegmentedControlProps<TValue extends string> {
  options: readonly SegmentOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  ariaLabel: string;
  isBlock?: boolean;
}

/** Selector de una sola opcion. Mas rapido que un desplegable en movil. */
const SegmentedControl = <TValue extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  isBlock = false,
}: SegmentedControlProps<TValue>) => (
  <div
    className={`bj-segmented ${isBlock ? 'bj-segmented--block' : ''}`.trim()}
    role="radiogroup"
    aria-label={ariaLabel}
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        className={`bj-segmented__option ${
          option.value === value ? 'bj-segmented__option--active' : ''
        }`.trim()}
        role="radio"
        aria-checked={option.value === value}
        onClick={() => onChange(option.value)}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export default SegmentedControl;
