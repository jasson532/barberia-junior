import { Button } from 'modules/shared/components/atoms';
import BottomSheet from 'modules/shared/components/organisms/BottomSheet/BottomSheet';

import './ConfirmDialog.scss';

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  /** Aclaración de lo que se pierde. Se destaca aparte del mensaje. */
  warning?: string;
  confirmLabel: string;
  isDestructive?: boolean;
  isWorking?: boolean;
  /** Bloquea la acción cuando la advertencia la hace imposible. */
  isConfirmDisabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Paso intermedio obligatorio antes de una acción que no se puede deshacer. */
const ConfirmDialog = ({
  isOpen,
  title,
  message,
  warning,
  confirmLabel,
  isDestructive = false,
  isWorking = false,
  isConfirmDisabled = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) => (
  <BottomSheet isOpen={isOpen} onClose={onCancel} title={title}>
    <div className="bj-confirm">
      <p className="bj-confirm__message">{message}</p>

      {warning && (
        <p className="bj-confirm__warning" role="alert">
          {warning}
        </p>
      )}

      <div className="bj-confirm__actions">
        <Button variant="secondary" size="lg" isBlock onClick={onCancel} disabled={isWorking}>
          Cancelar
        </Button>
        <Button
          variant={isDestructive ? 'danger' : 'primary'}
          size="lg"
          isBlock
          isLoading={isWorking}
          disabled={isConfirmDisabled}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </div>
  </BottomSheet>
);

export default ConfirmDialog;
