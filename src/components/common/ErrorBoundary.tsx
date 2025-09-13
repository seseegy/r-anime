import React, { Component, ReactNode, ErrorInfo } from 'react';
import './ErrorBoundary.css';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    this.setState({
      error,
      errorInfo,
    });

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Send error to analytics/logging service
    this.logErrorToService(error, errorInfo);
  }

  private logErrorToService(error: Error, errorInfo: ErrorInfo) {
    // In production, send to error tracking service
    const errorData = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
    };

    console.log('Error logged:', errorData);

    // Example: Send to service
    // fetch('/api/errors', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(errorData),
    // }).catch(err => console.warn('Failed to log error:', err));
  }

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private copyErrorDetails = () => {
    const { error, errorInfo } = this.state;
    const errorDetails = {
      error: {
        message: error?.message,
        stack: error?.stack,
      },
      errorInfo: {
        componentStack: errorInfo?.componentStack,
      },
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    };

    const errorText = JSON.stringify(errorDetails, null, 2);

    if (navigator.clipboard) {
      navigator.clipboard.writeText(errorText).then(() => {
        alert('Error details copied to clipboard!');
      }).catch(() => {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = errorText;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('Error details copied to clipboard!');
      });
    }
  };

  public render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="error-boundary">
          <div className="error-container">
            <div className="error-header">
              <div className="error-icon">⚠️</div>
              <h1 className="error-title">Oops! Terjadi Kesalahan</h1>
              <p className="error-subtitle">
                Aplikasi mengalami masalah yang tidak terduga. Kami mohon maaf atas ketidaknyamanan ini.
              </p>
            </div>

            <div className="error-content">
              <div className="error-message">
                <h3>Detail Error:</h3>
                <div className="error-details">
                  <code className="error-code">
                    {this.state.error?.message || 'Unknown error occurred'}
                  </code>
                </div>
              </div>

              {process.env.NODE_ENV === 'development' && (
                <details className="error-debug">
                  <summary>Debug Information (Development Mode)</summary>
                  <div className="debug-content">
                    <h4>Error Stack:</h4>
                    <pre className="debug-stack">
                      {this.state.error?.stack}
                    </pre>

                    <h4>Component Stack:</h4>
                    <pre className="debug-component-stack">
                      {this.state.errorInfo?.componentStack}
                    </pre>
                  </div>
                </details>
              )}
            </div>

            <div className="error-actions">
              <button
                onClick={this.handleRetry}
                className="btn btn-primary"
              >
                <span>🔄</span>
                Coba Lagi
              </button>

              <button
                onClick={this.handleReload}
                className="btn btn-secondary"
              >
                <span>↻</span>
                Refresh Halaman
              </button>

              <button
                onClick={this.handleGoHome}
                className="btn btn-ghost"
              >
                <span>🏠</span>
                Kembali ke Beranda
              </button>
            </div>

            <div className="error-help">
              <h3>Bantuan Troubleshooting:</h3>
              <ul className="help-list">
                <li>Coba refresh halaman dengan menekan Ctrl+F5 (Windows) atau Cmd+Shift+R (Mac)</li>
                <li>Periksa koneksi internet Anda</li>
                <li>Pastikan browser Anda up to date</li>
                <li>Coba bersihkan cache dan cookies browser</li>
                <li>Jika masalah berlanjut, silakan laporkan ke developer</li>
              </ul>

              <div className="error-report">
                <button
                  onClick={this.copyErrorDetails}
                  className="btn btn-ghost btn-sm"
                >
                  <span>📋</span>
                  Copy Error Details
                </button>

                <a
                  href="mailto:developer@r-anime.com?subject=Error%20Report&body=Please%20paste%20error%20details%20here"
                  className="btn btn-ghost btn-sm"
                >
                  <span>📧</span>
                  Laporkan Error
                </a>
              </div>
            </div>

            <div className="error-footer">
              <p>
                <strong>R-Anime</strong> - Website Streaming One Piece Terbaik Indonesia
              </p>
              <p className="error-timestamp">
                Error occurred at: {new Date().toLocaleString('id-ID')}
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// HOC for functional components
export function withErrorBoundary<T extends object>(
  Component: React.ComponentType<T>,
  errorBoundaryProps?: Omit<Props, 'children'>
) {
  const WrappedComponent = (props: T) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

  return WrappedComponent;
}