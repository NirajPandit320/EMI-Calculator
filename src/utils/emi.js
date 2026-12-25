const LOAN_LIMITS = {
  minimumAmount: 1_000,
  maximumAmount: 1_000_000_000,
  maximumRate: 50,
  maximumTenure: 30,
};

const INDIAN_LOCALE = 'en-IN';

export function calculateEmi({ amount, annualRate, tenureYears }) {
  const months = Math.round(tenureYears * 12);
  const monthlyRate = annualRate / 12 / 100;

  let monthlyEmi = amount / months;

  if (monthlyRate > 0) {
    const growth = (1 + monthlyRate) ** months;
    monthlyEmi = (amount * monthlyRate * growth) / (growth - 1);
  }

  monthlyEmi = Math.round(monthlyEmi);
  const totalRepayment = monthlyEmi * months;
  const totalInterest = Math.max(0, totalRepayment - amount);

  return { monthlyEmi, totalInterest, totalRepayment, months };
}

export function parseNumericInput(value) {
  if (typeof value === 'number') return value;

  const cleanedValue = String(value).replace(/,/g, '').trim();
  return cleanedValue === '' ? Number.NaN : Number(cleanedValue);
}

export function validateLoanInputs({ amount, annualRate, tenureYears }) {
  const values = {
    amount: parseNumericInput(amount),
    annualRate: parseNumericInput(annualRate),
    tenureYears: parseNumericInput(tenureYears),
  };
  const errors = {};

  if (!Number.isFinite(values.amount) || values.amount <= 0) {
    errors.amount = 'Enter a valid loan amount greater than 0.';
  } else if (values.amount < LOAN_LIMITS.minimumAmount) {
    errors.amount = 'Minimum loan amount is ₹1,000.';
  } else if (values.amount > LOAN_LIMITS.maximumAmount) {
    errors.amount = 'Loan amount cannot exceed ₹1,00,00,00,000.';
  }

  if (!Number.isFinite(values.annualRate) || values.annualRate < 0) {
    errors.annualRate = 'Enter a valid interest rate (0% or higher).';
  } else if (values.annualRate > LOAN_LIMITS.maximumRate) {
    errors.annualRate = 'Interest rate cannot exceed 50% per year.';
  }

  if (!Number.isInteger(values.tenureYears) || values.tenureYears < 1) {
    errors.tenureYears = 'Select a loan tenure of at least 1 year.';
  } else if (values.tenureYears > LOAN_LIMITS.maximumTenure) {
    errors.tenureYears = 'Loan tenure cannot exceed 30 years.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    values,
  };
}

export function formatCurrency(value, currencySymbol = '₹') {
  if (!Number.isFinite(value)) return `${currencySymbol}0`;
  return `${currencySymbol}${Math.round(value).toLocaleString(INDIAN_LOCALE)}`;
}

export function formatIndianNumber(value) {
  if (!Number.isFinite(value)) return '';
  return value.toLocaleString(INDIAN_LOCALE);
}
