import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Cpu,
  ExternalLink,
  Footprints,
  HeartHandshake,
  Layers,
  PlayCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ComponentId } from '../../types/simulation';
import { HARDWARE_COMPONENTS } from '../../data/hardwareComponents';
import { SmartShoe3D } from '../../components/shoe/SmartShoe3D';
import { ComponentInspector } from '../../components/shoe/ComponentInspector';
import { STREAMLIT_DASHBOARD_URL } from '../../components/layout/Navbar';
import { useSimulation } from '../../hooks/useSimulation';

export const HomePage: React.FC = () => {
  const [exploded, setExploded] = useState(false);
  const [selectedId, setSelectedId] = useState<ComponentId | null>('esp32');
  const { liveClockRef } = useSimulation();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      {/* Cinematic Hero */}
      <section
        className="card"
        style={{
          padding: '2rem',
          background:
            'linear-gradient(145deg, rgba(21,29,43,0.96), rgba(11,16,27,0.98))',
          borderColor: 'rgba(59, 130, 246, 0.25)',
        }}
      >
        <div className="split-layout" style={{ alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className="badge badge-sim">
                Interactive 3D Smart Footwear Experience
              </span>
              <span className="badge badge-normal">
                Personalized Gait Monitoring
              </span>
            </div>

            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)',
                  fontWeight: 800,
                  letterSpacing: '-0.03em',
                  lineHeight: 1.08,
                }}
              >
                SAFESTEP <span style={{ color: 'var(--accent-cyan)' }}>AI</span>
              </h1>
              <p
                style={{
                  margin: '0.55rem 0 0',
                  fontSize: 'clamp(1.05rem, 1.8vw, 1.3rem)',
                  fontWeight: 600,
                  color: '#cbd5e1',
                }}
              >
                Adaptive Smart Footwear for Personalized Walking Safety.
              </p>
            </div>

            <p
              style={{
                margin: 0,
                color: 'var(--text-secondary)',
                fontSize: '0.98rem',
                maxWidth: '58ch',
              }}
            >
              An intelligent footwear concept that monitors individual walking patterns
              using pressure and motion sensors and provides vibration alerts when
              unusual patterns associated with potential balance loss are identified.
            </p>

            <div
              className="card-subtle"
              style={{
                fontSize: '0.85rem',
                color: '#cbd5e1',
                borderLeft: '3px solid var(--accent-cyan)',
              }}
            >
              <strong>Baseline-First Principle:</strong> Slow walking, asymmetric stride,
              or altered foot placement are never automatically labeled as defects.
              SafeStep AI compares live readings against each wearer’s personalized
              baseline.
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.35rem' }}>
              <Link to="/shoe-explorer" className="btn btn-primary">
                EXPLORE THE SHOE
                <ArrowRight size={16} />
              </Link>
              <Link to="/walking-simulation" className="btn btn-cyan">
                START WALKING SIMULATION
                <Activity size={16} />
              </Link>
              <Link to="/presentation" className="btn btn-secondary">
                <PlayCircle size={16} />
                GUIDED PRESENTATION
              </Link>
              <a
                href={STREAMLIT_DASHBOARD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                OPEN MAIN SAFESTEP AI DASHBOARD
                <ExternalLink size={15} />
              </a>
            </div>
          </div>

          {/* Rotating 3D Hero Shoe */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Drag to orbit · Click any glowing pin to inspect hardware
              </span>
              <button
                type="button"
                className={`btn ${exploded ? 'btn-cyan' : 'btn-secondary'}`}
                style={{ padding: '0.38rem 0.75rem', fontSize: '0.78rem' }}
                onClick={() => setExploded((v) => !v)}
              >
                <Layers size={14} />
                {exploded ? 'Switch to Normal View' : 'Exploded Hardware View'}
              </button>
            </div>
            <SmartShoe3D
              exploded={exploded}
              selectedId={selectedId}
              onSelectComponent={setSelectedId}
              autoRotate={!exploded}
              liveClockRef={liveClockRef}
            />
          </div>
        </div>
      </section>

      {/* Close-up Inspector Preview */}
      <section className="split-layout">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Cpu size={18} color="var(--accent-cyan)" />
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
              Shoe Close-Up &amp; Hardware Architecture Preview
            </h2>
          </div>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Three plantar Force-Sensitive Resistors (Heel, Mid-Foot, Toe) embedded inside
            a flexible insole work alongside a lateral collar-mounted MPU6050 IMU, ESP32
            microcontroller, isolated MOSFET motor driver, Li-ion BMS battery, and
            upper-collar haptic motor.
          </p>
          <div className="grid-2" style={{ gap: '0.65rem' }}>
            {HARDWARE_COMPONENTS.slice(0, 6).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className="card-subtle"
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderColor:
                    selectedId === c.id ? c.accentColor : 'var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: '0.72rem', color: c.accentColor, fontWeight: 700 }}>
                  {c.category}
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f8fafc' }}>
                  {c.shortName}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  {c.electricalRole}
                </div>
              </button>
            ))}
          </div>
          <div>
            <Link to="/components" className="btn btn-secondary">
              View All 10 Hardware Components &amp; Specs
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <ComponentInspector selectedId={selectedId} />
      </section>

      {/* Target User Groups */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <h2 className="section-heading">Who SafeStep AI Is Designed For</h2>
          <p className="section-subtext">
            Respectful, personalized gait assistance built around each individual’s
            authentic movement signature rather than one rigid universal standard.
          </p>
        </div>

        <div className="grid-3">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span
                style={{
                  padding: '0.55rem',
                  borderRadius: '10px',
                  background: 'rgba(59, 130, 246, 0.14)',
                  color: '#60a5fa',
                }}
              >
                <Users size={22} />
              </span>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                  USER GROUP A
                </div>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Elderly Adults</h3>
              </div>
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Supports independent daily walking by learning a person’s naturally steady,
              deliberate pace and monitoring for sudden destabilizing shifts.
            </p>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span
                style={{
                  padding: '0.55rem',
                  borderRadius: '10px',
                  background: 'rgba(34, 211, 238, 0.14)',
                  color: '#22d3ee',
                }}
              >
                <HeartHandshake size={22} />
              </span>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                  USER GROUP B
                </div>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Stroke Survivors</h3>
              </div>
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Calibrates to asymmetric left/right stride timing and load distribution so
              expected post-stroke gait differences remain GREEN and calm.
            </p>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span
                style={{
                  padding: '0.55rem',
                  borderRadius: '10px',
                  background: 'rgba(34, 197, 94, 0.14)',
                  color: '#4ade80',
                }}
              >
                <Footprints size={22} />
              </span>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                  USER GROUP C
                </div>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                  People with Gait Variations
                </h3>
              </div>
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Adapts to altered heel-to-toe placement or foot-drop-like patterns while
              providing visual/tactile cue demos only on sustained baseline deviations.
            </p>
          </div>
        </div>
      </section>

      {/* Honest Concept Banner */}
      <section
        className="card-subtle"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldCheck size={22} color="#22c55e" />
          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>
              Transparent Engineering Simulation:
            </strong>{' '}
            All 3D telemetry, pressure heatmaps, risk decisions, and motor cues run on a
            unified deterministic simulation engine without claiming medical diagnosis or
            guaranteed fall prevention.
          </div>
        </div>
        <Link to="/presentation" className="btn btn-primary">
          START COMPLETE PROJECT DEMONSTRATION
        </Link>
      </section>
    </div>
  );
};
