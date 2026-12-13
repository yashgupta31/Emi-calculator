import { Calculator } from 'lucide-react';

export function Header() {
  return (
    <header className="app-header">
      <div className="container header-inner">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <Calculator size={22} strokeWidth={2.2} />
          </div>
          <div className="brand-text">
            <h1 className="brand-title">EMI Calculator</h1>
            <p className="brand-subtitle">Plan your loan with confidence.</p>
          </div>
        </div>

        <div className="header-badge" aria-label="Currency and calculation method">
          <span className="status-dot" aria-hidden="true" />
          <span>INR (₹) · Reducing Balance</span>
        </div>
      </div>
    </header>
  );
}
