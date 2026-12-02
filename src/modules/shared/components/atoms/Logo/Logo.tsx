import './Logo.scss';

export interface LogoProps {
  /** `mark` solo el icono; `full` icono y nombre. */
  variant?: 'mark' | 'full';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Marca provisional: poste de barbero con el monograma del negocio.
 * Reemplazable cuando llegue el logo definitivo sin tocar el resto de la UI.
 */
const Logo = ({ variant = 'full', size = 'md' }: LogoProps) => (
  <span className={`bj-logo bj-logo--${size}`}>
    <svg
      className="bj-logo__mark"
      viewBox="0 0 40 40"
      role="img"
      aria-label="JUNIOR Barber Club"
    >
      <defs>
        <linearGradient id="bjGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F2C14E" />
          <stop offset="100%" stopColor="#D99E22" />
        </linearGradient>
        <clipPath id="bjPole">
          <rect x="13" y="4" width="14" height="32" rx="7" />
        </clipPath>
      </defs>

      <rect x="1" y="1" width="38" height="38" rx="12" fill="#15151D" />
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="12"
        fill="none"
        stroke="url(#bjGold)"
        strokeWidth="1.5"
      />

      <g clipPath="url(#bjPole)">
        <rect x="13" y="4" width="14" height="32" fill="#F7F3EC" />
        <g fill="#D7263D">
          <polygon points="4,10 14,0 22,0 12,10" />
          <polygon points="4,20 14,10 22,10 12,20" />
          <polygon points="4,30 14,20 22,20 12,30" />
          <polygon points="4,40 14,30 22,30 12,40" />
        </g>
      </g>

      <rect
        x="13"
        y="4"
        width="14"
        height="32"
        rx="7"
        fill="none"
        stroke="url(#bjGold)"
        strokeWidth="1.5"
      />
    </svg>

    {variant === 'full' && (
      <span className="bj-logo__word">
        <strong className="bj-logo__word-main">JUNIOR</strong>
        <span className="bj-logo__word-sub">Barber Club</span>
      </span>
    )}
  </span>
);

export default Logo;
