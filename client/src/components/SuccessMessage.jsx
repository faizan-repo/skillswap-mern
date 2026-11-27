export default function SuccessMessage({ message, onClose }) {
  if (!message) return null;

  return (
    <div
      className="alert alert-success d-flex align-items-center justify-content-between gap-2"
      role="alert"
    >
      <div>{message}</div>
      {onClose && (
        <button
          type="button"
          className="btn-close"
          aria-label="Close"
          onClick={onClose}
        />
      )}
    </div>
  );
}
