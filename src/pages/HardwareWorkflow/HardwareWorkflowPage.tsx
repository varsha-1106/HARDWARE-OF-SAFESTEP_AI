import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, Play, RotateCcw } from 'lucide-react';

interface WorkflowStage {
  id: string;
  title: string;
  component: string;
  happens: string;
  input: string;
  output: string;
  next: string;
}

const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'sensors',
    title: 'FSR Pressure Sensors + MPU6050 Motion Sensor',
    component: 'Insole FSR Pads + Collar MPU6050 IMU',
    happens:
      'Captures heel, midfoot, and toe plantar force alongside 3-axis acceleration and angular velocity during every step.',
    input: 'Physical foot pressure & 3D foot motion',
    output: '3 analog voltage levels + I2C digital motion registers',
    next: 'ESP32 Microcontroller',
  },
  {
    id: 'esp32',
    title: 'ESP32 Microcontroller',
    component: 'ESP32 Dual-Core MCU',
    happens:
      'Samples ADC1 analog channels and I2C registers on a synchronized cadence and packages timestamped telemetry frames.',
    input: 'Analog FSR voltages & I2C MPU6050 stream',
    output: 'Synchronized digital sensor sample vectors',
    next: 'Sensor Data Processing',
  },
  {
    id: 'preprocessing',
    title: 'Sensor Data Processing',
    component: 'Signal Filtering & Normalization Layer',
    happens:
      'Removes high-frequency mechanical noise, clamps out-of-range spikes, and aligns pressure and IMU timestamps.',
    input: 'Raw ADC counts & raw IMU integers',
    output: 'Clean normalized pressure indices & kinematic magnitudes',
    next: 'Personalized Feature Analysis',
  },
  {
    id: 'features',
    title: 'Personalized Feature Analysis',
    component: 'Baseline Comparator Module',
    happens:
      'Compares current gait phase transitions and motion amplitudes against the wearer’s saved personal baseline—never a universal norm.',
    input: 'Filtered sensor window + stored user baseline',
    output: 'Multi-feature baseline deviation vector',
    next: 'AI Risk Assessment',
  },
  {
    id: 'risk',
    title: 'AI Risk Assessment',
    component: 'Simulated Risk-Decision Engine',
    happens:
      'Evaluates combined pressure drop, acceleration spike, and rotational instability scores.',
    input: 'Feature deviation scores',
    output: 'Candidate state: NORMAL, UNCERTAIN, or HIGH DEVIATION',
    next: 'Uncertainty / Confirmation Logic',
  },
  {
    id: 'confirmation',
    title: 'Uncertainty / Confirmation Logic',
    component: 'Consecutive-Window Guard',
    happens:
      'Prevents single-step false alarms by requiring consecutive abnormal observation windows before confirming risk.',
    input: 'Candidate risk assessments over sliding windows',
    output: 'Confirmed alert trigger (TRUE/FALSE)',
    next: 'Motor Driver',
  },
  {
    id: 'driver',
    title: 'MOSFET / Transistor Motor Driver',
    component: 'Isolated Low-Side MOSFET Switch + Flyback Diode',
    happens:
      'Converts the low-current 3.3 V ESP32 GPIO trigger into a safe switched power path for the haptic actuator.',
    input: '3.3 V GPIO HIGH signal from ESP32',
    output: 'Switched battery current to actuator',
    next: 'Vibration Motor',
  },
  {
    id: 'motor',
    title: 'Vibration Motor (Visual Simulation)',
    component: 'Upper-Collar ERM Haptic Motor',
    happens:
      'Delivers a noticeable tactile cue at the ankle collar away from pressure sensors. Visually animated in browser mode.',
    input: 'Switched DC power from MOSFET driver',
    output: 'Tactile warning cue to wearer',
    next: 'End of Closed-Loop Cycle',
  },
];

