import { ArrowUpRight } from 'lucide-react';
import { STREAMLIT_DASHBOARD_URL } from './Navbar';
export const Footer = () => (
  <footer className="site-footer">
    <p>
      <strong>SafeStep AI</strong> is an educational simulation. It does not provide a medical
      diagnosis or guarantee fall prevention.
    </p>
    <a
      href={STREAMLIT_DASHBOARD_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open main SafeStep AI dashboard"
    >
      Main dashboard <ArrowUpRight size={15} />
    </a>
  </footer>
);
