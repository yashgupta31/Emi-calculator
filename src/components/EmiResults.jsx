import { useRef, useState } from 'react';
import { Check, Copy, Info, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import { PaymentBreakdown } from './PaymentBreakdown';

export function EmiResults({ emiData, isValid, annualRate, tenureYears }) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  async function handleCopySummary() {
    if (!isValid || !navigator.clipboard?.writeText) {
      return;
    }

    const summaryText = [
      'Loan EMI Summary',
      `Loan Amount: ${formatCurrency(emiData.principal)}`,
      `Interest Rate: ${annualRate}% p.a.`,
      `Loan Tenure: ${tenureYears} ${tenureYears === 1 ? 'year' : 'years'} (${emiData.totalMonths} months)`,
      `Monthly EMI: ${formatCurrency(emiData.monthlyEmi)}`,
      `Total Interest Payable: ${formatCurrency(emiData.totalInterest)}`,
      `Total Payment: ${formatCurrency(emiData.totalPayment)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="card results-card" aria-label="EMI Calculation Results">
      <div className="emi-hero">
        <div className="emi-hero-top">
          <span className="emi-label">Monthly EMI</span>
          <div className="emi-hero-actions">
            {isValid && (
              <span className="emi-tenure-pill">
                <ShieldCheck size={14} strokeWidth={2.2} aria-hidden="true" />
                <span>{emiData.totalMonths} installments</span>
              </span>
            )}
            {isValid && (
              <button
                type="button"
                className="copy-summary-button"
                onClick={handleCopySummary}
                aria-label="Copy EMI summary to clipboard"
              >
                {copied ? (
                  <>
                    <Check size={13} strokeWidth={2.4} aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} strokeWidth={2.2} aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <div className="emi-amount" aria-live="polite">
          {isValid ? formatCurrency(emiData.monthlyEmi) : '—'}
        </div>

        <p className="emi-caption">Your estimated monthly loan installment.</p>
      </div>

      {!isValid && (
        <div className="results-warning" role="status">
          <Info size={16} strokeWidth={2.2} aria-hidden="true" />
          <span>
            Please fix the highlighted input fields to view your updated EMI
            breakdown.
          </span>
        </div>
      )}

      <div className="summary-grid">
        <div className="summary-item">
          <span className="summary-label">Principal Amount</span>
          <span className="summary-value">
            {isValid ? formatCurrency(emiData.principal) : '—'}
          </span>
        </div>

        <div className="summary-item summary-item-accent">
          <span className="summary-label">Total Interest Payable</span>
          <span className="summary-value summary-value-interest">
            {isValid ? formatCurrency(emiData.totalInterest) : '—'}
          </span>
        </div>

        <div className="summary-item summary-item-total">
          <span className="summary-label">
            Total Payment <span className="summary-sub">(Principal + Interest)</span>
          </span>
          <span className="summary-value">
            {isValid ? formatCurrency(emiData.totalPayment) : '—'}
          </span>
        </div>
      </div>

      <PaymentBreakdown
        principal={emiData.principal}
        totalInterest={emiData.totalInterest}
        principalPercent={emiData.principalPercent}
        interestPercent={emiData.interestPercent}
        isValid={isValid}
      />
    </section>
  );
}
