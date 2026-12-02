import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { formatCurrency, formatCurrencyCompact } from 'modules/shared/utils/formatters';
import type { EarningsBucket } from 'modules/dashboard/types/dashboard.types';

import './EarningsChart.scss';

export interface EarningsChartProps {
  buckets: EarningsBucket[];
  currentLabel: string;
  previousLabel: string;
}

interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string;
  payload?: TooltipEntry[];
}

const ChartTooltip = ({ active, label, payload }: ChartTooltipProps) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bj-chart__tooltip">
      <p className="bj-chart__tooltip-label">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="bj-chart__tooltip-row">
          <span className="bj-chart__tooltip-dot" style={{ background: entry.color }} />
          {entry.name}: <strong>{formatCurrency(entry.value ?? 0)}</strong>
        </p>
      ))}
    </div>
  );
};

/**
 * Dos lineas: el periodo actual sobre el anterior. La distancia vertical entre
 * ambas es la diferencia de ingresos que el admin quiere ver de un vistazo.
 */
const EarningsChart = ({ buckets, currentLabel, previousLabel }: EarningsChartProps) => {
  // Con pocos puntos se marcan; con muchos, los puntos ensucian la linea.
  const showDots = buckets.length <= 14;

  return (
    <div className="bj-chart">
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={buckets} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="#32323F" strokeDasharray="3 3" vertical={false} />

          <XAxis
            dataKey="label"
            tick={{ fill: '#6B6B7D', fontSize: 11 }}
            stroke="#32323F"
            interval="preserveStartEnd"
            minTickGap={16}
          />

          <YAxis
            tick={{ fill: '#6B6B7D', fontSize: 11 }}
            stroke="#32323F"
            tickFormatter={formatCurrencyCompact}
            width={64}
          />

          <Tooltip content={<ChartTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '0.75rem', paddingTop: 8 }}
            iconType="plainline"
            iconSize={16}
          />

          <Line
            type="monotone"
            dataKey="previous"
            name={previousLabel}
            stroke="#6B6B7D"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            activeDot={{ r: 4 }}
          />

          <Line
            type="monotone"
            dataKey="current"
            name={currentLabel}
            stroke="#F2C14E"
            strokeWidth={2.5}
            dot={showDots ? { r: 3, fill: '#F2C14E', strokeWidth: 0 } : false}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default EarningsChart;
