import { LOAN_LIMITS } from './calculateEMI.js';
import { formatCurrency, parseNumericInput } from './formatCurrency.js';

/**
 * Validates a single loan input field and returns a parsed value or an error message.
 *
 * @param {'principal' | 'interestRate' | 'tenureYears'} field
 * @param {string} rawValue
 * @returns {{ isValid: boolean, value: number | null, error: string }}
 */
export function validateField(field, rawValue) {
  const trimmed = typeof rawValue === 'string' ? rawValue.trim() : '';

  if (trimmed === '') {
    return {
      isValid: false,
      value: null,
      error: getRequiredMessage(field),
    };
  }

  const parsed = parseNumericInput(trimmed);

  if (!Number.isFinite(parsed)) {
    return {
      isValid: false,
      value: null,
      error: 'Please enter a valid number.',
    };
  }

  if (field === 'principal') {
    const { min, max } = LOAN_LIMITS.principal;
    if (parsed < min) {
      return {
        isValid: false,
        value: parsed,
        error: `Minimum loan amount is ${formatCurrency(min)}.`,
      };
    }
    if (parsed > max) {
      return {
        isValid: false,
        value: parsed,
        error: `Maximum loan amount is ${formatCurrency(max)} (₹1 Crore).`,
      };
    }
    return { isValid: true, value: parsed, error: '' };
  }

  if (field === 'interestRate') {
    const { min, max } = LOAN_LIMITS.interestRate;
    if (parsed < min || parsed > max) {
      return {
        isValid: false,
        value: parsed,
        error: `Interest rate must be between ${min}% and ${max}%.`,
      };
    }
    return { isValid: true, value: parsed, error: '' };
  }

  if (field === 'tenureYears') {
    const { min, max } = LOAN_LIMITS.tenureYears;
    if (parsed < min || parsed > max) {
      return {
        isValid: false,
        value: parsed,
        error: `Loan tenure must be between ${min} and ${max} years.`,
      };
    }
    if (!Number.isInteger(parsed)) {
      return {
        isValid: false,
        value: parsed,
        error: 'Please enter loan tenure in whole years (1 to 30).',
      };
    }
    return { isValid: true, value: parsed, error: '' };
  }

  return { isValid: false, value: null, error: 'Invalid input field.' };
}

function getRequiredMessage(field) {
  switch (field) {
    case 'principal':
      return 'Loan amount is required.';
    case 'interestRate':
      return 'Interest rate is required.';
    case 'tenureYears':
      return 'Loan tenure is required.';
    default:
      return 'This field is required.';
  }
}

/**
 * Validates all three loan inputs together.
 *
 * @param {{ principal: string, interestRate: string, tenureYears: string }} inputs
 */
export function validateAllInputs(inputs) {
  const principalResult = validateField('principal', inputs.principal);
  const interestRateResult = validateField('interestRate', inputs.interestRate);
  const tenureYearsResult = validateField('tenureYears', inputs.tenureYears);

  const isAllValid =
    principalResult.isValid &&
    interestRateResult.isValid &&
    tenureYearsResult.isValid;

  return {
    isAllValid,
    values: {
      principal: principalResult.value,
      interestRate: interestRateResult.value,
      tenureYears: tenureYearsResult.value,
    },
    errors: {
      principal: principalResult.error,
      interestRate: interestRateResult.error,
      tenureYears: tenureYearsResult.error,
    },
  };
}
