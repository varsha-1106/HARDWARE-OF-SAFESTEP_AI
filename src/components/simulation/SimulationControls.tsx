import React from 'react';
import { Pause, Play, RotateCcw, Square } from 'lucide-react';
import { useSimulation } from '../../hooks/useSimulation';
import { WALKING_PROFILE_LIST } from '../../data/walkingProfiles';
import { MonitoringMode, ScenarioId, SimulationSpeed } from '../../types/simulation';
import { getPhaseLabel } from '../../simulation/pressure/pressureModel';

export const SimulationControls: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const {
    snapshot,
    play,
    pause,
    stop,
    reset,
    setSpeed,
    setScenario,
    setMonitoringMode,
  } = useSimulation();

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
        }}
      >
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
            Current Walking Phase
          </div>
          <strong style={{ color: 'var(--accent-cyan)', fontSize: '0.98rem' }}>
            {getPhaseLabel(snapshot.phase)}
          </strong>
        </div>

        {/* Playback Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          {snapshot.isPlaying ? (
            <button type="button" className="btn btn-secondary" onClick={pause}>
              <Pause size={15} />
              Pause
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={play}>
              <Play size={15} />
              {snapshot.simTimeSec > 0 ? 'Resume' : 'Start Walking'}
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={stop}>
            <Square size={14} />
            Stop
          </button>
          <button type="button" className="btn btn-secondary" onClick={reset}>
            <RotateCcw size={15} />
            Reset
          </button>
        </div>
      </div>

      {/* Speed & Monitoring Mode */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.85rem',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '0.6rem',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Speed:
          </span>
          {([
            [0.5, 'Slow (0.5x)'],
            [1, 'Normal (1x)'],
            [2, 'Fast (2x)'],
          ] as Array<[SimulationSpeed, string]>).map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={`btn ${snapshot.speed === val ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
              onClick={() => setSpeed(val)}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Monitoring:
          </span>
          {(['left', 'right', 'bilateral'] as MonitoringMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`btn ${snapshot.monitoringMode === mode ? 'btn-cyan' : 'btn-secondary'}`}
              style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem', textTransform: 'capitalize' }}
              onClick={() => setMonitoringMode(mode)}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Scenario Selector */}
      {!compact && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.5rem',
            paddingTop: '0.6rem',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          {WALKING_PROFILE_LIST.map((p) => {
            const active = snapshot.scenarioId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setScenario(p.id as ScenarioId)}
                style={{
                  textAlign: 'left',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  background: active
                    ? 'rgba(59, 130, 246, 0.2)'
                    : 'var(--bg-secondary)',
                  border: active
                    ? '1px solid rgba(59, 130, 246, 0.65)'
                    : '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    color: 'var(--accent-cyan)',
                  }}
                >
                  {p.code}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{p.shortName}</div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
