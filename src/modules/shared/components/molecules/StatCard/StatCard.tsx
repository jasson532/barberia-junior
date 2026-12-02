import { formatPercentDelta } from 'modules/shared/utils/formatters';

import './StatCard.scss';

export interface StatCardProps {
  label: string;
  value: string;
  /** Variacion frente al periodo anterior, en porcentaje. */
  delta?: number | null;
  /** Texto del periodo con el que se compara. */
  deltaCaption?: string;
  tone?: 'default' | 'gold' | 'danger';
}

const toneOfDelta = (delta: number | null | undefined): string => {
  if (delta === null || delta === undefined || delta === 0) return 'flat';
  return delta > 0 ? 'up' : 'down';
};

const StatCard = ({ label, value, delta, deltaCaption, tone = 'default' }: StatCardProps) => (
  <article className={`bj-stat bj-stat--${tone}`}>
    <h3 className="bj-stat__label">{label}</h3>
    <p className="bj-stat__value">{value}</p>

    {delta !== undefined && (
      <p className={`bj-stat__delta bj-stat__delta--${toneOfDelta(delta)}`}>
        <span aria-hidden="true">{delta !== null && delta > 0 ? '▲' : delta !== null && delta < 0 ? '▼' : '—'}</span>
        {formatPercentDelta(delta)}
        {deltaCaption && <span className="bj-stat__caption">{deltaCaption}</span>}
      </p>
    )}
  </article>
);

export default StatCard;
