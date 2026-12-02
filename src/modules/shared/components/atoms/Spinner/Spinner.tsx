import './Spinner.scss';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  tone?: 'gold' | 'dark' | 'light';
  label?: string;
}

const Spinner = ({ size = 'md', tone = 'gold', label = 'Cargando' }: SpinnerProps) => (
  <span
    className={`bj-spinner bj-spinner--${size} bj-spinner--${tone}`}
    role="status"
    aria-live="polite"
  >
    <span className="sr-only">{label}</span>
  </span>
);

export default Spinner;
