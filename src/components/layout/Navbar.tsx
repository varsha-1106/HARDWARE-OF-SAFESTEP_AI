import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  Cpu,
  ExternalLink,
  Footprints,
  Menu,
  Presentation,
  Radio,
  ShieldAlert,
  Sliders,
  Vibrate,
  Workflow,
  X,
  Info,
} from 'lucide-react';
import { useSimulation } from '../../hooks/useSimulation';

export const STREAMLIT_DASHBOARD_URL =
  'https://safestep-ai-c2d6rr6dd3ory4xg2sxewt.streamlit.app/';

export const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: Footprints },
  { path: '/shoe-explorer', label: 'Explore Shoe', icon: Cpu },
  { path: '/components', label: 'Components', icon: Cpu },
  { path: '/walking-simulation', label: 'Walking Sim', icon: Activity },
  { path: '/sensor-monitoring', label: 'Live Sensors', icon: Radio },
  { path: '/calibration', label: 'Calibration', icon: Sliders },
  { path: '/risk-detection', label: 'Risk Engine', icon: ShieldAlert },
  { path: '/vibration-alert', label: 'Vibration Alert', icon: Vibrate },
  { path: '/hardware-workflow', label: 'Workflow', icon: Workflow },
  { path: '/presentation', label: 'Guided Demo', icon: Presentation },
  { path: '/about', label: 'About', icon: Info },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { snapshot } = useSimulation();
  const isSim = snapshot.hardwareStatus.mode === 'SIMULATION';

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(8, 11, 18, 0.92)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      {/* Top Hardware Status & External Dashboard Strip */}
      <div
        style={{
          background: '#0d1320',
          borderBottom: '1px solid rgba(148, 163, 184, 0.12)',
          padding: '0.4rem 1.25rem',
        }}
      >
        <div
          style={{
            maxWidth: '1360px',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            fontSize: '0.78rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span
              className={isSim ? 'badge badge-sim' : 'badge badge-normal'}
              style={{ fontSize: '0.68rem', padding: '0.15rem 0.5rem' }}
            >
              {isSim
                ? 'NO PHYSICAL HARDWARE CONNECTED – SIMULATION MODE ACTIVE'
                : 'ESP32 SERIAL INTERFACE READY'}
            </span>
          </div>

          <a
            href={STREAMLIT_DASHBOARD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-cyan"
            style={{
              padding: '0.28rem 0.75rem',
              fontSize: '0.75rem',
              letterSpacing: '0.02em',
            }}
          >
            OPEN MAIN SAFESTEP AI DASHBOARD
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {/* Main Nav Row */}
      <div
        style={{
          maxWidth: '1360px',
          margin: '0 auto',
          padding: '0.65rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <NavLink
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            fontWeight: 800,
            fontSize: '1.05rem',
            letterSpacing: '-0.01em',
            whiteSpace: 'nowrap',
          }}
        >
          <span
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #3b82f6, #22d3ee)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#080b12',
            }}
          >
            <Footprints size={18} strokeWidth={2.5} />
          </span>
          <span>
            SAFESTEP <span style={{ color: 'var(--accent-cyan)' }}>AI</span>
          </span>
        </NavLink>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary Navigation"
          className="desktop-nav"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
          }}
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              style={({ isActive }) => ({
                padding: '0.38rem 0.65rem',
                borderRadius: '7px',
                fontSize: '0.8rem',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#ffffff' : 'var(--text-secondary)',
                background: isActive ? 'rgba(59, 130, 246, 0.22)' : 'transparent',
                border: isActive
                  ? '1px solid rgba(59, 130, 246, 0.45)'
                  : '1px solid transparent',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="btn btn-secondary mobile-nav-toggle"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          style={{ padding: '0.45rem 0.65rem' }}
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          style={{
            padding: '0.75rem 1.25rem 1.1rem',
            borderTop: '1px solid var(--border-subtle)',
            background: '#0b101b',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '0.45rem',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileOpen(false)}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.55rem 0.7rem',
                  borderRadius: '8px',
                  fontSize: '0.84rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? '#ffffff' : 'var(--text-secondary)',
                  background: isActive
                    ? 'rgba(59, 130, 246, 0.24)'
                    : 'rgba(21, 29, 43, 0.7)',
                  border: '1px solid var(--border-subtle)',
                })}
              >
                <Icon size={15} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      )}

      <style>{`
        .mobile-nav-toggle { display: none; }
        @media (max-width: 1120px) {
          .desktop-nav { display: none !important; }
          .mobile-nav-toggle { display: inline-flex !important; }
        }
      `}</style>
    </header>
  );
};
