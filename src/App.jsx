import { useMemo, useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Header } from './components/Header';
import { LoanInput } from './components/LoanInput';
import { EmiResults } from './components/EmiResults';
import { AmortizationSummary } from './components/AmortizationSummary';
import { calculateEMI, LOAN_LIMITS } from './utils/calculateEMI';
import {
  formatCurrency,
  formatIndianNumber,
  formatIndianWords,
  parseNumericInput,
} from './utils/formatCurrency';
import { validateAllInputs } from './utils/validation';
import './App.css';

function getInitialInputs() {
  return {
    principal: formatIndianNumber(LOAN_LIMITS.principal.default),
    interestRate: String(LOAN_LIMITS.interestRate.default),
    tenureYears: String(LOAN_LIMITS.tenureYears.default),
  };
}

function getInitialSliders() {
  return {
    principal: LOAN_LIMITS.principal.default,
    interestRate: LOAN_LIMITS.interestRate.default,
    tenureYears: LOAN_LIMITS.tenureYears.default,
  };
}

const EMPTY_RESULT = {
  monthlyEmi: 0,
  totalInterest: 0,
  totalPayment: 0,
  principal: 0,
  principalPercent: 100,
  interestPercent: 0,
  totalMonths: 0,
  amortizationPreview: [],
};

