import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

import { Button } from 'modules/shared/components/atoms';
import logger from 'modules/shared/services/logger/logger';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/** Evita que un fallo de render deje la pantalla en blanco. */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.error('Fallo no controlado en la interfaz', {
      message: error.message,
      componentStack: info.componentStack ?? '',
    });
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100dvh',
          padding: '1.5rem',
          textAlign: 'center',
        }}
      >
        <h1 style={{ fontFamily: 'var(--bj-font-display)', fontSize: '1.75rem' }}>
          Algo se rompió
        </h1>
        <p style={{ color: 'var(--bj-text-muted)', fontSize: '0.9375rem' }}>
          Recarga la página. Si vuelve a pasar, avísanos.
        </p>
        <Button onClick={this.handleReload}>Recargar</Button>
      </div>
    );
  }
}

export default ErrorBoundary;
