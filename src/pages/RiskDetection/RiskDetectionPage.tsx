import React from 'react';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { useSimulation } from '../../hooks/useSimulation';
import { SimulationControls } from '../../components/simulation/SimulationControls';
import { RiskStatusBadge } from '../../components/alerts/RiskStatusBadge';

const PIPELINE_STAGES = [
  '1. Sensor Data',
  '2. Data Preprocessing',
  '3. Feature Extraction',
  '4. Personalized Baseline Comparison',
  '5. Risk Assessment',
  '6. Uncertainty Check',
  '7. Final Decision',
];

export const RiskDetectionPage: React.FC = () => {
  const { snapshot, updateRiskConfig } = useSimulation();
  const { risk, riskConfig } = snapshot;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div>
          <span className="badge badge-sim" style={{ marginBottom: '0.4rem' }}>
            SIMULATED RISK-DECISION ENGINE
          </span>
          <h1 className="section-heading">AI Risk Detection Simulation</h1>
          <p className="section-subtext">
            Transparent rule-based demonstration showing how multi-window confirmation
            separates normal personalized gait variations from sustained balance-loss
            anomalies.
          </p>
        </div>

        <RiskStatusBadge level={risk.level} />
      </div>

      {/* Honest Disclaimer */}
      <div
        className="card-subtle"
        style={{
          borderLeft: '3px solid var(--accent-cyan)',
          fontSize: '0.84rem',
          color: 'var(--text-secondary)',
        }}
      >
        <strong style={{ color: 'var(--text-primary)' }}>
          Transparency Notice:
        </strong>{' '}
        This page demonstrates a <strong>Simulated Risk-Decision Engine</strong> rather
        than a clinically validated or trained ML model. No fabricated accuracy
        percentages or fake training metrics are displayed, and no medical diagnosis is
        claimed.
      </div>

      <SimulationControls />

      {/* Animated Pipeline */}
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.08rem' }}>
          Animated Decision Pipeline
        </h2>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          {PIPELINE_STAGES.map((stage, idx) => {
            const active = idx <= risk.activeStageIndex;
            const isFinal = idx === PIPELINE_STAGES.length - 1;
            const borderColor = isFinal
              ? risk.level === 'RISK'
                ? '#ef4444'
                : risk.level === 'UNCERTAIN'
                ? '#f59e0b'
                : '#22c55e'
              : active
              ? '#22d3ee'
              : 'var(--border-subtle)';

            return (
              <React.Fragment key={stage}>
                <div
                  className="card-subtle"
                  style={{
                    borderColor,
                    background: active
                      ? 'rgba(59, 130, 246, 0.16)'
                      : 'var(--bg-secondary)',
                    fontSize: '0.8rem',
                    fontWeight: active ? 700 : 500,
                    padding: '0.6rem 0.8rem',
                  }}
                >
                  {stage}
                </div>
                {idx < PIPELINE_STAGES.length - 1 && (
                  <ArrowRight size={15} color="var(--text-muted)" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Decision Reasoning & Configurable Rules */}
      <div className="grid-2">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldAlert size={19} color="var(--accent-cyan)" />
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Why the Engine Reached This Decision
            </h2>
          </div>

          <div className="grid-2" style={{ gap: '0.6rem' }}>
            <div className="card-subtle">
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                Deviation Score
              </div>
              <strong style={{ fontSize: '1.25rem' }}>
                {risk.deviationScore} / 100
              </strong>
            </div>
            <div className="card-subtle">
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                Consecutive Abnormal Windows
              </div>
              <strong style={{ fontSize: '1.25rem' }}>
                {risk.consecutiveAbnormalWindows} / {risk.requiredWindows}
              </strong>
            </div>
          </div>

          <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            {risk.reasons.map((r, idx) => (
              <li key={idx} style={{ marginBottom: '0.3rem' }}>
                {r}
              </li>
            ))}
          </ul>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
            Configurable Demonstration Thresholds
          </h2>

          <div>
            <label
              htmlFor="uncertain-thresh"
              style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}
            >
              <span>Uncertain / Monitor Threshold (Amber)</span>
              <strong>{riskConfig.uncertainThreshold}</strong>
            </label>
            <input
              id="uncertain-thresh"
              type="range"
              min={8}
              max={40}
              value={riskConfig.uncertainThreshold}
              onChange={(e) =>
                updateRiskConfig({ uncertainThreshold: Number(e.target.value) })
              }
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label
              htmlFor="risk-thresh"
              style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}
            >
              <span>Risk Confirmation Threshold (Red)</span>
              <strong>{riskConfig.deviationThreshold}</strong>
            </label>
            <input
              id="risk-thresh"
              type="range"
              min={20}
              max={75}
              value={riskConfig.deviationThreshold}
              onChange={(e) =>
                updateRiskConfig({ deviationThreshold: Number(e.target.value) })
              }
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label
              htmlFor="consec-windows"
              style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}
            >
              <span>Required Consecutive Abnormal Windows</span>
              <strong>{riskConfig.requiredConsecutiveWindows}</strong>
            </label>
            <input
              id="consec-windows"
              type="range"
              min={1}
              max={6}
              value={riskConfig.requiredConsecutiveWindows}
              onChange={(e) =>
                updateRiskConfig({
                  requiredConsecutiveWindows: Number(e.target.value),
                })
              }
              style={{ width: '100%' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
