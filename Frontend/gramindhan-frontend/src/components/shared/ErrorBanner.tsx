interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export default function ErrorBanner({ message, onRetry, onDismiss }: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert" aria-live="assertive">
      <span className="error-icon">⚠️</span>
      <span className="error-message">{message}</span>
      <div className="error-actions">
        {onRetry && (
          <button onClick={onRetry} className="error-retry-btn" aria-label="Retry">
            🔄 Retry
          </button>
        )}
        {onDismiss && (
          <button onClick={onDismiss} className="error-dismiss-btn" aria-label="Dismiss">
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
