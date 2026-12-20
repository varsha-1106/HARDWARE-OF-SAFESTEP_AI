import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { NAV_ITEMS } from './Navbar';
import { useSimulation } from '../../hooks/useSimulation';
import { WALKING_PROFILES } from '../../data/walkingProfiles';
import { RiskStatusBadge } from '../alerts/RiskStatusBadge';

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const { snapshot } = useSimulation();
  const current = NAV_ITEMS.find((i) => i.path === location.pathname);
  const profile = WALKING_PROFILES[snapshot.scenarioId];

  if (location.pathname === '/') {
    return null;
  }

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        padding: '0.6rem 0.9rem',
        marginBottom: '1.25rem',
        background: 'rgba(17, 24, 39, 0.75)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.82rem',
      }}
    >
      <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            color: 'var(--text-secondary)',
          }}
        >
          <Home size={14} />
          Home
        </Link>
        <ChevronRight size={14} color="var(--text-muted)" />
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
          {current ? current.label : 'Module'}
        </span>
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
          Active Scenario: <strong style={{ color: '#f8fafc' }}>{profile.shortName}</strong>
        </span>
        <RiskStatusBadge level={snapshot.risk.level} compact />
      </div>
    </div>
  );
};
