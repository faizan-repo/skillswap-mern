export default function LoadingSpinner({ message = 'Loading...', fullPage = false }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center ${
        fullPage ? 'py-5 my-5' : 'py-4'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="spinner-border text-primary mb-2" aria-hidden="true" />
      <span className="text-muted small">{message}</span>
    </div>
  );
}
