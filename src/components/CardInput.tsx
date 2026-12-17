import type { InputHTMLAttributes, ReactNode } from 'react';

interface CardInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  touched?: boolean;
  rightAdornment?: ReactNode;
}

export function CardInput({
  id,
  label,
  error,
  touched,
  rightAdornment,
  className = '',
  ...inputProps
}: CardInputProps) {
  const showError = Boolean(touched && error);
  const errorId = `${id}-error`;

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__control">
        <input
          {...inputProps}
          id={id}
          className={`field__input ${showError ? 'field__input--error' : ''} ${className}`.trim()}
          aria-invalid={showError}
          aria-describedby={showError ? errorId : undefined}
        />
        {rightAdornment && (
          <div className="field__adornment">{rightAdornment}</div>
        )}
      </div>
      {showError && (
        <p id={errorId} className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
