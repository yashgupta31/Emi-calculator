import { formatCurrency } from '../utils/formatCurrency';

const DONUT_SIZE = 108;
const STROKE_WIDTH = 13;
const RADIUS = (DONUT_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function PaymentBreakdown({
  principal,
  totalInterest,
  principalPercent,
  interestPercent,
  isValid,
}) {
  const safePrincipalPct = isValid ? principalPercent : 100;
  const safeInterestPct = isValid ? interestPercent : 0;
  const interestArcLength = (safeInterestPct / 100) * CIRCUMFERENCE;

  return (
    <div className="breakdown-section">
      <div className="breakdown-header">
        <span className="breakdown-title">Payment Breakdown</span>
        <span className="breakdown-ratio">
          {isValid
            ? `${safePrincipalPct.toFixed(1)}% Principal · ${safeInterestPct.toFixed(1)}% Interest`
            : 'Waiting for valid inputs'}
        </span>
      </div>

      <div className="breakdown-visual">
        <div
          className="donut-wrapper"
          role="img"
          aria-label={
            isValid
              ? `Principal ${safePrincipalPct.toFixed(1)} percent, Interest ${safeInterestPct.toFixed(1)} percent`
              : 'Payment breakdown unavailable'
          }
        >
          <svg
            width={DONUT_SIZE}
            height={DONUT_SIZE}
            viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`}
            className="donut-svg"
          >
            <circle
              cx={DONUT_SIZE / 2}
              cy={DONUT_SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={isValid ? 'var(--navy-900)' : 'var(--border-light)'}
              strokeWidth={STROKE_WIDTH}
            />
            {isValid && safeInterestPct > 0 && (
              <circle
                cx={DONUT_SIZE / 2}
                cy={DONUT_SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke="var(--emerald-500)"
                strokeWidth={STROKE_WIDTH}
                strokeDasharray={`${interestArcLength} ${CIRCUMFERENCE}`}
                strokeLinecap="butt"
                transform={`rotate(-90 ${DONUT_SIZE / 2} ${DONUT_SIZE / 2})`}
                className="donut-interest-arc"
              />
            )}
          </svg>
          <div className="donut-center" aria-hidden="true">
            <span className="donut-percent">
              {isValid ? `${safePrincipalPct.toFixed(0)}%` : '—'}
            </span>
            <span className="donut-sub">Principal</span>
          </div>
        </div>

        <div className="breakdown-legend">
          <div className="legend-item">
            <div className="legend-label-row">
              <span className="legend-dot legend-dot-principal" aria-hidden="true" />
              <span className="legend-label">Principal</span>
            </div>
            <div className="legend-values">
              <span className="legend-amount">
                {isValid ? formatCurrency(principal) : '—'}
              </span>
              <span className="legend-percent">
                {isValid ? `${safePrincipalPct.toFixed(1)}%` : '—'}
              </span>
            </div>
          </div>

          <div className="legend-item">
            <div className="legend-label-row">
              <span className="legend-dot legend-dot-interest" aria-hidden="true" />
              <span className="legend-label">Interest</span>
            </div>
            <div className="legend-values">
              <span className="legend-amount">
                {isValid ? formatCurrency(totalInterest) : '—'}
              </span>
              <span className="legend-percent">
                {isValid ? `${safeInterestPct.toFixed(1)}%` : '—'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
