const inrCurrencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrCurrencyPreciseFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

/**
 * Formats a numeric value as Indian Rupees (e.g., ₹5,00,000).
 * Safely guards against NaN or Infinity.
 *
 * @param {number} value
 * @param {{ showDecimals?: boolean }} [options]
 * @returns {string}
 */
export function formatCurrency(value, options = {}) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '₹0';
  }

  const safeValue = Math.abs(value) < 0.005 ? 0 : value;
  return options.showDecimals
    ? inrCurrencyPreciseFormatter.format(safeValue)
    : inrCurrencyFormatter.format(Math.round(safeValue));
}

/**
 * Formats a plain number using Indian numbering system grouping (e.g., 5,00,000).
 *
 * @param {number} value
 * @returns {string}
 */
export function formatIndianNumber(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '';
  }
  return inrNumberFormatter.format(value);
}

/**
 * Parses a user-entered string (which may contain commas, ₹ symbol, or spaces)
 * into a finite number, or returns NaN if invalid.
 *
 * @param {string} rawValue
 * @returns {number}
 */
export function parseNumericInput(rawValue) {
  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) ? rawValue : NaN;
  }

  if (typeof rawValue !== 'string') {
    return NaN;
  }

  const cleaned = rawValue.replace(/[₹,\s]/g, '').trim();
  if (cleaned === '' || !/^-?\d*(\.\d+)?$/.test(cleaned) || cleaned === '.') {
    return NaN;
  }

  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : NaN;
}

/**
 * Formats an INR amount into a compact Indian unit label (e.g., "5 Lakhs", "1 Crore").
 * Returns an empty string for values below 1,000 or non-finite values.
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatIndianWords(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 1000) {
    return '';
  }

  if (amount >= 10000000) {
    const crores = Number((amount / 10000000).toFixed(2));
    return `${crores} ${crores === 1 ? 'Crore' : 'Crores'}`;
  }

  if (amount >= 100000) {
    const lakhs = Number((amount / 100000).toFixed(2));
    return `${lakhs} ${lakhs === 1 ? 'Lakh' : 'Lakhs'}`;
  }

  const thousands = Number((amount / 1000).toFixed(2));
  return `${thousands} Thousand`;
}
