# EMI Calculator

A modern, responsive **Loan EMI Calculator** built with **React.js** and **Vite**, designed with a clean fintech interface for accurate Indian Rupee (INR) loan planning.

## Overview

The EMI Calculator computes monthly loan installments using the standard reducing-balance formula, providing an instant breakdown of Principal Amount, Total Interest Payable, Total Payment, visual principal-vs-interest ratio, and an optional first 12-month amortization preview.

## Features

- **Real-time EMI Calculation**: Instant recalculation as inputs or sliders change.
- **Synchronized Controls**: Interactive range sliders paired with controlled numeric inputs.
- **INR Currency Formatting**: Uses `Intl.NumberFormat('en-IN')` for authentic Indian numbering (`₹5,00,000`, `₹1,00,00,000`) plus a live Thousand/Lakh/Crore readability badge.
- **Comprehensive Input Validation**: Inline validation for empty, non-numeric, and out-of-range values with zero `NaN` or `Infinity` leakage.
- **0% Interest Handling**: Dedicated branch for 0% annual interest loans (`EMI = Principal / Months`) preventing division-by-zero errors.
- **Visual Payment Breakdown**: Pure-SVG donut chart and percentage breakdown separating principal and interest, plus one-click **Copy Summary** to clipboard.
- **Amortization Schedule**: Collapsible monthly breakdown showing principal, interest, EMI, and remaining balance, with a toggle between **First 12 Months** and **Full Tenure**.
- **One-Click Reset**: Restores default values (`₹5,00,000`, `10%`, `5 years`).
- **Responsive Design**: Two-column layout on desktop and single-column touch-friendly layout on tablet and mobile.

## Technology Stack

- **React 19** (Functional components, `useState`, `useMemo`)
- **Vite**
- **JavaScript (ES6+)**
- **CSS3** (Custom responsive styling and CSS variables)
- **Lucide React** (Icons)

## EMI Calculation Formula

The calculator uses the standard reducing-balance Equated Monthly Installment (EMI) formula:

$$\text{EMI} = \frac{P \times R \times (1 + R)^N}{(1 + R)^N - 1}$$

Where:
- **P** = Principal loan amount (INR)
- **R** = Monthly interest rate = `Annual Interest Rate / 12 / 100`
- **N** = Total number of monthly installments = `Loan Tenure (years) × 12`
- **Total Payment** = `EMI × N`
- **Total Interest Payable** = `Total Payment - P`

When `Annual Interest Rate = 0%`:
- `EMI = P / N`
- `Total Payment = P`
- `Total Interest = 0`

## Input Validation Rules

| Field | Minimum | Maximum | Notes |
| --- | --- | --- | --- |
| **Loan Amount** | ₹1,000 | ₹1,00,00,000 (₹1 Crore) | Positive number, formatted in INR |
| **Interest Rate (p.a.)** | 0% | 30% | Annual rate, supports decimal values |
| **Loan Tenure** | 1 year | 30 years | Whole years (12 to 360 months) |

## Example Calculation

For the default configuration:
- **Loan Amount (P)**: ₹5,00,000
- **Annual Interest Rate**: 10% (`R = 10 / 12 / 100 = 0.008333...`)
- **Loan Tenure**: 5 years (`N = 60` months)

Results:
- **Monthly EMI**: ₹10,624
- **Principal Amount**: ₹5,00,000 (78.4%)
- **Total Interest Payable**: ₹1,37,411 (21.6%)
- **Total Payment**: ₹6,37,411

## Installation & Commands

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

4. Run unit tests (Vitest):
   ```bash
   npm test
   ```

5. Run ESLint checks:
   ```bash
   npm run lint
   ```

6. Preview the production build locally:
   ```bash
   npm run preview
   ```
