interface LoadingStateProps {
  message?: string;
}

function LoadingState({ message = 'Generating bid...' }: LoadingStateProps) {
  return (
    <div role="status" className="loading-state" aria-busy="true">
      <div className="spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onDismiss?: () => void;
  onRetry?: () => void;
}

function ErrorState({ message, onDismiss, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="error-state">
      <p className="error-message">{message}</p>
      <div className="error-actions">
        {onRetry && <button onClick={onRetry}>Retry</button>}
        {onDismiss && <button onClick={onDismiss}>Dismiss</button>}
      </div>
    </div>
  );
}

export { LoadingState, ErrorState };
