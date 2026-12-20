import { FittedHardware, type HardwareFocus } from './FittedHardware';
import { SmartShoe3D } from './SmartShoe3D';
import { HARDWARE_COMPONENTS, HARDWARE_COMPONENT_MAP } from '../../data/hardwareComponents';
import type { ComponentId } from '../../types/simulation';
import React, { useMemo, useRef } from 'react';
import * as T from 'three';
import { useGLTF, OrbitControls, ContactShadows } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import type { LiveClockState } from '../../simulation/engine/SimulationContext';
import type { SimulationSnapshot } from '../../types/simulation';
import { balancePose } from '../../simulation/motion/balance';
import { WebGLSafeContainer } from './WebGLSafeCanvas';
import { prepareShoe, zones } from './shoeSignals';
import { intensityColor } from '../sensors/PlantarHeatmap';

type Props = HardwareFocus & {
  xray?: boolean;
  liveClockRef: React.MutableRefObject<LiveClockState>;
  left: boolean;
};
export function LiveShoe({ liveClockRef, left, xray, selected, onSelect }: Props) {
  const { scene } = useGLTF('/models/safestep_shoe.glb');
  const shoe = useMemo(() => prepareShoe(scene, xray), [scene, xray]);
  React.useEffect(() => () => shoe.dispose(), [shoe]);
  const shell = useRef<T.Group>(null);
  const waves = useRef<T.Group>(null);
  useFrame(() => {
    const live = liveClockRef.current;
    const motor = live.motorVisualActive;
    const time =
      live.manualStartMs === undefined
        ? live.simTimeSec
        : (performance.now() - live.manualStartMs) / 1000;
    shoe.update(left ? live.leftPressure : live.rightPressure, motor);
    shell.current!.position.x = motor ? 0.0019 * Math.sin(2 * Math.PI * 9 * time) : 0;
    waves.current!.visible = motor;
    if (motor)
      waves.current!.children.forEach((ring, i) => {
        const t = (time * 3 + i * 0.5) % 1;
        ring.scale.setScalar(0.04 + 0.116 * t);
        ((ring as T.Mesh).material as T.MeshBasicMaterial).opacity = 1 - t;
      });
  });
  // Rig faces +Z, the right shoe export faces -Z. Mirror its lateral
  // axis for the left ankle and align the tread to the IK contact plane.
  return (
    <group ref={shell}>
      <group position={[0, -0.105, 0.06]} scale={[left ? 0.34 : -0.34, 0.4, -0.294]}>
        <primitive object={shoe.model} />
      </group>
      <FittedHardware
        left={left}
        liveClockRef={liveClockRef}
        xray={xray}
        selected={selected}
        onSelect={onSelect}
      />
      <group
        ref={waves}
        position={[left ? 0.045 : -0.045, -0.009, -0.042]}
        rotation={[Math.PI / 2, 0, 0]}
        visible={false}
      >
        {[0, 1].map((i) => (
          <mesh key={i}>
            <torusGeometry args={[1, 0.028, 8, 64]} />
            <meshBasicMaterial color="#ff583b" transparent depthWrite={false} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function FollowingShoe(props: Props) {
  const ankle = useRef<T.Group>(null);
  useFrame(() => {
    const live = props.liveClockRef.current;
    const { age = -1, strength = 0, tilt = 0 } = live.motion ?? {};
    const pose = balancePose(live.scenarioId, live.cycleProgress, age, strength, tilt);
    const foot = props.left ? pose.leftFoot : pose.rightFoot;
    // Track the ankle horizontally while preserving vertical clearance and pitch.
    ankle.current!.position.set(
      0.3 * (foot.x - (props.left ? 0.078 : -0.078)),
      foot.y,
      0.18 * foot.z
    );
    ankle.current!.rotation.set(foot.pitch, props.left ? 0.045 : -0.045, 0, 'YXZ');
  });
  return (
    <group ref={ankle}>
      <LiveShoe {...props} />
    </group>
  );
}

type PanelProps = Pick<Props, 'liveClockRef'> & {
  snapshot: SimulationSnapshot;
  autoRotate?: boolean;
  walker?: React.ReactNode;
  walkerTools?: React.ReactNode;
  walkerReadings?: React.ReactNode;
  onTest?: () => void;
};
export function LiveShoePanel({
  liveClockRef,
  snapshot,
  autoRotate = false,
  onTest,
  walker,
  walkerTools,
  walkerReadings,
}: PanelProps) {
  const [left, setLeft] = React.useState(snapshot.monitoringMode !== 'right');
  React.useEffect(() => {
    if (snapshot.monitoringMode !== 'bilateral') setLeft(snapshot.monitoringMode === 'left');
  }, [snapshot.monitoringMode]);
  const [mode, setMode] = React.useState<'fitted' | 'sole' | 'xray' | 'exploded'>('fitted');
  const [selected, select] = React.useState<ComponentId | null>(null);
  const sole = mode === 'sole';
  const xray = mode === 'xray';
  const spec = selected ? HARDWARE_COMPONENT_MAP[selected] : null;
  function inspect(id: ComponentId) {
    select(id);
    if (mode !== 'exploded') setMode('xray');
  }
  const pressure = left ? snapshot.leftPressure : snapshot.rightPressure;
  const active = snapshot.manualMotorTestActive || snapshot.risk.motorActivated;
  const side = left ? 1 : -1;
  return (
    <div className="shoe-lab">
      <div className={walker ? 'paired-views' : 'single-view'}>
        {walker && (
          <section className="walker-column" aria-label="Walker">
            <div className="scene-tools">{walkerTools}</div>
            {walker}
            {walkerReadings}
          </section>
        )}
        <section className="shoe-column" aria-label="Synchronized shoe">
          <div className="scene-tools">
            {['Left', 'Right'].map((name, i) => (
              <button
                key={name}
                aria-pressed={left === (i === 0)}
                className={'btn ' + (left === (i === 0) ? 'btn-primary' : 'btn-secondary')}
                onClick={() => setLeft(i === 0)}
              >
                {name} foot
              </button>
            ))}
            <button className="btn btn-secondary" onClick={() => setMode(sole ? 'fitted' : 'sole')}>
              {sole ? 'Side view' : 'View sole'}
            </button>
            <button
              className={xray ? 'btn btn-primary' : 'btn btn-secondary'}
              aria-pressed={xray}
              onClick={() => setMode(xray ? 'fitted' : 'xray')}
            >
              {xray ? 'Fitted shoe' : 'X-ray'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setMode(mode === 'exploded' ? 'fitted' : 'exploded')}
            >
              {mode === 'exploded' ? 'Live shoe' : 'Exploded'}
            </button>
            {onTest && (
              <button className="btn btn-secondary" onClick={onTest}>
                Test vibration
              </button>
            )}
          </div>
          <div className="shoe-stage" style={{ position: 'relative', minWidth: 0 }}>
            {mode === 'exploded' ? (
              <SmartShoe3D
                exploded
                selectedId={selected}
                onSelectComponent={select}
                liveClockRef={liveClockRef}
                rightFoot={!left}
                embedded
                forceMotorVisualActive={!!onTest && snapshot.manualMotorTestActive}
                autoRotate={autoRotate}
              />
            ) : (
              <WebGLSafeContainer
                className="canvas-frame canvas-frame-tall"
                fallback={<p>3D shoe unavailable. Simulated pressure readings are shown below.</p>}
              >
                <Canvas
                  key={String(left) + String(sole)}
                  camera={{
                    position: sole ? [0.05 * side, -0.36, 0.08] : [0.465 * side, 0.235, 0.25],
                    fov: 42,
                  }}
                  dpr={[1, 1.6]}
                >
                  <color attach="background" args={['#0b1525']} />
                  <hemisphereLight args={['#f1f6ff', '#b7d6ff', 1.65]} />
                  <directionalLight position={[side * 3, 5, 4]} intensity={2.7} />
                  <directionalLight position={[-side * 2, 2, -3]} color="#89d8ff" intensity={3} />
                  <directionalLight position={[side, -4, 0]} intensity={1.4} />
                  <React.Suspense fallback={null}>
                    <FollowingShoe
                      left={left}
                      xray={xray}
                      selected={xray ? selected : null}
                      onSelect={inspect}
                      liveClockRef={liveClockRef}
                    />
                  </React.Suspense>
                  {!sole && (
                    <ContactShadows
                      position={[0, -0.003, 0]}
                      scale={1.3}
                      opacity={0.8}
                      blur={2}
                      far={0.5}
                    />
                  )}
                  <OrbitControls
                    target={[0, 0.108, 0.06]}
                    autoRotate={autoRotate}
                    enablePan={false}
                    minDistance={0.28}
                    maxDistance={1.15}
                  />
                </Canvas>
              </WebGLSafeContainer>
            )}
            <div
              style={{
                position: 'absolute',
                top: 14,
                left: 16,
                color: active ? '#ff826d' : '#77cedf',
                pointerEvents: 'none',
                fontSize: '.8rem',
                fontWeight: 700,
              }}
            >
              {active ? '◉ Vibration active' : '○ Motor idle'}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.5rem' }}>
            {zones.map((zone) => (
              <button
                onClick={() => inspect((zone + '-fsr') as ComponentId)}
                key={zone}
                className="card-subtle"
                style={{
                  fontSize: '.83rem',
                  textTransform: 'capitalize',
                  color: 'inherit',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                {zone} <strong>{pressure[zone]}%</strong>
                <div style={{ marginTop: 8, background: '#16233a', height: 5, borderRadius: 6 }}>
                  <div
                    style={{
                      background: intensityColor(pressure[zone]),
                      width: pressure[zone] + '%',
                      height: '100%',
                      borderRadius: 6,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
      <div className="parts-tray" aria-label="Fitted components">
        {HARDWARE_COMPONENTS.map((part) => (
          <button
            key={part.id}
            aria-pressed={selected === part.id}
            onClick={() => inspect(part.id)}
          >
            <span style={{ background: part.accentColor }} />
            {part.shortName}
          </button>
        ))}
      </div>
      {spec && (
        <div className="card-subtle part-summary">
          <strong style={{ color: spec.accentColor }}>{spec.name}</strong> · {spec.location}.{' '}
          {spec.purpose}
          <button className="btn btn-secondary" onClick={() => select(null)}>
            Dismiss
          </button>
        </div>
      )}
      <small style={{ color: 'var(--text-secondary)' }}>
        Select a component to inspect it. Drag to orbit. Simulated pressure increases from cyan to
        amber to red.
      </small>
    </div>
  );
}
