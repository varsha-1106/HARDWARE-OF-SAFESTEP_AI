import React from 'react';
import { Pause, Play, RotateCcw, Square, SlidersHorizontal } from 'lucide-react';
import { useSimulation } from '../../hooks/useSimulation';
import { WALKING_PROFILE_LIST } from '../../data/walkingProfiles';
import { MonitoringMode, SimulationSpeed } from '../../types/simulation';
import { getPhaseLabel } from '../../simulation/pressure/pressureModel';

export function SimulationControls({
  compact = false,
  children,
}: React.PropsWithChildren<{ compact?: boolean }>) {
  const { snapshot, play, pause, stop, reset, setSpeed, setScenario, setMonitoringMode } =
    useSimulation();
  const [more, setMore] = React.useState(false);
  const playing = snapshot.isPlaying;
  return (
    <section className="sim-controls" aria-label="Simulation controls">
      {!compact && (
        <div className="profile-switch" role="group" aria-label="Walking profile">
          {WALKING_PROFILE_LIST.map((p) => (
            <button
              key={p.id}
              aria-pressed={snapshot.scenarioId === p.id}
              onClick={() => setScenario(p.id)}
            >
              <span>{p.code.slice(-1)}</span>
              {p.shortName}
            </button>
          ))}
        </div>
      )}
      <div className="playback">
        <div className="transport">
          <button className="btn btn-primary" onClick={playing ? pause : play}>
            {playing ? (
              <Pause size={15} fill="currentColor" />
            ) : (
              <Play size={15} fill="currentColor" />
            )}
            {playing ? 'Pause' : snapshot.simTimeSec ? 'Resume' : 'Start walking'}
          </button>
          <button title="Stop" aria-label="Stop" onClick={stop}>
            <Square size={15} />
          </button>
          <button title="Reset" aria-label="Reset" onClick={reset}>
            <RotateCcw size={16} />
          </button>
        </div>
        <label>
          Speed
          <select
            value={snapshot.speed}
            onChange={(e) => setSpeed(Number(e.target.value) as SimulationSpeed)}
          >
            {[0.5, 1, 2].map((v) => (
              <option key={v} value={v}>
                {v}×
              </option>
            ))}
          </select>
        </label>
        <button
          className="btn btn-secondary more-settings"
          title="Simulation settings"
          aria-label="Simulation settings"
          aria-expanded={more}
          onClick={() => setMore(!more)}
        >
          <SlidersHorizontal size={17} />
        </button>
        <label>
          Monitoring
          <select
            value={snapshot.monitoringMode}
            onChange={(e) => setMonitoringMode(e.target.value as MonitoringMode)}
          >
            <option value="bilateral">Both feet</option>
            <option value="left">Left</option>
            <option value="right">Right</option>
          </select>
        </label>
        {children ?? <strong className="phase-text">{getPhaseLabel(snapshot.phase)}</strong>}
      </div>
    </section>
  );
}
