export default function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  required = false,
  options = [],
  rows = 4,
  helpText,
  disabled = false,
}) {
  const inputId = `field-${name}`;
  const validationClass = error ? 'is-invalid' : '';

  return (
    <div className="mb-3">
      {label && (
        <label htmlFor={inputId} className="form-label fw-semibold">
          {label}
          {required && <span className="text-danger ms-1">*</span>}
        </label>
      )}

      {type === 'textarea' ? (
        <textarea
          id={inputId}
          name={name}
          rows={rows}
          className={`form-control ${validationClass}`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
        />
      ) : type === 'select' ? (
        <select
          id={inputId}
          name={name}
          className={`form-select ${validationClass}`}
          value={value}
          onChange={onChange}
          disabled={disabled}
        >
          <option value="">{placeholder || `Select ${label}`}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={inputId}
          name={name}
          type={type}
          className={`form-control ${validationClass}`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
        />
      )}

      {error && <div className="invalid-feedback">{error}</div>}
      {!error && helpText && <div className="form-text">{helpText}</div>}
    </div>
  );
}
