import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected runtime error occurred.',
    };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[VESPERGLASS] Unhandled error:', error, info.componentStack);
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="app-shell">
          <div className="error-fallback" role="alert">
            <h2>Engine Fault Detected</h2>
            <p>{this.state.message}</p>
            <button type="button" onClick={() => window.location.reload()}>
              Reload VESPERGLASS
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
