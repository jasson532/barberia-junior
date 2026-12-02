import type { ReactNode } from 'react';

import './Icon.scss';

export type IconName =
  | 'scissors'
  | 'calendar'
  | 'calendar-check'
  | 'clock'
  | 'chart'
  | 'team'
  | 'arrow-right';

export interface IconProps {
  name: IconName;
  size?: number;
}

/**
 * Iconos como SVG en linea y no como emoji: un emoji se dibuja distinto en cada
 * sistema, unos a color y otros monocromos, y la interfaz pierde coherencia.
 * Heredan `currentColor`, asi que el color lo decide el contenedor.
 */
const PATHS: Record<IconName, ReactNode> = {
  scissors: (
    <>
      <circle cx="6" cy="6" r="2.6" />
      <circle cx="6" cy="18" r="2.6" />
      <path d="M8.2 7.6 20 18M8.2 16.4 20 6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="M8 14h3v3H8z" fill="currentColor" stroke="none" />
    </>
  ),
  'calendar-check': (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="m8.5 15 2.3 2.3L15.5 13" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3.5 2.5" />
    </>
  ),
  chart: (
    <>
      <path d="M3 20h18" />
      <path d="M5 20V9M10 20V5M15 20v-7M20 20v-4" />
    </>
  ),
  team: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <path d="M16 5.5a3.2 3.2 0 0 1 0 6.3M17.5 14.4A6 6 0 0 1 21 20" />
    </>
  ),
  'arrow-right': <path d="M5 12h13M12.5 5.5 19 12l-6.5 6.5" />,
};

const Icon = ({ name, size = 20 }: IconProps) => (
  <svg
    className="bj-icon"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {PATHS[name]}
  </svg>
);

export default Icon;
