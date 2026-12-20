import React from 'react';
import { ComponentId } from '../../types/simulation';
import { HARDWARE_COMPONENT_MAP } from '../../data/hardwareComponents';
import { Cpu, ArrowRight, MapPin, Zap } from 'lucide-react';

interface ComponentInspectorProps {
  selectedId: ComponentId | null;
}

export const ComponentInspector: React.FC<ComponentInspectorProps> = ({
  selectedId,
}) => {
  if (!selectedId) {
    return (
      <div className="card" style={{ height: '100%' }}>
        <h3 style={{ marginTop: 0 }}>Click Any 3D Component Marker</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Select a colored marker pin on the smart shoe or use the quick pills at the
          bottom of the 3D canvas to inspect its location, working principle, I/O
          signals, and circuit connections.
        </p>
        <div className="card-subtle" style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>Key Hardware Design Rule:</strong>{' '}
          Notice how the ESP32 and MOSFET Motor Driver sit in the protected lateral collar
          housing, while the vibration motor is mounted on the upper heel collar—separated
          from plantar FSR pads so vibration never corrupts pressure readings.
        </div>
      </div>
    );
  }

  const spec = HARDWARE_COMPONENT_MAP[selectedId];

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '0.5rem' }}>
        <div>
          <span
            className="badge"
            style={{
              background: 'rgba(59,130,246,0.14)',
              color: spec.accentColor,
              border: `1px solid ${spec.accentColor}`,
              marginBottom: '0.4rem',
            }}
          >
            {spec.category}
          </span>
          <h3 style={{ margin: 0, fontSize: '1.15rem' }}>{spec.name}</h3>
        </div>
        <Cpu size={20} color={spec.accentColor} />
      </div>

      <div className="card-subtle" style={{ fontSize: '0.86rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-cyan)', fontWeight: 600, marginBottom: '0.2rem' }}>
          <MapPin size={14} /> Location
        </div>
        <div>{spec.location}</div>
      </div>

      <div style={{ fontSize: '0.88rem' }}>
        <strong>Purpose:</strong>{' '}
        <span style={{ color: 'var(--text-secondary)' }}>{spec.purpose}</span>
      </div>

      <div style={{ fontSize: '0.88rem' }}>
        <strong>How It Works:</strong>{' '}
        <span style={{ color: 'var(--text-secondary)' }}>{spec.workingPrinciple}</span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0.6rem',
          fontSize: '0.82rem',
        }}
      >
        <div className="card-subtle">
          <div style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>Input Signal</div>
          <div>{spec.inputSignal}</div>
        </div>
        <div className="card-subtle">
          <div style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>Output Signal</div>
          <div>{spec.outputSignal}</div>
        </div>
      </div>

      <div className="card-subtle" style={{ fontSize: '0.84rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#4ade80', fontWeight: 600, marginBottom: '0.2rem' }}>
          <ArrowRight size={14} /> Connection to Next Stage
        </div>
        <div>{spec.connectionToNext}</div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.45rem',
          fontSize: '0.78rem',
          color: 'var(--text-secondary)',
        }}
      >
        <Zap size={14} color="#fbbf24" />
        <span>
          {spec.specs.operatingVoltage} · {spec.specs.interfaceType}
        </span>
      </div>
    </div>
  );
};
