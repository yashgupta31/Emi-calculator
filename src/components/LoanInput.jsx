import { AlertCircle } from 'lucide-react';
import { RangeSlider } from './RangeSlider';

export function LoanInput({
  id,
  label,
  hint,
  value,
  sliderValue,
  ariaValueText,
  min,
  max,
  step,
  prefix,
  suffix,
  minLabel,
  maxLabel,
  error,
  inputMode = 'decimal',
  helperBadge,
  onInputChange,
  onSliderChange,
  onFocus,
  onBlur,
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const hasError = Boolean(error);

  return (
    <div className={`loan-field ${hasError ? 'has-error' : ''}`}>
      <div className="loan-field-header">
        <div className="loan-label-group">
          <label htmlFor={id} className="loan-label">
            {label}
          </label>
          {hint && (
            <span id={hintId} className="loan-hint">
              {hint}
            </span>
          )}
        </div>

        <div className="input-control-group">
          {helperBadge && <span className="helper-badge">{helperBadge}</span>}
          <div className={`input-box ${hasError ? 'input-box-error' : ''}`}>
            {prefix && (
              <span className="input-affix input-prefix" aria-hidden="true">
                {prefix}
              </span>
            )}
            <input
              id={id}
              type="text"
              inputMode={inputMode}
              className="loan-text-input"
              value={value}
              onChange={(e) => onInputChange(e.target.value)}
              onFocus={onFocus}
              onBlur={onBlur}
              aria-invalid={hasError}
              aria-describedby={
                hasError ? errorId : hint ? hintId : undefined
              }
            />
            {suffix && (
              <span className="input-affix input-suffix" aria-hidden="true">
                {suffix}
              </span>
            )}
          </div>
        </div>
      </div>

      <RangeSlider
        id={`${id}-slider`}
        value={sliderValue}
        min={min}
        max={max}
        step={step}
        onChange={onSliderChange}
        ariaLabel={`${label} slider`}
        ariaValueText={ariaValueText}
        minLabel={minLabel}
        maxLabel={maxLabel}
      />

      {hasError && (
        <p id={errorId} className="field-error" role="alert">
          <AlertCircle size={14} strokeWidth={2.2} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
