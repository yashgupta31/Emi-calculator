import { useState } from 'react';
import { CalendarDays, ChevronDown, ChevronUp } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

export function AmortizationSummary({ schedule, isValid }) {
  const [isOpen, setIsOpen] = useState(false);
  const [showFullSchedule, setShowFullSchedule] = useState(false);

  if (!isValid || !schedule || schedule.length === 0) {
    return null;
  }

  const hasMoreThanYear = schedule.length > 12;
  const visibleRows =
    showFullSchedule || !hasMoreThanYear ? schedule : schedule.slice(0, 12);

  return (
    <section
      className="card amortization-card"
      aria-label="Amortization Schedule"
    >
      <button
        type="button"
        className="amortization-toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="amortization-table-panel"
      >
        <span className="amortization-toggle-left">
          <CalendarDays size={18} strokeWidth={2} aria-hidden="true" />
          <span>
            {hasMoreThanYear
              ? 'Amortization Schedule'
              : `${schedule.length}-Month Amortization Schedule`}
          </span>
        </span>
        <span className="amortization-toggle-right">
          <span className="amortization-toggle-hint">
            {isOpen
              ? 'Hide schedule'
              : hasMoreThanYear
                ? `12 mo / Full (${schedule.length} mo)`
                : 'View schedule'}
          </span>
          {isOpen ? (
            <ChevronUp size={18} strokeWidth={2} aria-hidden="true" />
          ) : (
            <ChevronDown size={18} strokeWidth={2} aria-hidden="true" />
          )}
        </span>
      </button>

      {isOpen && (
        <div id="amortization-table-panel" className="amortization-panel">
          {hasMoreThanYear && (
            <div className="amortization-toolbar">
              <div
                className="schedule-scope-toggle"
                role="group"
                aria-label="Amortization display range"
              >
                <button
                  type="button"
                  className={`scope-tab ${!showFullSchedule ? 'is-active' : ''}`}
                  onClick={() => setShowFullSchedule(false)}
                  aria-pressed={!showFullSchedule}
                >
                  First 12 Months
                </button>
                <button
                  type="button"
                  className={`scope-tab ${showFullSchedule ? 'is-active' : ''}`}
                  onClick={() => setShowFullSchedule(true)}
                  aria-pressed={showFullSchedule}
                >
                  Full Tenure ({schedule.length} mo)
                </button>
              </div>
              <span className="schedule-count-meta">
                Showing {visibleRows.length} of {schedule.length} months
              </span>
            </div>
          )}

          <div
            className={`table-scroll ${
              visibleRows.length > 12 ? 'table-scroll-capped' : ''
            }`}
          >
            <table className="amortization-table">
              <thead>
                <tr>
                  <th scope="col">Month</th>
                  <th scope="col">Principal</th>
                  <th scope="col">Interest</th>
                  <th scope="col">EMI</th>
                  <th scope="col">Balance</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={row.month}>
                    <td>Month {row.month}</td>
                    <td>{formatCurrency(row.principalPaid)}</td>
                    <td className="cell-interest">
                      {formatCurrency(row.interestPaid)}
                    </td>
                    <td>{formatCurrency(row.emi)}</td>
                    <td>{formatCurrency(row.remainingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
