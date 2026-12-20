import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { RiskLevel } from '../../types/simulation';

interface RiskStatusBadgeProps {
  level: RiskLevel;
  compact?: boolean;
}

export const RiskStatusBadge: React.FC<RiskStatusBadgeProps> = ({
  level,
  compact = false,
}) => {
  if (level === 'RISK') {
    return (
      <span className="badge badge-risk" role="status" aria-live="polite">
        <ShieldAlert size={14} />
        {compact ? 'RED: RISK' : 'RED: POTENTIAL RISK CONFIRMED'}
      </span>
    );
  }

  if (level === 'UNCERTAIN') {
    return (
      <span className="badge badge-uncertain" role="status" aria-live="polite">
        <AlertTriangle size={14} />
        {compact ? 'AMBER: MONITOR' : 'AMBER: UNCERTAIN / MONITOR'}
      </span>
    );
  }

  return (
    <span className="badge badge-normal" role="status" aria-live="polite">
      <CheckCircle2 size={14} />
      {compact ? 'GREEN: NORMAL' : 'GREEN: NORMAL'}
    </span>
  );
};
