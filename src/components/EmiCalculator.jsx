import { useId, useState } from "react";
import {
  calculateEmi,
  formatCurrency,
  formatIndianNumber,
  parseNumericInput,
  validateLoanInputs,
} from "../utils/emi";
import "./EmiCalculator.css";

const TENURE_OPTIONS = Array.from({ length: 30 }, (_, index) => index + 1);

export function EmiCalculator({
  defaultAmount = 1000000,
  defaultRate = 10.5,
  defaultTenureYears = 5,
  currencySymbol = "₹",
  onCalculate,
}) {
  const amountId = useId();
  const rateId = useId();
  const tenureId = useId();

  const [amountInput, setAmountInput] = useState(() =>
    formatIndianNumber(defaultAmount),
  );
  const [rateInput, setRateInput] = useState(() => String(defaultRate));
  const [tenureInput, setTenureInput] = useState(() =>
    String(defaultTenureYears),
  );

  const [errors, setErrors] = useState({});
  const [estimate, setEstimate] = useState(() => {
    const initial = calculateEmi({
      amount: defaultAmount,
      annualRate: defaultRate,
      tenureYears: defaultTenureYears,
    });
    return {
      ...initial,
      amount: defaultAmount,
      annualRate: defaultRate,
      tenureYears: defaultTenureYears,
    };
  });

  const values = {
    amount: amountInput,
    annualRate: rateInput,
    tenureYears: tenureInput,
  };

  const updateField = (field, setValue) => (event) => {
    const nextValue = event.target.value;
    setValue(nextValue);

    if (errors[field]) {
      const validation = validateLoanInputs({ ...values, [field]: nextValue });
      setErrors((current) => ({
        ...current,
        [field]: validation.errors[field],
      }));
    }
  };

  const handleAmountFocus = () => {
    const parsed = parseNumericInput(amountInput);
    if (Number.isFinite(parsed)) {
      setAmountInput(String(parsed));
    }
  };

  const handleAmountBlur = () => {
    const parsed = parseNumericInput(amountInput);
    if (Number.isFinite(parsed) && parsed > 0) {
      setAmountInput(formatIndianNumber(parsed));
    }
  };

  const handleAmountChange = updateField("amount", setAmountInput);
  const handleRateChange = updateField("annualRate", setRateInput);
  const handleTenureChange = updateField("tenureYears", setTenureInput);

  const handleSubmit = (event) => {
    event.preventDefault();

    const validation = validateLoanInputs({
      amount: amountInput,
      annualRate: rateInput,
      tenureYears: tenureInput,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const { amount, annualRate, tenureYears } = validation.values;
    const result = calculateEmi({ amount, annualRate, tenureYears });
    const nextEstimate = {
      ...result,
      amount,
      annualRate,
      tenureYears,
    };

    setEstimate(nextEstimate);
    if (onCalculate) {
      onCalculate(nextEstimate);
    }
  };

  const hasErrors = Boolean(
    errors.amount || errors.annualRate || errors.tenureYears,
  );
  const interestShare = estimate.totalRepayment
    ? Math.round((estimate.totalInterest / estimate.totalRepayment) * 100)
    : 0;

  return (
    <section
      className="emi-calculator"
      aria-labelledby="emi-calculator-heading"
    >
      <header className="emi-header">
        <p className="emi-kicker">PERSONAL FINANCE / 01</p>
        <h1 id="emi-calculator-heading" className="emi-title">
          Make the monthly number make sense.
        </h1>
        <p className="emi-subtitle">
          A simple loan estimate for the moment before you commit.
        </p>
      </header>

      <div className="emi-grid">
        <form
          className="emi-card emi-form-card"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="emi-card-heading">
            <span className="emi-step">01</span>
            <h2 className="emi-card-title">Loan details</h2>
          </div>

          <div className="emi-field">
            <label htmlFor={amountId} className="emi-label">
              Loan amount
            </label>
            <p className="emi-helper">How much are you borrowing?</p>
            <div
              className={`emi-input-wrap ${errors.amount ? "is-error" : ""}`}
            >
              <span className="emi-prefix" aria-hidden="true">
                {currencySymbol}
              </span>
              <input
                id={amountId}
                type="text"
                inputMode="numeric"
                className="emi-input"
                value={amountInput}
                onFocus={handleAmountFocus}
                onBlur={handleAmountBlur}
                onChange={handleAmountChange}
                placeholder="10,00,000"
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={
                  errors.amount ? `${amountId}-error` : undefined
                }
              />
            </div>
            {errors.amount && (
              <p
                id={`${amountId}-error`}
                className="emi-error-text"
                role="alert"
              >
                {errors.amount}
              </p>
            )}
          </div>

          <div className="emi-field-row">
            <div className="emi-field">
              <label htmlFor={rateId} className="emi-label">
                Interest rate
              </label>
              <p className="emi-helper">Yearly interest from the lender.</p>
              <div
                className={`emi-input-wrap ${errors.annualRate ? "is-error" : ""}`}
              >
                <input
                  id={rateId}
                  type="number"
                  step="0.1"
                  min="0"
                  max="50"
                  className="emi-input"
                  value={rateInput}
                  onChange={handleRateChange}
                  placeholder="10.5"
                  aria-invalid={Boolean(errors.annualRate)}
                  aria-describedby={
                    errors.annualRate ? `${rateId}-error` : undefined
                  }
                />
                <span className="emi-suffix" aria-hidden="true">
                  % per year
                </span>
              </div>
              {errors.annualRate && (
                <p
                  id={`${rateId}-error`}
                  className="emi-error-text"
                  role="alert"
                >
                  {errors.annualRate}
                </p>
              )}
            </div>

            <div className="emi-field">
              <label htmlFor={tenureId} className="emi-label">
                Loan tenure
              </label>
              <p className="emi-helper">How long will you be paying it back?</p>
              <div
                className={`emi-select-wrap ${errors.tenureYears ? "is-error" : ""}`}
              >
                <select
                  id={tenureId}
                  className="emi-select"
                  value={tenureInput}
                  onChange={handleTenureChange}
                  aria-invalid={Boolean(errors.tenureYears)}
                  aria-describedby={
                    errors.tenureYears ? `${tenureId}-error` : undefined
                  }
                >
                  {TENURE_OPTIONS.map((years) => (
                    <option key={years} value={years}>
                      {years} {years === 1 ? "year" : "years"}
                    </option>
                  ))}
                </select>
                <svg
                  className="emi-select-chevron"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M5.5 7.5L10 12L14.5 7.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              {errors.tenureYears && (
                <p
                  id={`${tenureId}-error`}
                  className="emi-error-text"
                  role="alert"
                >
                  {errors.tenureYears}
                </p>
              )}
            </div>
          </div>

          <div
            className={`emi-banner ${hasErrors ? "is-error" : "is-info"}`}
            role={hasErrors ? "alert" : "status"}
          >
            {hasErrors ? (
              <>
                <svg
                  className="emi-banner-icon"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-11.5a.75.75 0 011.5 0v4.25a.75.75 0 01-1.5 0V6.5zm.75 8a1 1 0 100-2 1 1 0 000 2z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>There&apos;s a number to fix above.</span>
              </>
            ) : (
              <>
                <svg
                  className="emi-banner-icon"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>Change any number to compare another option.</span>
              </>
            )}
          </div>

          <button type="submit" className="emi-submit-btn">
            Update estimate <span aria-hidden="true">↗</span>
          </button>
        </form>

        <aside className="emi-card emi-result-card" aria-live="polite">
          <div className="emi-card-heading">
            <span className="emi-step">02</span>
            <h2 className="emi-card-title">Your estimate</h2>
          </div>

          <p className="emi-result-note">
            Update the figures below to refresh this number.
          </p>

          <div className="emi-highlight-box">
            <span className="emi-highlight-label">Monthly EMI</span>
            <div className="emi-highlight-value">
              <span className="emi-highlight-amount">
                {formatCurrency(estimate.monthlyEmi, currencySymbol)}
              </span>
              <span className="emi-highlight-unit"> / month</span>
            </div>
          </div>

          <dl className="emi-breakdown">
            <div className="emi-breakdown-row">
              <dt>Principal / Loan amount</dt>
              <dd>{formatCurrency(estimate.amount, currencySymbol)}</dd>
            </div>
            <div className="emi-breakdown-row">
              <dt>Interest</dt>
              <dd>{formatCurrency(estimate.totalInterest, currencySymbol)}</dd>
            </div>
            <div className="emi-breakdown-row is-total">
              <dt>Total repayment</dt>
              <dd>{formatCurrency(estimate.totalRepayment, currencySymbol)}</dd>
            </div>
          </dl>

          <div
            className="emi-interest-meter"
            aria-label={`${interestShare}% of your repayment is interest`}
          >
            <div className="emi-meter-labels">
              <span>Principal</span>
              <span>Interest / {interestShare}%</span>
            </div>
            <div className="emi-meter-track" aria-hidden="true">
              <span style={{ width: `${100 - interestShare}%` }} />
            </div>
          </div>

          <p className="emi-summary-line">
            {estimate.months} monthly payments &middot; {estimate.annualRate}%
            annual rate &middot; {estimate.tenureYears}{" "}
            {estimate.tenureYears === 1 ? "year" : "years"}
          </p>

          <p className="emi-footnote">
            This is an estimate. Your lender&apos;s final terms may differ.
          </p>
        </aside>
      </div>
    </section>
  );
}

export default EmiCalculator;
