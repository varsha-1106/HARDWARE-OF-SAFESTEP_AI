import { LiveShoePanel } from '../../components/shoe/LiveShoe';
import React, { useState } from 'react';
import { Layers, RotateCw } from 'lucide-react';
import { ComponentId } from '../../types/simulation';
import { HARDWARE_COMPONENTS } from '../../data/hardwareComponents';
import { SmartShoe3D } from '../../components/shoe/SmartShoe3D';
import { ComponentInspector } from '../../components/shoe/ComponentInspector';
import { useSimulation } from '../../hooks/useSimulation';

export const ShoeExplorerPage: React.FC = () => {
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [selectedId, setSelectedId] = useState<ComponentId | null>('heel-fsr');
  const { liveClockRef, snapshot, triggerManualMotorTest } = useSimulation();
  const [live, setLive] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '1rem',
        }}
      >
        <div>
          <h1 className="section-heading">Interactive 3D Smart Shoe Explorer</h1>
          <p className="section-subtext">
            Switch between Normal Shoe View and Exploded Hardware View, orbit freely, and click any
            component marker to examine its exact anatomical placement and electrical signal path.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button
            type="button"
            className={`btn ${!live && !exploded ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setLive(false);
              setExploded(false);
            }}
          >
            Normal Shoe View
          </button>
          <button
            type="button"
            className={`btn ${!live && exploded ? 'btn-cyan' : 'btn-secondary'}`}
            onClick={() => {
              setLive(false);
              setExploded(true);
            }}
          >
            <Layers size={15} />
            Exploded Hardware View
          </button>
          <button
            type="button"
            className={live ? 'btn btn-cyan' : 'btn btn-secondary'}
            onClick={() => setLive(true)}
          >
            Live shoe
          </button>
          <button
            type="button"
            className={`btn ${autoRotate ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setAutoRotate((v) => !v)}
          >
            <RotateCw size={15} />
            {autoRotate ? 'Auto-Rotate On' : 'Auto-Rotate Off'}
          </button>
        </div>
      </div>

      <div className="split-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {live ? (
            <LiveShoePanel
              snapshot={snapshot}
              liveClockRef={liveClockRef}
              autoRotate={autoRotate}
              onTest={() => triggerManualMotorTest(2400)}
            />
          ) : (
            <SmartShoe3D
              exploded={exploded}
              selectedId={selectedId}
              onSelectComponent={setSelectedId}
              autoRotate={autoRotate}
              liveClockRef={liveClockRef}
            />
          )}

          <div className="card">
            <h3 style={{ marginTop: 0, marginBottom: '0.65rem', fontSize: '0.95rem' }}>
              All 10 Smart Shoe Subsystems (Click to Focus)
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '0.5rem',
              }}
            >
              {HARDWARE_COMPONENTS.map((comp, idx) => {
                const active = selectedId === comp.id;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => {
                      setLive(false);
                      setSelectedId(comp.id);
                    }}
                    className="card-subtle"
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: '0.55rem 0.7rem',
                      borderColor: active ? comp.accentColor : 'var(--border-subtle)',
                      background: active ? 'rgba(59, 130, 246, 0.16)' : 'var(--bg-secondary)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: comp.accentColor,
                      }}
                    >
                      #{idx + 1} · {comp.category}
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#f8fafc' }}>
                      {comp.shortName}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <ComponentInspector selectedId={selectedId} />
      </div>
    </div>
  );
};
