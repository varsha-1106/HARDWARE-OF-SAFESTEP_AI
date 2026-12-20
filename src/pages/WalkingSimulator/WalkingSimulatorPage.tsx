import { Play, History, Maximize2, Columns2 } from 'lucide-react';
import { LiveShoePanel } from '../../components/shoe/LiveShoe';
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
  const {
    snapshot: live,
    liveClockRef,
    triggerEvent,
    pause,
    play,
    triggerManualMotorTest,
  } = useSimulation();
  const [shoe, setShoe] = React.useState(
    () => new URLSearchParams(window.location.search).get('view') === 'solo'
  );
  const [view, setView] = React.useState('Perspective');
  const [index, setIndex] = React.useState<number | null>(null);
  const [running, setRunning] = React.useState(false);
  const frames = React.useRef<Array<{ data: typeof live; clock: typeof liveClockRef.current }>>([]);
  const replayClock = React.useRef(liveClockRef.current);
  React.useEffect(() => {
    const history = frames.current;
    const last = history[history.length - 1]?.data;
    if (live.simTimeSec === 0 || last?.scenarioId !== live.scenarioId) history.length = 0;
    if (!live.isPlaying || last?.simTimeSec === live.simTimeSec) return;
    // Retain the measurements and decision, without duplicating the chart histories.
    history.push({
      data: { ...live, telemetryHistory: [], alertHistory: [] },
      clock: {
        ...liveClockRef.current,
        manualStartMs: undefined,
        cycleProgress: live.cycleProgress,
        simTimeSec: live.simTimeSec,
        leftPressure: live.leftPressure,
        rightPressure: live.rightPressure,
        imu: live.imu,
        motorVisualActive: live.risk.motorActivated || live.manualMotorTestActive,
      },
    });
    while (history.length && live.simTimeSec - history[0].data.simTimeSec > 15) history.shift();
  }, [live, liveClockRef]);
  const recording = frames.current;
  const frame = index === null ? undefined : recording[index];
  const snapshot = frame?.data ?? live;
  React.useLayoutEffect(() => {
    if (frame) replayClock.current = frame.clock;
    if (!running || index === null || !frame) return;
    const next = recording[index + 1];
    if (!next) {
      setRunning(false);
      return;
    }
    const timer = window.setTimeout(
      () => setIndex(index + 1),
      (next.data.simTimeSec - frame.data.simTimeSec) * 2000
    );
    return () => window.clearTimeout(timer);
  }, [frame, running, index, recording]);
  const [strength, setStrength] = React.useState(90);
  const stage = (frame?.clock ?? liveClockRef.current).motion?.stage ?? 'Walking';
  const profile = WALKING_PROFILES[snapshot.scenarioId];

  const canTrigger = !frame && !['slip', 'unstable'].includes(snapshot.scenarioId);
  const demoRequested = React.useRef(
    new URLSearchParams(window.location.search).get('demo') === '1'
  );
  React.useEffect(() => {
    if (!demoRequested.current) return;
    if (!live.isPlaying || !canTrigger || stage !== 'Walking') {
      demoRequested.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      demoRequested.current = false;
      triggerEvent('demo', strength / 100);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [canTrigger, live.isPlaying, stage, strength, triggerEvent]);
  return (
    <div className="walking-page">
      <div className="walk-heading">
        <div>
          <h1 className="section-heading">
            <span className="sr-only">Interactive 3D </span>Walking simulation
          </h1>
          <p className="section-subtext">
            Follow the same stride on the walker and the instrumented shoe.
          </p>
        </div>
        {canTrigger && (
          <button
            className="btn btn-primary"
            disabled={stage !== 'Walking'}
            onClick={() => triggerEvent('demo', strength / 100)}
          >
            <Play size={15} fill="currentColor" />
            Walk → slip → recover
          </button>
        )}
      </div>

      {!frame && (
        <SimulationControls>
          {canTrigger && (
            <section className="event-actions" aria-label="Walking events">
              <label>
                Intensity{' '}
                <input
                  type="range"
                  min="20"
                  max="100"
                  step="5"
                  value={strength}
                  onChange={(e) => setStrength(Number(e.target.value))}
                />
                <output>{strength}%</output>
              </label>
              <button
                className="btn btn-secondary"
                disabled={stage !== 'Walking'}
                onClick={() => triggerEvent('imbalance', strength / 100)}
              >
                Imbalance
              </button>
              <button
                className="btn btn-cyan"
                disabled={stage !== 'Walking'}
                onClick={() => triggerEvent('slip', strength / 100)}
              >
                Trigger slip
              </button>
            </section>
          )}
        </SimulationControls>
      )}
      <section className="paired-demo card" aria-label="Walking and footwear simulation">
        <div
          className="pair-toolbar"
          style={{ display: 'flex', alignItems: 'center', gap: '.55rem', flexWrap: 'wrap' }}
        >
          <strong style={{ color: 'var(--accent-cyan)' }}>
            <i className="live-dot" />
            {frame ? 'Replay · ' : !live.isPlaying ? 'Paused · ' : ''}
            {stage} · {snapshot.simTimeSec.toFixed(2)} s
          </strong>
          <button className="btn btn-cyan" onClick={() => setShoe(!shoe)}>
            {shoe ? <Columns2 size={15} /> : <Maximize2 size={14} />}
            {shoe ? 'Show walker' : 'Shoe close-up'}
          </button>
          {!frame ? (
            <button
              className="btn btn-secondary"
              disabled={recording.length < 2}
              onClick={() => {
                pause();
                setIndex(0);
                setRunning(true);
              }}
            >
              <History size={15} />
              Replay last 15 s
            </button>
          ) : (
            <>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  if (index === recording.length - 1) setIndex(0);
                  setRunning(!running);
                }}
              >
                {running ? 'Pause replay' : 'Play at 0.5×'}
              </button>
              <button
                className="btn btn-cyan"
                onClick={() => {
                  setIndex(null);
                  setRunning(false);
                  play();
                }}
              >
                Return to live
              </button>
              <input
                aria-label="Replay position"
                type="range"
                style={{ width: '100%' }}
                min={0}
                max={recording.length - 1}
                value={index ?? 0}
                onChange={(e) => {
                  setRunning(false);
                  setIndex(Number(e.target.value));
                }}
              />
            </>
          )}
        </div>
        <LiveShoePanel
          liveClockRef={frame ? replayClock : liveClockRef}
          snapshot={snapshot}
          onTest={frame ? undefined : () => triggerManualMotorTest(2400)}
          walker={
            !shoe && (
              <WalkingCharacter3D view={view} liveClockRef={frame ? replayClock : liveClockRef} />
            )
          }
          walkerTools={
            <>
              <strong>Walker</strong>
              {!shoe && (
                <select
                  aria-label="Camera"
                  className="btn btn-secondary"
                  value={view}
                  onChange={(e) => setView(e.target.value)}
                >
                  {['Perspective', 'Side', 'Front', 'Shoes'].map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              )}
            </>
          }
          walkerReadings={
            <div className="walker-stats">
              <div className="card-subtle">
                Acceleration <strong>{snapshot.imu.accelMag.toFixed(1)} m/s²</strong>
              </div>
              <div className="card-subtle">
                Rotation <strong>{snapshot.imu.angularMag.toFixed(0)} °/s</strong>
              </div>
              <div className="card-subtle">
                Motor{' '}
                <strong
                  style={{
                    color:
                      snapshot.risk.motorActivated || snapshot.manualMotorTestActive
                        ? '#ff826d'
                        : '#70d5e4',
                  }}
                >
                  {snapshot.risk.motorActivated || snapshot.manualMotorTestActive ? 'ON' : 'OFF'}
                </strong>
              </div>
            </div>
          }
        />
      </section>
      {/* Profile Explanation Banner */}
      <div
        className="card-subtle profile-notes"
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

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: '0.35rem',
          }}
        >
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

      <div className="split-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div
            className="card-subtle"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '.65rem', fontSize: '.82rem' }}
          >
            <strong>Simulated signal</strong>
            <span>FSR + IMU → ESP32 →</span>
            <strong
              style={{
                color:
                  snapshot.risk.motorActivated || snapshot.manualMotorTestActive
                    ? '#f87171'
                    : 'var(--accent-cyan)',
              }}
            >
              {snapshot.risk.motorActivated || snapshot.manualMotorTestActive
                ? 'GPIO HIGH → MOSFET on → Vibration'
                : 'GPIO LOW → MOSFET off → Motor idle'}
            </strong>
          </div>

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
                      borderColor: active ? 'var(--accent-cyan)' : 'var(--border-subtle)',
                      background: active ? 'rgba(34, 211, 238, 0.14)' : 'var(--bg-secondary)',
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
                  {snapshot.imu.accelMag.toFixed(2)} m/s²
                </strong>
              </div>
              <div className="card-subtle">
                <div style={{ color: 'var(--text-secondary)' }}>Angular Velocity</div>
                <strong style={{ fontSize: '1.05rem', color: '#22d3ee' }}>
                  {snapshot.imu.angularMag.toFixed(1)} °/s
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
                  {snapshot.risk.consecutiveAbnormalWindows} / {snapshot.risk.requiredWindows}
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
