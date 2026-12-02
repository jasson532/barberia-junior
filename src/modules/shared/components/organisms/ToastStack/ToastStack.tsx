import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from 'modules/shared/store/hooks';
import { dismissToast, selectToasts } from 'modules/shared/store/slices/uiSlice';

import './ToastStack.scss';

const AUTO_DISMISS_MS = 4000;

const ToastStack = () => {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector(selectToasts);

  useEffect(() => {
    if (toasts.length === 0) return;

    const timers = toasts.map((toast) =>
      window.setTimeout(() => dispatch(dismissToast(toast.id)), AUTO_DISMISS_MS),
    );

    return () => timers.forEach(window.clearTimeout);
  }, [toasts, dispatch]);

  if (toasts.length === 0) return null;

  return (
    <div className="bj-toasts" role="region" aria-label="Notificaciones">
      {toasts.map((toast) => (
        <output key={toast.id} className={`bj-toasts__item bj-toasts__item--${toast.tone}`}>
          {toast.message}
          <button
            type="button"
            className="bj-toasts__close"
            aria-label="Cerrar notificación"
            onClick={() => dispatch(dismissToast(toast.id))}
          >
            ✕
          </button>
        </output>
      ))}
    </div>
  );
};

export default ToastStack;
