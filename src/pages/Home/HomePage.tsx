import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Box,
  Layers,
  Move3D,
  Play,
  ScanLine,
  Footprints,
  Radio,
  ShieldCheck,
} from 'lucide-react';
import { ComponentId } from '../../types/simulation';
import { HARDWARE_COMPONENTS } from '../../data/hardwareComponents';
import { SmartShoe3D } from '../../components/shoe/SmartShoe3D';
import { LiveShoe } from '../../components/shoe/LiveShoe';
import { ComponentInspector } from '../../components/shoe/ComponentInspector';
import { WebGLSafeContainer } from '../../components/shoe/WebGLSafeCanvas';
import { ShoeSvgFallback } from '../../components/shoe/ShoeSvgFallback';
import { useSimulation } from '../../hooks/useSimulation';

const modes = [
  ['Fitted', Box],
  ['X-ray', ScanLine],
  ['Exploded', Layers],
] as const;
const groups = [
  ['Older adults', 'Use a steady, slower walk as the starting point for detecting sudden changes.'],
  ['Stroke survivors', 'Compare left and right loading with the wearer’s own asymmetric gait.'],
  [
    'People with gait variations',
    'Follow differences in toe clearance and heel contact across a stride.',
  ],
];

export function HomePage() {
  const [mode, setMode] = useState(0);
  const [selected, setSelected] = useState<ComponentId | null>('esp32');
  const { liveClockRef, snapshot } = useSimulation();
  const inspect = (id: ComponentId) => {
    setSelected(id);
    if (mode === 0) setMode(1);
  };
  return (
    <div className="home">
      <section className="showcase">
        <div className="hero-copy">
          <div className="eyebrow">
            <Activity size={17} /> Smart footwear simulator
          </div>
          <h1>
            Every step,
            <br />
            <em>in detail.</em>
          </h1>
          <p>
            Explore how a smart shoe senses pressure, detects a change in balance and responds with
            a vibration.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/walking-simulation">
              <Play size={16} fill="currentColor" />
              Start simulation
            </Link>
            <Link className="btn btn-secondary" to="/shoe-explorer">
              Explore shoe
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <div className="product">
          <div className="orbit-art" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          {mode === 2 ? (
            <SmartShoe3D
              embedded
              exploded
              selectedId={selected}
              onSelectComponent={inspect}
              liveClockRef={liveClockRef}
            />
          ) : (
            <WebGLSafeContainer
              className="product-model"
              fallback={
                <ShoeSvgFallback
                  exploded={false}
                  selectedId={selected}
                  onSelect={inspect}
                  motorActive={snapshot.risk.motorActivated}
                />
              }
            >
              <Canvas camera={{ position: [0.37, 0.106, 0.26], fov: 38 }} dpr={[1, 1.5]}>
                <hemisphereLight args={['#f5fcff', '#93b4ea', 2]} />
                <directionalLight position={[3, 4, 3]} intensity={3.4} />
                <directionalLight position={[-2, 2, -1]} intensity={5} color="#89fbf1" />
                <Suspense fallback={null}>
                  <group rotation={[0.21, 0, 0.07]} position={[0, 0, -0.06]}>
                    <LiveShoe
                      liveClockRef={liveClockRef}
                      left
                      xray={mode === 1}
                      selected={mode === 1 ? selected : null}
                      onSelect={inspect}
                    />
                  </group>
                </Suspense>
                <ContactShadows
                  position={[0, -0.157, 0]}
                  opacity={0.64}
                  scale={0.8}
                  far={0.42}
                  blur={3}
                />
                <OrbitControls
                  enablePan={false}
                  target={[0, -0.06, 0]}
                  minDistance={0.32}
                  maxDistance={0.8}
                />
              </Canvas>
            </WebGLSafeContainer>
          )}
          <span className="drag-hint">
            <Move3D size={14} /> Drag to rotate
          </span>
          <div className="model-tabs">
            {modes.map(([name, Icon], i) => (
              <button key={name} aria-pressed={mode === i} onClick={() => setMode(i)}>
                <Icon size={15} />
                {name}
              </button>
            ))}
          </div>
        </div>
      </section>
      <nav className="home-links" aria-label="Explore the simulator">
        {(
          [
            [Footprints, 'Walking profiles', 'Compare five gait patterns', '/walking-simulation'],
            [Radio, 'Sensor readings', 'Track pressure and motion', '/sensor-monitoring'],
            [ShieldCheck, 'Risk engine', 'Follow an alert decision', '/risk-detection'],
          ] as const
        ).map(([Icon, title, desc, url]) => (
          <Link key={url} to={url}>
            <Icon size={23} />
            <div>
              <strong>{title}</strong>
              <span>{desc}</span>
            </div>
            <ArrowUpRight size={17} />
          </Link>
        ))}
      </nav>
      <section>
        <div className="home-title">
          <div>
            <div className="eyebrow">Hardware</div>
            <h2>Inside the shoe</h2>
          </div>
          <Link to="/components">
            All specifications <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="split-layout">
          <div className="part-list">
            {HARDWARE_COMPONENTS.map((c, i) => (
              <button key={c.id} aria-pressed={selected === c.id} onClick={() => inspect(c.id)}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <strong>{c.shortName}</strong>
                <small style={{ color: c.accentColor }}>{c.category}</small>
              </button>
            ))}
          </div>
          <ComponentInspector selectedId={selected} />
        </div>
      </section>
      <section>
        <div className="home-title">
          <div>
            <div className="eyebrow">Walking profiles</div>
            <h2>Adaptive smart footwear for personalized walking safety</h2>
          </div>
          <Link to="/presentation">
            Guided demo <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="grid-3">
          {groups.map(([title, body]) => (
            <article key={title} className="card">
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