export default function App() {
  const [inputs, setInputs] = useState(getInitialInputs);
  const [sliderValues, setSliderValues] = useState(getInitialSliders);

  const validation = useMemo(() => validateAllInputs(inputs), [inputs]);

  const emiData = useMemo(() => {
    if (!validation.isAllValid) {
      return EMPTY_RESULT;
    }

    return calculateEMI(
      validation.values.principal,
      validation.values.interestRate,
      validation.values.tenureYears
    );
  }, [validation]);

  const isAtDefault =
    sliderValues.principal === LOAN_LIMITS.principal.default &&
    sliderValues.interestRate === LOAN_LIMITS.interestRate.default &&
    sliderValues.tenureYears === LOAN_LIMITS.tenureYears.default &&
    inputs.principal === formatIndianNumber(LOAN_LIMITS.principal.default) &&
    inputs.interestRate === String(LOAN_LIMITS.interestRate.default) &&
    inputs.tenureYears === String(LOAN_LIMITS.tenureYears.default);

  function handleTextChange(field, rawValue) {
    setInputs((prev) => ({
      ...prev,
      [field]: rawValue,
    }));

    const parsed = parseNumericInput(rawValue);
    if (Number.isFinite(parsed)) {
      const { min, max } = LOAN_LIMITS[field];
      const clamped = Math.min(max, Math.max(min, parsed));
      setSliderValues((prev) => ({
        ...prev,
        [field]: clamped,
      }));
    }
  }

  function handleSliderChange(field, numericValue) {
    setSliderValues((prev) => ({
      ...prev,
      [field]: numericValue,
    }));

    setInputs((prev) => ({
      ...prev,
      [field]:
        field === 'principal'
          ? formatIndianNumber(numericValue)
          : String(numericValue),
    }));
  }

  function handlePrincipalFocus() {
    const parsed = parseNumericInput(inputs.principal);
    if (Number.isFinite(parsed) && inputs.principal.includes(',')) {
      setInputs((prev) => ({
        ...prev,
        principal: String(parsed),
      }));
    }
  }

  function handlePrincipalBlur() {
    const parsed = parseNumericInput(inputs.principal);
    if (Number.isFinite(parsed) && parsed >= 0) {
      setInputs((prev) => ({
        ...prev,
        principal: formatIndianNumber(parsed),
      }));
    }
  }

  function handleReset() {
    setInputs(getInitialInputs());
    setSliderValues(getInitialSliders());
  }

  const principalWordsHint =
    validation.values.principal !== null && !validation.errors.principal
      ? formatIndianWords(validation.values.principal)
      : null;

  const tenureMonthsHint =
    validation.values.tenureYears !== null &&
    !validation.errors.tenureYears &&
    validation.values.tenureYears >= 1
      ? `${validation.values.tenureYears * 12} mo`
      : null;

  return (
    <div className="app-shell">
      <Header />

      <main className="main-content">
        <div className="container">
          <div className="calculator-grid">
            <section className="card inputs-card" aria-label="Loan Details">
              <div className="card-header">
                <div className="card-title-group">
                  <span className="card-icon" aria-hidden="true">
                    <SlidersHorizontal size={18} strokeWidth={2.2} />
                  </span>
                  <div>
                    <h2 className="card-title">Loan Details</h2>
                    <p className="card-subtitle">
                      Adjust the sliders or enter values directly
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="reset-button"
                  onClick={handleReset}
                  disabled={isAtDefault}
                  aria-label="Reset loan inputs to default values"
                >
                  <RotateCcw size={15} strokeWidth={2.2} aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="inputs-stack">
                <LoanInput
                  id="loan-amount"
                  label="Loan Amount"
                  hint="Principal borrowed in INR"
                  value={inputs.principal}
                  sliderValue={sliderValues.principal}
                  ariaValueText={formatCurrency(sliderValues.principal)}
                  min={LOAN_LIMITS.principal.min}
                  max={LOAN_LIMITS.principal.max}
                  step={LOAN_LIMITS.principal.step}
                  prefix="₹"
                  minLabel="₹1,000"
                  maxLabel="₹1 Cr"
                  inputMode="numeric"
                  helperBadge={principalWordsHint}
                  error={validation.errors.principal}
                  onInputChange={(val) => handleTextChange('principal', val)}
                  onSliderChange={(val) => handleSliderChange('principal', val)}
                  onFocus={handlePrincipalFocus}
                  onBlur={handlePrincipalBlur}
                />

                <LoanInput
                  id="interest-rate"
                  label="Interest Rate (p.a.)"
                  hint="Annual interest rate (%)"
                  value={inputs.interestRate}
                  sliderValue={sliderValues.interestRate}
                  ariaValueText={`${sliderValues.interestRate} percent per annum`}
                  min={LOAN_LIMITS.interestRate.min}
                  max={LOAN_LIMITS.interestRate.max}
                  step={LOAN_LIMITS.interestRate.step}
                  suffix="%"
                  minLabel="0%"
                  maxLabel="30%"
                  inputMode="decimal"
                  error={validation.errors.interestRate}
                  onInputChange={(val) => handleTextChange('interestRate', val)}
                  onSliderChange={(val) =>
                    handleSliderChange('interestRate', val)
                  }
                />

                <LoanInput
                  id="loan-tenure"
                  label="Loan Tenure"
                  hint="Repayment duration in years"
                  value={inputs.tenureYears}
                  sliderValue={sliderValues.tenureYears}
                  ariaValueText={`${sliderValues.tenureYears} ${
                    sliderValues.tenureYears === 1 ? 'year' : 'years'
                  }`}
                  min={LOAN_LIMITS.tenureYears.min}
                  max={LOAN_LIMITS.tenureYears.max}
                  step={LOAN_LIMITS.tenureYears.step}
                  suffix="Yr"
                  minLabel="1 Year"
                  maxLabel="30 Years"
                  inputMode="numeric"
                  helperBadge={tenureMonthsHint}
                  error={validation.errors.tenureYears}
                  onInputChange={(val) => handleTextChange('tenureYears', val)}
                  onSliderChange={(val) =>
                    handleSliderChange('tenureYears', val)
                  }
                />
              </div>
            </section>

            <div className="results-column">
              <EmiResults
                emiData={emiData}
                isValid={validation.isAllValid}
                annualRate={validation.values.interestRate}
                tenureYears={validation.values.tenureYears}
              />
              <AmortizationSummary
                schedule={emiData.amortizationPreview}
                isValid={validation.isAllValid}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
