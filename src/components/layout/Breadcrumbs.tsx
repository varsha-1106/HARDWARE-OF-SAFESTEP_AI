import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Connection, NAV_ITEMS } from './Navbar';
import { useSimulation } from '../../hooks/useSimulation';
import { WALKING_PROFILES } from '../../data/walkingProfiles';
import { RiskStatusBadge } from '../alerts/RiskStatusBadge';

export function Breadcrumbs() {
  const path = useLocation().pathname.replace(/\/$/, '') || '/';
  const { snapshot } = useSimulation();
  const current = NAV_ITEMS.find((i) => i.path === path);
  return (
    <div className="context-bar">
      <nav aria-label="Breadcrumb">
        <Link to="/">SafeStep AI</Link>
        <ChevronRight size={14} />
        {current?.label ?? 'Home'}
      </nav>
      <div>
        <Connection />
        {path !== '/' && (
          <>
            <span className="context-profile">
              {WALKING_PROFILES[snapshot.scenarioId].shortName}
            </span>
            <RiskStatusBadge level={snapshot.risk.level} compact />
          </>
        )}
      </div>
    </div>
  );
}
