export default function ErrorMessage({ message, onClose, onRetry }) {
  if (!message) return null;

  return (
    <div
      className="alert alert-danger d-flex align-items-center justify-content-between gap-2"
      role="alert"
    >
      <div>
        <strong>Error:</strong> {message}
      </div>
      <div className="d-flex align-items-center gap-2">
        {onRetry && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={onRetry}
          >
            Retry
          </button>
        )}
        {onClose && (
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={onClose}
          />
        )}
      </div>
    </div>
  );
}
