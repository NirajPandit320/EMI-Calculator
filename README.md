# EMI Calculator

A responsive React application that helps people estimate the monthly cost of a loan before making a borrowing decision.

The calculator accepts a loan amount, annual interest rate, and repayment tenure. It returns the monthly EMI, total interest, total repayment, and a small principal-versus-interest breakdown.

## Features

- Indian number formatting with the rupee symbol
- Live validation for all loan inputs
- Zero-interest loan support
- Tenures from 1 to 30 years
- Loan amounts from ₹1,000 to ₹1,00,00,00,000
- Interest rates from 0% to 50% per year
- Responsive layout for desktop, tablet, and mobile screens
- Accessible labels, error messages, and live estimate updates

## Tech stack

- React 19
- Vite
- Plain CSS
- JavaScript modules

## Getting started

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Vite will print the local development URL in the terminal.

## Available scripts

```bash
npm run dev      # Start the development server
npm run lint     # Check the source with ESLint
npm run build    # Create a production build
npm run preview  # Preview the production build locally
```

## How the calculation works

For an interest-bearing loan, the monthly EMI uses the standard reducing-balance formula:

```text
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
```

Where:

- `P` is the principal loan amount
- `r` is the monthly interest rate
- `n` is the number of monthly payments

The displayed EMI is rounded to the nearest rupee. Total repayment is the rounded EMI multiplied by the number of payments, and total interest is the difference between total repayment and the principal.

## Project structure

```text
src/
├── components/
│   ├── EmiCalculator.jsx       # Calculator form and estimate panel
│   └── EmiCalculator.css       # Component styles and responsive layout
├── utils/
│   └── emi.js                  # EMI calculation, validation, and formatting
├── App.jsx                     # Application entry component
├── index.css                   # Global styles and page shell
└── main.jsx                    # React bootstrap
```

The calculation logic is kept in `src/utils/emi.js` so it remains separate from the form UI and can be reused or tested independently.

## Notes

This tool provides an estimate for comparison purposes. Actual repayment terms can vary by lender, fees, taxes, and approval conditions.
