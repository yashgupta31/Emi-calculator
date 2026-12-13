import { describe, expect, it } from 'vitest';
import { calculateEMI, LOAN_LIMITS } from './calculateEMI.js';
import {
  formatCurrency,
  formatIndianNumber,
  formatIndianWords,
  parseNumericInput,
} from './formatCurrency.js';
import { validateAllInputs, validateField } from './validation.js';

describe('calculateEMI', () => {
  it('computes accurate EMI, interest, and totals for default inputs (₹5,00,000, 10%, 5 years)', () => {
    const result = calculateEMI(
      LOAN_LIMITS.principal.default,
      LOAN_LIMITS.interestRate.default,
      LOAN_LIMITS.tenureYears.default,
      12
    );

    expect(result.monthlyEmi).toBeCloseTo(10623.52236, 4);
    expect(formatCurrency(result.monthlyEmi)).toBe('₹10,624');
    expect(formatCurrency(result.totalInterest)).toBe('₹1,37,411');
    expect(formatCurrency(result.totalPayment)).toBe('₹6,37,411');
    expect(result.totalMonths).toBe(60);
    expect(result.principalPercent + result.interestPercent).toBeCloseTo(100, 6);
    expect(result.amortizationPreview).toHaveLength(12);
    expect(result.amortizationPreview[0].month).toBe(1);
    expect(result.amortizationPreview[11].month).toBe(12);
  });

  it('handles 0% interest rate without division by zero', () => {
    const result = calculateEMI(500000, 0, 5, 12);

    expect(result.monthlyEmi).toBeCloseTo(8333.333333, 5);
    expect(formatCurrency(result.monthlyEmi)).toBe('₹8,333');
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayment).toBe(500000);
    expect(result.principalPercent).toBe(100);
    expect(result.interestPercent).toBe(0);
    expect(result.amortizationPreview[0].interestPaid).toBe(0);
  });

  it('supports decimal annual interest rates accurately', () => {
    const result = calculateEMI(1250000, 8.75, 15, 180);

    expect(result.monthlyEmi).toBeCloseTo(12493.108133, 4);
    expect(formatCurrency(result.monthlyEmi)).toBe('₹12,493');
    expect(result.amortizationPreview[179].remainingBalance).toBeCloseTo(0, 4);
  });

  it('handles minimum and maximum boundary values cleanly', () => {
    const minResult = calculateEMI(
      LOAN_LIMITS.principal.min,
      LOAN_LIMITS.interestRate.min,
      LOAN_LIMITS.tenureYears.min,
      12
    );
    expect(formatCurrency(minResult.totalPayment)).toBe('₹1,000');
    expect(minResult.amortizationPreview[11].remainingBalance).toBeCloseTo(0, 6);

    const maxResult = calculateEMI(
      LOAN_LIMITS.principal.max,
      LOAN_LIMITS.interestRate.max,
      LOAN_LIMITS.tenureYears.max,
      360
    );
    expect(Number.isFinite(maxResult.monthlyEmi)).toBe(true);
    expect(maxResult.monthlyEmi).toBeCloseTo(250034.467385, 4);
    expect(maxResult.amortizationPreview[359].remainingBalance).toBeCloseTo(0, 3);
  });

  it('returns the full tenure schedule by default when scheduleMonths is omitted', () => {
    const result = calculateEMI(500000, 10, 5);
    expect(result.amortizationPreview).toHaveLength(60);
    expect(result.amortizationPreview[59].month).toBe(60);
    expect(result.amortizationPreview[59].remainingBalance).toBeCloseTo(0, 4);
  });

  it('returns safe zeroed fallback for invalid numeric arguments', () => {
    const invalid = calculateEMI(0, 10, 5);
    expect(invalid.monthlyEmi).toBe(0);
    expect(invalid.totalPayment).toBe(0);
    expect(invalid.amortizationPreview).toEqual([]);
  });
});

describe('formatCurrency & formatIndianWords', () => {
  it('formats Indian Rupee amounts and guards non-finite inputs', () => {
    expect(formatCurrency(500000)).toBe('₹5,00,000');
    expect(formatCurrency(10000000)).toBe('₹1,00,00,000');
    expect(formatCurrency(NaN)).toBe('₹0');
    expect(formatCurrency(Infinity)).toBe('₹0');
    expect(formatIndianNumber(10000000)).toBe('1,00,00,000');
  });

  it('formats INR amounts into readable Thousand/Lakh/Crore units', () => {
    expect(formatIndianWords(500)).toBe('');
    expect(formatIndianWords(25000)).toBe('25 Thousand');
    expect(formatIndianWords(100000)).toBe('1 Lakh');
    expect(formatIndianWords(500000)).toBe('5 Lakhs');
    expect(formatIndianWords(10000000)).toBe('1 Crore');
    expect(formatIndianWords(25000000)).toBe('2.5 Crores');
  });

  it('parses formatted strings with commas and rupee symbols', () => {
    expect(parseNumericInput('₹5,00,000')).toBe(500000);
    expect(parseNumericInput(' 10.25 ')).toBe(10.25);
    expect(Number.isNaN(parseNumericInput('abc'))).toBe(true);
    expect(Number.isNaN(parseNumericInput(''))).toBe(true);
  });
});

describe('validation', () => {
  it('accepts valid formatted inputs', () => {
    const res = validateAllInputs({
      principal: '5,00,000',
      interestRate: '10.5',
      tenureYears: '5',
    });
    expect(res.isAllValid).toBe(true);
    expect(res.values).toEqual({
      principal: 500000,
      interestRate: 10.5,
      tenureYears: 5,
    });
  });

  it('rejects empty, out-of-range, and fractional tenure inputs with clear messages', () => {
    expect(validateField('principal', '').error).toBe('Loan amount is required.');
    expect(validateField('principal', '999').isValid).toBe(false);
    expect(validateField('principal', '10000001').isValid).toBe(false);

    expect(validateField('interestRate', '').error).toBe('Interest rate is required.');
    expect(validateField('interestRate', '-0.5').isValid).toBe(false);
    expect(validateField('interestRate', '30.1').isValid).toBe(false);

    expect(validateField('tenureYears', '').error).toBe('Loan tenure is required.');
    expect(validateField('tenureYears', '0').isValid).toBe(false);
    expect(validateField('tenureYears', '31').isValid).toBe(false);
    expect(validateField('tenureYears', '5.5').isValid).toBe(false);
  });
});
