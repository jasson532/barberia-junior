import { formatCurrency, formatPercentDelta, percentDelta } from 'modules/shared/utils/formatters';
import type { EarningsBucket } from 'modules/dashboard/types/dashboard.types';

import './EarningsTable.scss';

export interface EarningsTableProps {
  buckets: EarningsBucket[];
  currentLabel: string;
  previousLabel: string;
}

/**
 * Detalle de ganancias por punto del periodo, con el total al pie. Se omiten
 * los puntos sin movimiento en ninguno de los dos periodos para que la tabla
 * no se llene de ceros.
 */
const EarningsTable = ({ buckets, currentLabel, previousLabel }: EarningsTableProps) => {
  const rows = buckets.filter((bucket) => bucket.current > 0 || bucket.previous > 0);

  const totals = rows.reduce(
    (sum, bucket) => ({
      attended: sum.attended + bucket.attended,
      extras: sum.extras + bucket.extras,
      current: sum.current + bucket.current,
      previous: sum.previous + bucket.previous,
    }),
    { attended: 0, extras: 0, current: 0, previous: 0 },
  );

  if (rows.length === 0) {
    return <p className="bj-earnings__empty">Sin citas atendidas en el periodo.</p>;
  }

  return (
    <div className="bj-earnings">
      <table className="bj-earnings__table">
        <caption className="sr-only">
          Ganancias por periodo, comparando {currentLabel} con {previousLabel}
        </caption>

        <thead>
          <tr>
            <th scope="col">Periodo</th>
            <th scope="col" className="bj-earnings__num">
              Citas
            </th>
            <th scope="col" className="bj-earnings__num bj-earnings__hide-sm">
              Extras
            </th>
            <th scope="col" className="bj-earnings__num">
              Actual
            </th>
            <th scope="col" className="bj-earnings__num bj-earnings__hide-sm">
              Anterior
            </th>
            <th scope="col" className="bj-earnings__num">
              Dif.
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((bucket) => {
            const difference = bucket.current - bucket.previous;

            return (
              <tr key={bucket.key}>
                <th scope="row">
                  {bucket.label}
                </th>
                <td className="bj-earnings__num">{bucket.attended}</td>
                <td className="bj-earnings__num bj-earnings__hide-sm">
                  {bucket.extras > 0 ? formatCurrency(bucket.extras) : '—'}
                </td>
                <td className="bj-earnings__num bj-earnings__current">
                  {formatCurrency(bucket.current)}
                </td>
                <td className="bj-earnings__num bj-earnings__hide-sm">
                  {formatCurrency(bucket.previous)}
                </td>
                <td
                  className={`bj-earnings__num ${
                    difference > 0
                      ? 'bj-earnings__up'
                      : difference < 0
                        ? 'bj-earnings__down'
                        : ''
                  }`.trim()}
                >
                  {difference === 0 ? '—' : formatCurrency(difference)}
                </td>
              </tr>
            );
          })}
        </tbody>

        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td className="bj-earnings__num">{totals.attended}</td>
            <td className="bj-earnings__num bj-earnings__hide-sm">
              {formatCurrency(totals.extras)}
            </td>
            <td className="bj-earnings__num bj-earnings__current">
              {formatCurrency(totals.current)}
            </td>
            <td className="bj-earnings__num bj-earnings__hide-sm">
              {formatCurrency(totals.previous)}
            </td>
            <td className="bj-earnings__num">
              {formatPercentDelta(percentDelta(totals.current, totals.previous))}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default EarningsTable;
