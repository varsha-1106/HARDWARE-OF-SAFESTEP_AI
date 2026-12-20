import React from 'react';
import { useSimulation } from '../../hooks/useSimulation';
import { WALKING_PROFILES } from '../../data/walkingProfiles';
import { WalkingCharacter3D } from '../../components/simulation/WalkingCharacter3D';
import { SimulationControls } from '../../components/simulation/SimulationControls';
import { PlantarHeatmap } from '../../components/sensors/PlantarHeatmap';
import { RiskStatusBadge } from '../../components/alerts/RiskStatusBadge';
import { WalkingPhase } from '../../types/simulation';

const PHASE_STEPS: Array<{ id: WalkingPhase; title: string; desc: string }> = [
  {
    id: 'HEEL_STRIKE',
    title: '1. Heel Strike / Initial Contact',
    desc: 'Heel FSR loads first; MPU6050 records impact deceleration.',
  },
  {
    id: 'FOOT_FLAT',
    title: '2. Foot Flat / Loading Response',
    desc: 'Weight rolls forward across heel and midfoot arch.',
  },
  {
    id: 'MID_STANCE',
    title: '3. Mid-Stance',
    desc: 'Mid-Foot FSR supports steady body weight transfer.',
  },
  {
    id: 'TOE_OFF',
    title: '4. Toe-Off / Push-Off',
    desc: 'Toe FSR peaks sharply before swing clearance begins.',
  },
];

export const WalkingSimulatorPage: React.FC = () => {
  const { snapshot, liveClockRef } = useSimulation();
  const profile = WALKING_PROFILES[snapshot.scenarioId];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 className="section-heading">Interactive 3D Walking Simulation</h1>
        <p className="section-subtext">
          Watch how the wearer’s lower-body kinematics, 4-phase gait cycle, plantar
          pressure sensors, MPU6050 motion sensor, and simulated risk decision engine
          respond in real time.
        </p>
      </div>

      {/* Controls */}
      <SimulationControls />

      {/* Profile Explanation Banner */}
      <div
        className="card-subtle"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
        }}
      >
        <div>
          <div style={{ fontSize: '0.74rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
            {profile.code} · {profile.category}
          </div>
          <strong style={{ fontSize: '1rem' }}>{profile.name}</strong>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            {profile.summary}
          </p>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#cbd5e1' }}>
            {profile.clinicalNote}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem' }}>
          <RiskStatusBadge level={snapshot.risk.level} />
          <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            Motor Visual:{' '}
            <strong
              style={{
                color:
                  snapshot.risk.motorActivated || snapshot.manualMotorTestActive
                    ? '#f87171'
                    : '#4ade80',
              }}
            >
              {snapshot.risk.motorActivated || snapshot.manualMotorTestActive
                ? 'ON (ALERT)'
                : 'OFF'}
            </strong>
          </span>
        </div>
      </div>

      {/* 3D Walking Character + Synchronized Sensors */}
      <div className="split-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <WalkingCharacter3D liveClockRef={liveClockRef} />

          {/* 4-Phase Gait Cycle Timeline */}
          <div className="card">
            <h3 style={{ marginTop: 0, marginBottom: '0.7rem', fontSize: '0.96rem' }}>
              Synchronized 4-Phase Walking Cycle
            </h3>
            <div className="grid-4" style={{ gap: '0.6rem' }}>
              {PHASE_STEPS.map((st) => {
                const active = snapshot.phase === st.id;
                return (
                  <div
                    key={st.id}
                    className="card-subtle"
                    style={{
                      borderColor: active
                        ? 'var(--accent-cyan)'
                        : 'var(--border-subtle)',
                      background: active
                        ? 'rgba(34, 211, 238, 0.14)'
                        : 'var(--bg-secondary)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: active ? 'var(--accent-cyan)' : 'var(--text-primary)',
                      }}
                    >
                      {st.title}
                    </div>
                    <div
                      style={{
                        fontSize: '0.74rem',
                        color: 'var(--text-secondary)',
                        marginTop: '0.25rem',
                      }}
                    >
                      {st.desc}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h3 style={{ marginTop: 0, marginBottom: '0.75rem', fontSize: '1rem' }}>
              Live Plantar Pressure Heatmap (Simulated)
            </h3>
            <PlantarHeatmap
              leftPressure={snapshot.leftPressure}
              rightPressure={snapshot.rightPressure}
              monitoringMode={snapshot.monitoringMode}
            />
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0, marginBottom: '0.6rem', fontSize: '1rem' }}>
              Synchronized MPU6050 &amp; Risk Summary
            </h3>
            <div className="grid-2" style={{ gap: '0.6rem', fontSize: '0.84rem' }}>
              <div className="card-subtle">
                <div style={{ color: 'var(--text-secondary)' }}>Accel Magnitude</div>
                <strong style={{ fontSize: '1.05rem', color: '#22c55e' }}>
                  {snapshot.imu.accelMag} m/s²
                </strong>
              </div>
              <div className="card-subtle">
                <div style={{ color: 'var(--text-secondary)' }}>Angular Velocity</div>
                <strong style={{ fontSize: '1.05rem', color: '#22d3ee' }}>
                  {snapshot.imu.angularMag} °/s
                </strong>
              </div>
              <div className="card-subtle">
                <div style={{ color: 'var(--text-secondary)' }}>Baseline Deviation</div>
                <strong style={{ fontSize: '1.05rem' }}>
                  {snapshot.risk.deviationScore} / 100
                </strong>
              </div>
              <div className="card-subtle">
                <div style={{ color: 'var(--text-secondary)' }}>Abnormal Windows</div>
                <strong style={{ fontSize: '1.05rem' }}>
                  {snapshot.risk.consecutiveAbnormalWindows} /{' '}
                  {snapshot.risk.requiredWindows}
                </strong>
              </div>
            </div>
            <ul
              style={{
                margin: '0.75rem 0 0',
                paddingLeft: '1.1rem',
                fontSize: '0.83rem',
                color: 'var(--text-secondary)',
              }}
            >
              {snapshot.risk.reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
