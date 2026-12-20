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

type Props = {
  liveClockRef: React.MutableRefObject<LiveClockState>;
  left: boolean;
  manual?: boolean;
};
export function LiveShoe({ liveClockRef, left, manual }: Props) {
  const { scene } = useGLTF('/models/safestep_shoe.glb');
  const shoe = useMemo(() => prepareShoe(scene), [scene]);
  React.useEffect(() => () => shoe.dispose(), [shoe]);
  const shell = useRef<T.Group>(null);
  const waves = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    const live = liveClockRef.current;
    const motor = live.motorVisualActive;
    const time = manual && !live.isPlaying ? clock.elapsedTime : live.simTimeSec;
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
      <group
        ref={waves}
        position={[0, -0.018, -0.027]}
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
  onTest?: () => void;
};
export function LiveShoePanel({ liveClockRef, snapshot, autoRotate = false, onTest }: PanelProps) {
  const [left, setLeft] = React.useState(snapshot.monitoringMode !== 'right');
  const [sole, setSole] = React.useState(false);
  const pressure = left ? snapshot.leftPressure : snapshot.rightPressure;
  const active = snapshot.manualMotorTestActive || snapshot.risk.motorActivated;
  const side = left ? 1 : -1;
  return (
    <div style={{ display: 'grid', gap: '.65rem', minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', flexWrap: 'wrap' }}>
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
        <button className="btn btn-secondary" onClick={() => setSole(!sole)}>
          {sole ? 'Side view' : 'View sole'}
        </button>
        {onTest && (
          <button className="btn btn-secondary" onClick={onTest}>
            Test vibration
          </button>
        )}
      </div>
      <div style={{ position: 'relative', minWidth: 0 }}>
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
                liveClockRef={liveClockRef}
                manual={!!onTest && snapshot.manualMotorTestActive}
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
          <div
            key={zone}
            className="card-subtle"
            style={{ fontSize: '.83rem', textTransform: 'capitalize' }}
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
          </div>
        ))}
      </div>
      <small style={{ color: 'var(--text-secondary)' }}>
        Simulated pressure · Drag to orbit. The sole glows from cyan to amber to red as load
        increases.
      </small>
    </div>
  );
}
