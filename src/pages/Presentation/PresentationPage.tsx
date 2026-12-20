import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { PRESENTATION_STEPS } from '../../data/presentationSteps';
import { useSimulation } from '../../hooks/useSimulation';
import { SmartShoe3D } from '../../components/shoe/SmartShoe3D';
import { WalkingCharacter3D } from '../../components/simulation/WalkingCharacter3D';
import { PlantarHeatmap } from '../../components/sensors/PlantarHeatmap';
import { ImuVisualizer } from '../../components/sensors/ImuVisualizer';
import { RiskStatusBadge } from '../../components/alerts/RiskStatusBadge';
import { ComponentInspector } from '../../components/shoe/ComponentInspector';

export const PresentationPage: React.FC = () => {
  const {
    snapshot,
    liveClockRef,
    setScenario,
    play,
    triggerManualMotorTest,
  } = useSimulation();

  const [stepIdx, setStepIdx] = useState<number>(0);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(false);

  const currentStep = PRESENTATION_STEPS[stepIdx];

  // Sync simulation scenario & visual triggers when step changes
  useEffect(() => {
    if (currentStep.scenarioId) {
      setScenario(currentStep.scenarioId);
      play();
    }
    if (currentStep.triggerMotorTest) {
      triggerManualMotorTest(3500);
    }
  }, [currentStep, setScenario, play, triggerManualMotorTest]);

  // Auto-advance timer when running
  useEffect(() => {
    if (!autoAdvance) return;
    const id = window.setTimeout(() => {
      if (stepIdx < PRESENTATION_STEPS.length - 1) {
        setStepIdx((i) => i + 1);
      } else {
        setAutoAdvance(false);
      }
    }, currentStep.durationMs);
    return () => window.clearTimeout(id);
  }, [autoAdvance, stepIdx, currentStep.durationMs]);

  const handleStartDemo = () => {
    setStepIdx(0);
    setAutoAdvance(true);
  };

  const renderMainVisual = () => {
    switch (currentStep.visualFocus) {
      case 'shoe-normal':
      case 'shoe-exploded':
      case 'motor-driver':
      case 'vibration':
        return (
          <SmartShoe3D
            exploded={Boolean(currentStep.explodedShoe || currentStep.visualFocus === 'vibration' || currentStep.visualFocus === 'motor-driver')}
            selectedId={currentStep.highlightComponent ?? 'esp32'}
            onSelectComponent={() => {}}
            autoRotate={currentStep.visualFocus === 'shoe-normal'}
            liveClockRef={liveClockRef}
            forceMotorVisualActive={Boolean(currentStep.triggerMotorTest)}
          />
        );
      case 'pressure':
        return (
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Live Plantar Pressure Heatmap</h3>
            <PlantarHeatmap
              leftPressure={snapshot.leftPressure}
              rightPressure={snapshot.rightPressure}
              monitoringMode="bilateral"
            />
          </div>
        );
      case 'imu':
        return (
          <div className="card">
            <h3 style={{ marginTop: 0 }}>MPU6050 6-Axis Motion Visualization</h3>
            <ImuVisualizer imu={snapshot.imu} />
          </div>
        );
      default:
        return <WalkingCharacter3D liveClockRef={liveClockRef} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Evaluator Control Bar */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div>
          <span className="badge badge-sim" style={{ marginBottom: '0.35rem' }}>
            GUIDED PRESENTATION MODE · STEP {stepIdx + 1} / {PRESENTATION_STEPS.length}
          </span>
          <h1 style={{ margin: 0, fontSize: '1.4rem' }}>{currentStep.title}</h1>
          <div style={{ color: 'var(--accent-cyan)', fontSize: '0.9rem', fontWeight: 600 }}>
            {currentStep.subtitle}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleStartDemo}
          >
            <Play size={15} />
            START COMPLETE PROJECT DEMONSTRATION
          </button>

          {autoAdvance ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setAutoAdvance(false)}
            >
              <Pause size={15} />
              Pause
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-cyan"
              onClick={() => setAutoAdvance(true)}
            >
              <Play size={15} />
              Resume
            </button>
          )}

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setAutoAdvance(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            disabled={stepIdx === 0}
          >
            <ChevronLeft size={16} />
            Previous Step
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setAutoAdvance(false);
              setStepIdx((i) => Math.min(PRESENTATION_STEPS.length - 1, i + 1));
            }}
            disabled={stepIdx === PRESENTATION_STEPS.length - 1}
          >
            Next Step
            <ChevronRight size={16} />
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setAutoAdvance(false);
              setStepIdx(0);
            }}
          >
            <RotateCcw size={15} />
            Restart
          </button>
        </div>
      </div>

      {/* Caption Banner */}
      <div
        className="card-subtle"
        style={{
          borderLeft: '4px solid var(--accent-cyan)',
          fontSize: '0.98rem',
          color: '#f8fafc',
        }}
      >
        {currentStep.caption}
      </div>

      {/* Visual Stage + Synchronized Side Panel */}
      <div className="split-layout">
        {renderMainVisual()}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Live Synchronized Status</strong>
              <RiskStatusBadge level={snapshot.risk.level} compact />
            </div>
            <div className="grid-2" style={{ gap: '0.5rem', fontSize: '0.82rem' }}>
              <div className="card-subtle">
                Heel FSR: <strong>{snapshot.leftPressure.heel}%</strong>
              </div>
              <div className="card-subtle">
                Toe FSR: <strong>{snapshot.leftPressure.toe}%</strong>
              </div>
              <div className="card-subtle">
                Accel Mag: <strong>{snapshot.imu.accelMag} m/s²</strong>
              </div>
              <div className="card-subtle">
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
                    ? 'ON'
                    : 'OFF'}
                </strong>
              </div>
            </div>
          </div>

          {currentStep.highlightComponent ? (
            <ComponentInspector selectedId={currentStep.highlightComponent} />
          ) : (
            <div className="card">
              <h3 style={{ marginTop: 0, fontSize: '0.96rem' }}>
                All 16 Guided Demonstration Steps
              </h3>
              <div
                style={{
                  maxHeight: '290px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem',
                }}
              >
                {PRESENTATION_STEPS.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setAutoAdvance(false);
                      setStepIdx(idx);
                    }}
                    className="card-subtle"
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: '0.45rem 0.65rem',
                      fontSize: '0.8rem',
                      borderColor:
                        idx === stepIdx ? 'var(--accent-cyan)' : 'var(--border-subtle)',
                      background:
                        idx === stepIdx
                          ? 'rgba(34,211,238,0.14)'
                          : 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <strong>{st.id}.</strong> {st.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
