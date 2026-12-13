export function RangeSlider({
  id,
  value,
  min,
  max,
  step,
  onChange,
  ariaLabel,
  ariaValueText,
  minLabel,
  maxLabel,
}) {
  const clampedValue = Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
  const range = max - min;
  const progressPercent = range > 0 ? ((clampedValue - min) / range) * 100 : 0;

  return (
    <div className="slider-wrapper">
      <input
        id={id}
        type="range"
        className="range-slider"
        min={min}
        max={max}
        step={step}
        value={clampedValue}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={ariaLabel}
        aria-valuetext={ariaValueText}
        style={{ '--slider-progress': `${progressPercent}%` }}
      />
      {(minLabel || maxLabel) && (
        <div className="slider-ticks" aria-hidden="true">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
    </div>
  );
}
