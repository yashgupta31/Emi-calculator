/**
 * Loan parameter bounds and default configuration.
 */
export const LOAN_LIMITS = {
  principal: {
    min: 1000,
    max: 10000000, // ₹1 Crore
    default: 500000, // ₹5,00,000
    step: 1000,
  },
  interestRate: {
    min: 0,
    max: 30,
    default: 10,
    step: 0.1,
  },
  tenureYears: {
    min: 1,
    max: 30,
    default: 5,
    step: 1,
  },
};

/**
 * Calculates reducing-balance loan EMI, totals, percentage breakdown,
 * and an optional first-N-months amortization schedule.
 *
 * Formula: EMI = P * R * (1 + R)^N / ((1 + R)^N - 1)
 * where R = annualRate / 12 / 100 and N = tenureYears * 12.
 *
 * @param {number} principal - Loan principal amount in INR
 * @param {number} annualRate - Annual interest rate percentage (0 to 30)
 * @param {number} tenureYears - Loan tenure in years (1 to 30)
 * @param {number} [scheduleMonths] - Number of leading monthly rows to compute (defaults to full tenure)
 * @returns {{
 *   monthlyEmi: number,
 *   totalInterest: number,
 *   totalPayment: number,
 *   principal: number,
 *   principalPercent: number,
 *   interestPercent: number,
 *   totalMonths: number,
 *   amortizationPreview: Array<{
 *     month: number,
 *     emi: number,
 *     principalPaid: number,
 *     interestPaid: number,
 *     remainingBalance: number
 *   }>
 * }}
 */
export function calculateEMI(
  principal,
  annualRate,
  tenureYears,
  scheduleMonths
) {
  const totalMonths = Math.round(tenureYears * 12);

  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(totalMonths) ||
    principal <= 0 ||
    annualRate < 0 ||
    totalMonths <= 0
  ) {
    return {
      monthlyEmi: 0,
      totalInterest: 0,
      totalPayment: 0,
      principal: 0,
      principalPercent: 100,
      interestPercent: 0,
      totalMonths: 0,
      amortizationPreview: [],
    };
  }

  let monthlyEmi;
  let totalPayment;
  let totalInterest;

  if (annualRate === 0) {
    // Handle 0% interest separately to avoid 0 / 0 division
    monthlyEmi = principal / totalMonths;
    totalPayment = principal;
    totalInterest = 0;
  } else {
    const monthlyRate = annualRate / 12 / 100;
    const growthFactor = Math.pow(1 + monthlyRate, totalMonths);
    const denominator = growthFactor - 1;

    if (denominator === 0 || !Number.isFinite(growthFactor)) {
      monthlyEmi = principal / totalMonths;
      totalPayment = principal;
      totalInterest = 0;
    } else {
      monthlyEmi = (principal * monthlyRate * growthFactor) / denominator;
      totalPayment = monthlyEmi * totalMonths;
      // Guard against tiny negative floating-point drift
      totalInterest = Math.max(0, totalPayment - principal);
    }
  }

  const safeTotalPayment = totalPayment > 0 ? totalPayment : principal;
  const principalPercent =
    safeTotalPayment > 0 ? (principal / safeTotalPayment) * 100 : 100;
  const interestPercent = Math.max(0, 100 - principalPercent);

  const rowsCount =
    typeof scheduleMonths === 'number' && Number.isFinite(scheduleMonths)
      ? Math.max(0, Math.floor(scheduleMonths))
      : totalMonths;

  const amortizationPreview = generateAmortizationPreview(
    principal,
    annualRate,
    monthlyEmi,
    totalMonths,
    rowsCount
  );

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
    principal,
    principalPercent,
    interestPercent,
    totalMonths,
    amortizationPreview,
  };
}

/**
 * Generates the leading monthly amortization breakdown separating principal and interest.
 */
function generateAmortizationPreview(
  principal,
  annualRate,
  monthlyEmi,
  totalMonths,
  maxMonths
) {
  const rows = [];
  const monthlyRate = annualRate / 12 / 100;
  const count = Math.min(totalMonths, maxMonths);
  let balance = principal;

  for (let month = 1; month <= count; month += 1) {
    const interestPaid = annualRate === 0 ? 0 : balance * monthlyRate;
    const rawPrincipalPaid = monthlyEmi - interestPaid;
    const principalPaid = Math.min(balance, Math.max(0, rawPrincipalPaid));
    balance = Math.max(0, balance - principalPaid);

    rows.push({
      month,
      emi: principalPaid + interestPaid,
      principalPaid,
      interestPaid,
      remainingBalance: balance,
    });
  }

  return rows;
}
