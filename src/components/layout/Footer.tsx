import React from 'react';
import { ExternalLink } from 'lucide-react';
import { STREAMLIT_DASHBOARD_URL } from './Navbar';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-subtle)',
        background: '#0a0f18',
        padding: '1.5rem 1.25rem',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          maxWidth: '1360px',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          fontSize: '0.82rem',
          color: 'var(--text-secondary)',
        }}
      >
        <div>
          <strong style={{ color: 'var(--text-primary)' }}>
            SafeStep AI – Interactive Smart Footwear &amp; Hardware Simulator
          </strong>
          <p style={{ margin: '0.25rem 0 0', maxWidth: '72ch' }}>
            Educational hardware visualization and gait-monitoring simulation.
            Displayed sensor data, risk decisions, and motor cues are simulated unless
            live ESP32 hardware is explicitly connected. Not a medical device; does not
            provide medical diagnosis or guaranteed fall prevention.
          </p>
        </div>

        <a
          href={STREAMLIT_DASHBOARD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          style={{ fontSize: '0.8rem' }}
        >
          OPEN MAIN SAFESTEP AI DASHBOARD
          <ExternalLink size={14} />
        </a>
      </div>
    </footer>
  );
};
