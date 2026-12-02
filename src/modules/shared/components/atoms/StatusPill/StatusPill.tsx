import { STATUS_LABELS } from 'modules/shared/constants/appointmentStatus';
import type { AppointmentStatus } from 'modules/shared/types/database.types';

import './StatusPill.scss';

export interface StatusPillProps {
  status: AppointmentStatus;
  size?: 'sm' | 'md';
}

const StatusPill = ({ status, size = 'md' }: StatusPillProps) => (
  <span className={`bj-status-pill bj-status-pill--${status} bj-status-pill--${size}`}>
    <span className="bj-status-pill__dot" aria-hidden="true" />
    {STATUS_LABELS[status]}
  </span>
);

export default StatusPill;
