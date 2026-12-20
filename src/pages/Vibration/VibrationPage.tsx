import React, { useState } from 'react';
import { Trash2, Vibrate, Zap } from 'lucide-react';
import { useSimulation } from '../../hooks/useSimulation';
import { SmartShoe3D } from '../../components/shoe/SmartShoe3D';
import { ComponentId } from '../../types/simulation';
import { RiskStatusBadge } from '../../components/alerts/RiskStatusBadge';

export const VibrationPage: React.FC = () => {
  const {
    snapshot,
    liveClockRef,
    setScenario,
    triggerManualMotorTest,
    clearAlertHistory,
  } = useSimulation();
  const [selectedId, setSelectedId] = useState<ComponentId | null>('vibration-motor');

  const motorOn = snapshot.risk.motorActivated || snapshot.manualMotorTestActive;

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
            VISUAL MOTOR SIMULATION ONLY
          </span>
          <h1 className="section-heading">Vibration Alert &amp; Motor Driver Simulation</h1>
          <p className="section-subtext">
            Demonstrates how confirmed risk triggers the ESP32 GPIO signal, switches the
            isolated MOSFET motor driver, and visually activates the collar-mounted haptic
            motor. Browser animations do not physically vibrate.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => triggerManualMotorTest(3000)}
          >
            <Vibrate size={16} />
            Manual Visual Motor Test
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setScenario('slip')}
          >
            Simulate Potential Slip Event
          </button>
        </div>
      </div>

      {/* Warning Banner when Motor ON */}
      <div
        className="card"
        style={{
          borderColor: motorOn ? '#ef4444' : 'rgba(34, 197, 94, 0.35)',
          background: motorOn
            ? 'rgba(239, 68, 68, 0.14)'
            : 'rgba(21, 29, 43, 0.9)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: motorOn ? '#fca5a5' : '#4ade80' }}>
            {motorOn ? 'POTENTIAL BALANCE-LOSS RISK DETECTED' : 'NO CONFIRMED RISK'}
          </div>
          <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.25rem' }}>
            {motorOn ? 'VIBRATION ALERT ACTIVATED (VISUAL SIMULATION)' : 'MOTOR OFF'}
          </h2>
        </div>

        <RiskStatusBadge level={snapshot.risk.level} />
      </div>

      <div className="split-layout">
        {/* 3D Shoe focused on Motor & Driver */}
        <SmartShoe3D
          exploded
          selectedId={selectedId}
          onSelectComponent={setSelectedId}
          liveClockRef={liveClockRef}
          forceMotorVisualActive={motorOn}
        />

        {/* Electrical Control Chain */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.08rem' }}>
            ESP32 → Motor Driver → Haptic Actuator Chain
          </h3>

          <div className="card-subtle" style={{ borderColor: motorOn ? '#3b82f6' : 'var(--border-subtle)' }}>
            <div style={{ fontSize: '0.74rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
              1. ESP32 GPIO OUTPUT SIGNAL
            </div>
            <strong>{motorOn ? 'HIGH (3.3 V PWM Trigger)' : 'LOW (0 V Idle)'}</strong>
          </div>

          <div className="card-subtle" style={{ borderColor: motorOn ? '#f59e0b' : 'var(--border-subtle)' }}>
            <div style={{ fontSize: '0.74rem', color: '#fbbf24', fontWeight: 700 }}>
              2. MOSFET / TRANSISTOR DRIVER STAGE
            </div>
            <strong>{motorOn ? 'CONDUCTING (Battery → Motor)' : 'OPEN / CUTOFF'}</strong>
          </div>

          <div
            className="card-subtle"
            style={{
              position: 'relative',
              overflow: 'hidden',
              borderColor: motorOn ? '#ef4444' : 'var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.74rem', color: '#f87171', fontWeight: 700 }}>
                  3. COLLAR HAPTIC VIBRATION MOTOR
                </div>
                <strong>{motorOn ? 'VISUAL MOTOR ON' : 'MOTOR OFF'}</strong>
              </div>

              <div
                style={{
                  position: 'relative',
                  width: '44px',
                  height: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {motorOn && (
                  <span
                    className="vibration-ring"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: '50%',
                      border: '2px solid #ef4444',
                    }}
                  />
                )}
                <Zap size={20} color={motorOn ? '#ef4444' : '#64748b'} />
              </div>
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <strong>Placement Safety:</strong> The motor sits on the upper lateral heel
            collar, physically isolated from Heel, Mid-Foot, and Toe FSR sensors so haptic
            buzzing does not distort pressure measurements.
          </p>
        </div>
      </div>

      {/* Simulation Alert History */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '0.75rem',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
            Simulation Alert Event History ({snapshot.alertHistory.length})
          </h3>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '0.38rem 0.7rem', fontSize: '0.78rem' }}
            onClick={clearAlertHistory}
          >
            <Trash2 size={14} />
            Clear History
          </button>
        </div>

        {snapshot.alertHistory.length === 0 ? (
          <div className="card-subtle" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            No confirmed risk alerts logged yet. Switch to <strong>Simulated Potential Slip Event</strong>{' '}
            or <strong>Unstable Walking</strong> to observe multi-window confirmation log events here.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {snapshot.alertHistory.map((evt) => (
              <div
                key={evt.id}
                className="card-subtle"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  fontSize: '0.83rem',
                }}
              >
                <div>
                  <strong style={{ color: '#f87171' }}>{evt.scenarioLabel}</strong> ·{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {evt.timestamp} (sim t={evt.simTimeSec}s)
                  </span>
                  <div style={{ color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    {evt.reasons.join(' · ')}
                  </div>
                </div>
                <span className="badge badge-risk">VISUAL MOTOR ACTIVATED</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
