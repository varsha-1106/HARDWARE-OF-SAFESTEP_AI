import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, Save } from 'lucide-react';
import { useSimulation } from '../../hooks/useSimulation';
import { WALKING_PROFILES } from '../../data/walkingProfiles';
import { MonitoringMode, ScenarioId } from '../../types/simulation';
import {
  createCalibratedBaseline,
  loadSavedBaselines,
} from '../../services/calibrationStorage';

const CALIBRATION_PROFILES: ScenarioId[] = ['elderly', 'stroke', 'gait-abnormality'];

export const CalibrationPage: React.FC = () => {
  const {
    snapshot,
    liveClockRef,
    setScenario,
    setMonitoringMode,
    applySavedBaseline,
    recalibrateToDefault,
  } = useSimulation();

  const [selectedProfile, setSelectedProfile] = useState<ScenarioId>(
    CALIBRATION_PROFILES.includes(snapshot.scenarioId)
      ? snapshot.scenarioId
      : 'elderly'
  );
  const [mode, setMode] = useState<MonitoringMode>(snapshot.monitoringMode);
  const [durationSec, setDurationSec] = useState<number>(6);
  const [step, setStep] = useState<number>(1);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [sampleCount, setSampleCount] = useState<number>(0);
  const [statusNote, setStatusNote] = useState<string>('');
  const [savedProfilesMap, setSavedProfilesMap] = useState(() =>
    loadSavedBaselines()
  );

  const samplesRef = useRef<
    Array<{
      heel: number;
      midfoot: number;
      toe: number;
      accelMag: number;
      angularMag: number;
      asymmetry: number;
    }>
  >([]);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const handleStartCalibration = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    setScenario(selectedProfile);
    setMonitoringMode(mode);
    samplesRef.current = [];
    setSampleCount(0);
    setProgressPct(0);
    setStep(2);
    setStatusNote('Collecting simulated walking baseline observations...');

    const startedAt = Date.now();
    const totalMs = durationSec * 1000;

    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      setProgressPct(pct);

      // Capture current simulated telemetry from live clock ref (avoids stale closure)
      const live = liveClockRef.current;
      const pL = live.leftPressure;
      const pR = live.rightPressure;
      const asym =
        pL.total + pR.total > 10
          ? Math.round((Math.abs(pL.total - pR.total) / Math.max(1, pL.total, pR.total)) * 100)
          : 0;

      samplesRef.current.push({
        heel: pL.heel,
        midfoot: pL.midfoot,
        toe: pL.toe,
        accelMag: live.imu.accelMag,
        angularMag: live.imu.angularMag,
        asymmetry: asym,
      });
      setSampleCount(samplesRef.current.length);

      if (pct >= 35 && pct < 80) {
        setStep(3);
      } else if (pct >= 80 && pct < 100) {
        setStep(4);
      }

      if (elapsed >= totalMs) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        const computed = createCalibratedBaseline(
          selectedProfile,
          mode,
          samplesRef.current
        );
        applySavedBaseline(computed);
        setSavedProfilesMap(loadSavedBaselines());
        setStep(6);
        setStatusNote(
          `Personalized baseline saved locally for ${WALKING_PROFILES[selectedProfile].shortName}. Future observations now compare against this profile.`
        );
      }
    }, 150);
  };

  const handleResetBaseline = () => {
    recalibrateToDefault(selectedProfile);
    setSavedProfilesMap(loadSavedBaselines());
    setStep(1);
    setProgressPct(0);
    setSampleCount(0);
    setStatusNote('Reset to default simulated demo baseline.');
  };

  const steps = [
    '1. User profile selection',
    '2. Start normal walking calibration',
    '3. Collect simulated sensor observations',
    '4. Calculate baseline features',
    '5. Save personalized baseline locally',
    '6. Compare future observations with saved baseline',
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 className="section-heading">Personalized Gait Calibration</h1>
        <p className="section-subtext">
          SafeStep AI learns each person’s own normal walking baseline rather than
          enforcing a single universal stride pattern. Stored demo profiles persist in
          browser local storage with safe validation.
        </p>
      </div>

      {/* Stepper */}
      <div className="card">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: '0.6rem',
          }}
        >
          {steps.map((label, idx) => {
            const num = idx + 1;
            const done = step > num || step === 6;
            const current = step === num;
            return (
              <div
                key={label}
                className="card-subtle"
                style={{
                  borderColor: current
                    ? 'var(--accent-cyan)'
                    : done
                    ? 'rgba(34,197,94,0.45)'
                    : 'var(--border-subtle)',
                  background: current
                    ? 'rgba(34,211,238,0.12)'
                    : done
                    ? 'rgba(34,197,94,0.08)'
                    : 'var(--bg-secondary)',
                }}
              >
                <div
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: done
                      ? '#4ade80'
                      : current
                      ? 'var(--accent-cyan)'
                      : 'var(--text-secondary)',
                  }}
                >
                  {label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="split-layout">
        {/* Configuration Panel */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Calibration Setup</h2>

          <div>
            <label
              htmlFor="calib-profile"
              style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}
            >
              Select Individual Profile &amp; Walking Pattern
            </label>
            <select
              id="calib-profile"
              value={selectedProfile}
              onChange={(e) => {
                const next = e.target.value as ScenarioId;
                setSelectedProfile(next);
                setScenario(next);
              }}
              style={{
                width: '100%',
                padding: '0.6rem 0.75rem',
                borderRadius: '8px',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {CALIBRATION_PROFILES.map((id) => (
                <option key={id} value={id}>
                  {WALKING_PROFILES[id].name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid-2">
            <div>
              <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                Monitoring Mode
              </span>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {(['left', 'right', 'bilateral'] as MonitoringMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`btn ${mode === m ? 'btn-cyan' : 'btn-secondary'}`}
                    style={{ padding: '0.4rem 0.7rem', fontSize: '0.8rem', textTransform: 'capitalize' }}
                    onClick={() => setMode(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="calib-duration"
                style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}
              >
                Calibration Duration: <strong>{durationSec}s</strong>
              </label>
              <input
                id="calib-duration"
                type="range"
                min={3}
                max={12}
                value={durationSec}
                onChange={(e) => setDurationSec(Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>
          </div>

          {/* Progress Bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
              <span>Calibration Progress ({sampleCount} samples)</span>
              <span>{progressPct}%</span>
            </div>
            <div
              style={{
                width: '100%',
                height: '10px',
                borderRadius: '999px',
                background: 'var(--bg-secondary)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #3b82f6, #22d3ee)',
                  transition: 'width 0.15s linear',
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleStartCalibration}
            >
              <Play size={15} />
              Start Calibration Run
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetBaseline}
            >
              <RotateCcw size={15} />
              Recalibrate / Clear Saved Baseline
            </button>
          </div>

          {statusNote && (
            <div
              className="card-subtle"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.84rem',
                color: '#4ade80',
              }}
            >
              <CheckCircle2 size={16} />
              {statusNote}
            </div>
          )}

          <div className="card-subtle" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <strong>Disclaimer:</strong> Default demo profiles are illustrative baselines
            for simulation only—never clinically validated user models.
          </div>
        </div>

        {/* Baseline vs Current Comparison */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
              Baseline vs. Live Observations
            </h2>
            <span className="badge badge-sim">
              <Save size={12} />
              {snapshot.baseline.isDefaultDemo ? 'Default Demo' : 'Saved Locally'}
            </span>
          </div>

          <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
            Active Baseline: <strong style={{ color: '#f8fafc' }}>{snapshot.baseline.profileName}</strong> ·
            Updated: {snapshot.baseline.calibratedAt}
          </div>

          <div className="grid-2" style={{ gap: '0.6rem', fontSize: '0.84rem' }}>
            <div className="card-subtle">
              <div style={{ color: 'var(--text-secondary)' }}>Heel Peak Baseline vs Live</div>
              <strong>
                {snapshot.baseline.heelPeak}% vs{' '}
                <span style={{ color: 'var(--accent-cyan)' }}>{snapshot.leftPressure.heel}%</span>
              </strong>
            </div>
            <div className="card-subtle">
              <div style={{ color: 'var(--text-secondary)' }}>Mid-Foot Baseline vs Live</div>
              <strong>
                {snapshot.baseline.midfootPeak}% vs{' '}
                <span style={{ color: 'var(--accent-cyan)' }}>{snapshot.leftPressure.midfoot}%</span>
              </strong>
            </div>
            <div className="card-subtle">
              <div style={{ color: 'var(--text-secondary)' }}>Toe Peak Baseline vs Live</div>
              <strong>
                {snapshot.baseline.toePeak}% vs{' '}
                <span style={{ color: 'var(--accent-cyan)' }}>{snapshot.leftPressure.toe}%</span>
              </strong>
            </div>
            <div className="card-subtle">
              <div style={{ color: 'var(--text-secondary)' }}>Accel Mean vs Live</div>
              <strong>
                {snapshot.baseline.accelMagMean} vs{' '}
                <span style={{ color: '#22c55e' }}>{snapshot.imu.accelMag} m/s²</span>
              </strong>
            </div>
          </div>

          <div className="card-subtle">
            <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Locally Persisted Profiles ({Object.keys(savedProfilesMap).length})
            </div>
            {Object.keys(savedProfilesMap).length === 0 ? (
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                No custom local calibrations saved yet. Run calibration above to store one in
                localStorage.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.78rem' }}>
                {Object.values(savedProfilesMap).map(
                  (b) =>
                    b && (
                      <div key={b.profileId} style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>{b.profileName}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{b.sampleCount} samples</span>
                      </div>
                    )
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