export const HardwareWorkflowPage: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isRunningSequence, setIsRunningSequence] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const runFullSequence = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    setActiveIndex(0);
    setIsRunningSequence(true);
    let idx = 0;
    timerRef.current = window.setInterval(() => {
      idx += 1;
      if (idx >= WORKFLOW_STAGES.length) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setIsRunningSequence(false);
        return;
      }
      setActiveIndex(idx);
    }, 950);
  };

  const selected = WORKFLOW_STAGES[activeIndex];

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
          <h1 className="section-heading">Complete Hardware Workflow</h1>
          <p className="section-subtext">
            Trace the complete end-to-end SafeStep AI signal path from plantar contact
            to tactile vibration alert. Click any block or run the automated sequence.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={runFullSequence}
          >
            <Play size={15} />
            RUN COMPLETE HARDWARE WORKFLOW
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              if (timerRef.current !== null) {
                window.clearInterval(timerRef.current);
                timerRef.current = null;
              }
              setIsRunningSequence(false);
              setActiveIndex(0);
            }}
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </div>
      </div>

      <div className="split-layout">
        {/* Interactive Vertical Flow Diagram */}
        <div
          className="card"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: '0.45rem' }}
        >
          {WORKFLOW_STAGES.map((stage, idx) => {
            const isCurrent = idx === activeIndex;
            const isPassed = idx < activeIndex;
            return (
              <React.Fragment key={stage.id}>
                <button
                  type="button"
                  onClick={() => {
                    setIsRunningSequence(false);
                    setActiveIndex(idx);
                  }}
                  className="card-subtle"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderColor: isCurrent
                      ? 'var(--accent-cyan)'
                      : isPassed
                      ? 'rgba(34,197,94,0.45)'
                      : 'var(--border-subtle)',
                    background: isCurrent
                      ? 'rgba(59, 130, 246, 0.2)'
                      : 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                      STAGE {idx + 1}
                    </div>
                    <strong style={{ fontSize: '0.92rem' }}>{stage.title}</strong>
                  </div>
                  <span
                    className={`badge ${
                      isCurrent ? 'badge-sim' : isPassed ? 'badge-normal' : ''
                    }`}
                    style={{
                      fontSize: '0.68rem',
                      border: !isCurrent && !isPassed ? '1px solid var(--border-subtle)' : undefined,
                    }}
                  >
                    {isCurrent
                      ? isRunningSequence
                        ? 'ACTIVE SIGNAL'
                        : 'SELECTED'
                      : isPassed
                      ? 'PASSED'
                      : 'QUEUED'}
                  </span>
                </button>
                {idx < WORKFLOW_STAGES.length - 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <ArrowDown
                      size={16}
                      color={isPassed || isCurrent ? '#22d3ee' : '#475569'}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Stage Inspector */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <span className="badge badge-sim" style={{ alignSelf: 'flex-start' }}>
            STAGE {activeIndex + 1} OF {WORKFLOW_STAGES.length}
          </span>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{selected.title}</h2>

          <div className="card-subtle">
            <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
              Responsible Component
            </div>
            <strong>{selected.component}</strong>
          </div>

          <div>
            <strong style={{ fontSize: '0.9rem' }}>What Happens Here:</strong>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {selected.happens}
            </p>
          </div>

          <div className="grid-2" style={{ gap: '0.65rem' }}>
            <div className="card-subtle" style={{ fontSize: '0.84rem' }}>
              <div style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
                Input Received
              </div>
              <div>{selected.input}</div>
            </div>
            <div className="card-subtle" style={{ fontSize: '0.84rem' }}>
              <div style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
                Output Produced
              </div>
              <div>{selected.output}</div>
            </div>
          </div>

          <div className="card-subtle" style={{ fontSize: '0.85rem' }}>
            <strong style={{ color: '#4ade80' }}>Next Stage:</strong> {selected.next}
          </div>
        </div>
      </div>
    </div>
  );
};
