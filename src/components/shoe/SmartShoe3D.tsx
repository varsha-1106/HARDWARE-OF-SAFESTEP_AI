import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { ComponentId } from '../../types/simulation';
import { HARDWARE_COMPONENTS, HARDWARE_COMPONENT_MAP } from '../../data/hardwareComponents';
import { LiveClockState } from '../../simulation/engine/SimulationContext';
import { WebGLSafeContainer } from './WebGLSafeCanvas';
import { ShoeSvgFallback } from './ShoeSvgFallback';

interface SmartShoe3DProps {
  exploded: boolean;
  selectedId: ComponentId | null;
  onSelectComponent: (id: ComponentId) => void;
  autoRotate?: boolean;
  liveClockRef?: React.MutableRefObject<LiveClockState>;
  forceMotorVisualActive?: boolean;
  rightFoot?: boolean;
  compactMobile?: boolean;
  embedded?: boolean;
}

const EmbeddedView = React.createContext(false);

interface ExplodablePartProps {
  id: ComponentId;
  exploded: boolean;
  selectedId: ComponentId | null;
  hoveredId: ComponentId | null;
  onSelect: (id: ComponentId) => void;
  onHover: (id: ComponentId | null) => void;
  basePosition: [number, number, number];
  children: React.ReactNode;
}

const ExplodablePart: React.FC<ExplodablePartProps> = ({
  id,
  exploded,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  basePosition,
  children,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const embedded = React.useContext(EmbeddedView);
  const spec = HARDWARE_COMPONENT_MAP[id];
  const isSelected = selectedId === id;
  const isHovered = hoveredId === id;

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const offset = exploded ? spec.explodedOffset : [0, 0, 0];
    const tx = basePosition[0] + offset[0];
    const ty = basePosition[1] + offset[1];
    const tz = basePosition[2] + offset[2];
    const alpha = Math.min(1, delta * 6.5);
    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, tx, alpha);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, ty, alpha);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, tz, alpha);
  });

  return (
    <group
      ref={groupRef}
      position={basePosition}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover(id);
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        onHover(null);
      }}
    >
      {children}

      {/* Interactive Marker Pin */}
      <mesh position={[0, 0.14, 0]}>
        <sphereGeometry args={[isSelected ? 0.068 : 0.052, 16, 16]} />
        <meshStandardMaterial
          color={spec.accentColor}
          emissive={spec.accentColor}
          emissiveIntensity={isSelected ? 1.6 : isHovered ? 1.1 : 0.45}
        />
      </mesh>

      {(isSelected || isHovered || (exploded && !embedded)) && (
        <Html position={[0, 0.27, 0]} center distanceFactor={4.5} style={{ pointerEvents: 'none' }}>
          <div
            style={{
              background: isSelected ? 'rgba(15, 23, 42, 0.95)' : 'rgba(15, 23, 42, 0.82)',
              border: `1px solid ${isSelected ? spec.accentColor : 'rgba(148,163,184,0.35)'}`,
              color: '#f8fafc',
              padding: '2px 7px',
              borderRadius: '6px',
              fontSize: '10px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
            }}
          >
            {spec.shortName}
          </div>
        </Html>
      )}
    </group>
  );
};

const ShoeAssembly: React.FC<{
  exploded: boolean;
  selectedId: ComponentId | null;
  hoveredId: ComponentId | null;
  onSelect: (id: ComponentId) => void;
  onHover: (id: ComponentId | null) => void;
  autoRotate: boolean;
  liveClockRef?: React.MutableRefObject<LiveClockState>;
  forceMotorVisualActive?: boolean;
  rightFoot?: boolean;
}> = ({
  exploded,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  autoRotate,
  liveClockRef,
  forceMotorVisualActive,
  rightFoot,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const upperRef = useRef<THREE.Group>(null);
  const heelMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const midMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const toeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const waveRing1Ref = useRef<THREE.Mesh>(null);
  const waveRing2Ref = useRef<THREE.Mesh>(null);

  // Build sleek anatomical shoe sole & upper shapes
  const { soleGeometry, insoleGeometry, wireTubeGeometry } = useMemo(() => {
    const soleShape = new THREE.Shape();
    soleShape.moveTo(-0.34, -1.02);
    soleShape.bezierCurveTo(-0.42, -0.5, -0.36, 0.1, -0.42, 0.55);
    soleShape.bezierCurveTo(-0.44, 0.96, -0.22, 1.15, 0.02, 1.15);
    soleShape.bezierCurveTo(0.28, 1.15, 0.44, 0.92, 0.41, 0.52);
    soleShape.bezierCurveTo(0.36, 0.1, 0.35, -0.45, 0.34, -0.95);
    soleShape.bezierCurveTo(0.32, -1.16, -0.32, -1.18, -0.34, -1.02);

    const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    soleGeo.rotateX(Math.PI / 2);

    const insoleGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    insoleGeo.rotateX(Math.PI / 2);
    insoleGeo.scale(0.88, 1, 0.92);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.08, 0.72),
      new THREE.Vector3(-0.24, 0.12, 0.25),
      new THREE.Vector3(-0.29, 0.18, -0.08),
      new THREE.Vector3(-0.32, 0.38, -0.26),
      new THREE.Vector3(-0.28, 0.38, -0.62),
      new THREE.Vector3(0.0, 0.1, -0.76),
    ]);
    const wireGeo = new THREE.TubeGeometry(curve, 36, 0.014, 8, false);

    return {
      soleGeometry: soleGeo,
      insoleGeometry: insoleGeo,
      wireTubeGeometry: wireGeo,
    };
  }, []);

  useFrame((state, delta) => {
    if (rootRef.current && autoRotate) {
      rootRef.current.rotation.y += delta * 0.28;
    }

    if (upperRef.current) {
      const targetUpperY = exploded ? 0.92 : 0;
      upperRef.current.position.y = THREE.MathUtils.lerp(
        upperRef.current.position.y,
        targetUpperY,
        Math.min(1, delta * 5.5)
      );
    }

    const live = liveClockRef?.current;
    if (live) {
      const pressure = rightFoot ? live.rightPressure : live.leftPressure;
      if (heelMatRef.current) {
        heelMatRef.current.emissiveIntensity = 0.35 + (pressure.heel / 100) * 1.9;
      }
      if (midMatRef.current) {
        midMatRef.current.emissiveIntensity = 0.35 + (pressure.midfoot / 100) * 1.9;
      }
      if (toeMatRef.current) {
        toeMatRef.current.emissiveIntensity = 0.35 + (pressure.toe / 100) * 1.9;
      }
    }

    const motorActive = Boolean(forceMotorVisualActive || live?.motorVisualActive);
    const t =
      live?.manualStartMs !== undefined
        ? (performance.now() - live.manualStartMs) / 1000
        : live && !forceMotorVisualActive
          ? live.simTimeSec
          : state.clock.elapsedTime;
    if (waveRing1Ref.current && waveRing2Ref.current) {
      waveRing1Ref.current.visible = motorActive;
      waveRing2Ref.current.visible = motorActive;
      if (motorActive) {
        const s1 = 1 + ((t * 2.2) % 1) * 1.5;
        const s2 = 1 + ((t * 2.2 + 0.5) % 1) * 1.5;
        waveRing1Ref.current.scale.set(s1, s1, s1);
        waveRing2Ref.current.scale.set(s2, s2, s2);
      }
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.25, 0]}>
      {/* Outer Rubber Sole (Heel, Mid-foot, Toe base) */}
      <mesh geometry={soleGeometry} position={[0, 0.05, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#1a2234" roughness={0.65} metalness={0.18} />
      </mesh>

      {/* Sole Accent Rim */}
      <mesh position={[0, 0.02, 0]} scale={[1.01, 0.45, 1.01]} geometry={soleGeometry}>
        <meshStandardMaterial color="#0f172a" roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Flexible Smart Insole */}
      <ExplodablePart
        id="flexible-insole"
        exploded={exploded}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={onSelect}
        onHover={onHover}
        basePosition={[0, 0.09, 0]}
      >
        <mesh geometry={insoleGeometry}>
          <meshStandardMaterial
            color="#0ea5e9"
            transparent
            opacity={selectedId === 'flexible-insole' ? 0.68 : 0.36}
            roughness={0.4}
          />
        </mesh>
      </ExplodablePart>

      {/* Heel FSR Pressure Sensor */}
      <ExplodablePart
        id="heel-fsr"
        exploded={exploded}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={onSelect}
        onHover={onHover}
        basePosition={[0, 0.11, -0.74]}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.025, 24]} />
          <meshStandardMaterial
            ref={heelMatRef}
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={selectedId === 'heel-fsr' ? 1.5 : 0.5}
          />
        </mesh>
      </ExplodablePart>

      {/* Mid-Foot FSR Pressure Sensor */}
      <ExplodablePart
        id="midfoot-fsr"
        exploded={exploded}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={onSelect}
        onHover={onHover}
        basePosition={[0, 0.11, -0.04]}
      >
        <mesh>
          <boxGeometry args={[0.3, 0.024, 0.24]} />
          <meshStandardMaterial
            ref={midMatRef}
            color="#3b82f6"
            emissive="#3b82f6"
            emissiveIntensity={selectedId === 'midfoot-fsr' ? 1.5 : 0.5}
          />
        </mesh>
      </ExplodablePart>

      {/* Toe FSR Pressure Sensor */}
      <ExplodablePart
        id="toe-fsr"
        exploded={exploded}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={onSelect}
        onHover={onHover}
        basePosition={[0, 0.11, 0.72]}
      >
        <mesh>
          <cylinderGeometry args={[0.17, 0.17, 0.024, 24]} />
          <meshStandardMaterial
            ref={toeMatRef}
            color="#60a5fa"
            emissive="#60a5fa"
            emissiveIntensity={selectedId === 'toe-fsr' ? 1.5 : 0.5}
          />
        </mesh>
      </ExplodablePart>

      {/* Connecting Flexible Wiring Harness */}
      <ExplodablePart
        id="wiring-harness"
        exploded={exploded}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={onSelect}
        onHover={onHover}
        basePosition={[0, 0, 0]}
      >
        <mesh geometry={wireTubeGeometry}>
          <meshStandardMaterial
            color={selectedId === 'wiring-harness' ? '#f8fafc' : '#94a3b8'}
            metalness={0.45}
            roughness={0.35}
          />
        </mesh>
      </ExplodablePart>

      {/* MPU6050 6-Axis Motion Sensor (Lateral Midfoot Collar Frame) */}
      <ExplodablePart
        id="mpu6050"
        exploded={exploded}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={onSelect}
        onHover={onHover}
        basePosition={[0.35, 0.3, -0.08]}
      >
        <mesh>
          <boxGeometry args={[0.07, 0.11, 0.14]} />
          <meshStandardMaterial
            color="#0891b2"
            emissive="#22d3ee"
            emissiveIntensity={selectedId === 'mpu6050' ? 1.2 : 0.35}
            metalness={0.3}
          />
        </mesh>
      </ExplodablePart>

      {/* ESP32 Development Board (Protected Lateral Collar Bay) */}
      <ExplodablePart
        id="esp32"
        exploded={exploded}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={onSelect}
        onHover={onHover}
        basePosition={[-0.36, 0.4, -0.25]}
      >
        <group>
          <mesh>
            <boxGeometry args={[0.06, 0.18, 0.32]} />
            <meshStandardMaterial
              color="#1d4ed8"
              emissive="#3b82f6"
              emissiveIntensity={selectedId === 'esp32' ? 1.2 : 0.3}
              metalness={0.35}
              roughness={0.3}
            />
          </mesh>
          {/* RF shield cap */}
          <mesh position={[-0.036, 0.01, 0.06]}>
            <boxGeometry args={[0.02, 0.11, 0.11]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      </ExplodablePart>

      {/* Separate MOSFET / Transistor Motor Driver Stage */}
      <ExplodablePart
        id="motor-driver"
        exploded={exploded}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={onSelect}
        onHover={onHover}
        basePosition={[-0.35, 0.34, -0.6]}
      >
        <mesh>
          <boxGeometry args={[0.055, 0.12, 0.15]} />
          <meshStandardMaterial
            color="#b45309"
            emissive="#f59e0b"
            emissiveIntensity={selectedId === 'motor-driver' ? 1.3 : 0.35}
            metalness={0.4}
          />
        </mesh>
      </ExplodablePart>

      {/* Battery & BMS Protection Circuit */}
      <ExplodablePart
        id="battery-bms"
        exploded={exploded}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={onSelect}
        onHover={onHover}
        basePosition={[0, 0.48, -0.92]}
      >
        <mesh>
          <boxGeometry args={[0.32, 0.13, 0.12]} />
          <meshStandardMaterial
            color="#15803d"
            emissive="#22c55e"
            emissiveIntensity={selectedId === 'battery-bms' ? 1.1 : 0.25}
            metalness={0.25}
            roughness={0.45}
          />
        </mesh>
      </ExplodablePart>

      {/* Haptic Vibration Motor (Upper Heel Collar — isolated from FSR pads!) */}
      <ExplodablePart
        id="vibration-motor"
        exploded={exploded}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={onSelect}
        onHover={onHover}
        basePosition={[0.32, 0.44, -0.76]}
      >
        <group>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.085, 0.085, 0.045, 24]} />
            <meshStandardMaterial
              color="#dc2626"
              emissive="#ef4444"
              emissiveIntensity={
                forceMotorVisualActive || selectedId === 'vibration-motor' ? 1.6 : 0.35
              }
              metalness={0.65}
              roughness={0.25}
            />
          </mesh>
          {/* Visual vibration wave rings */}
          <mesh ref={waveRing1Ref} rotation={[0, Math.PI / 2, 0]} visible={false}>
            <torusGeometry args={[0.14, 0.012, 12, 32]} />
            <meshBasicMaterial color="#ef4444" transparent opacity={0.8} />
          </mesh>
          <mesh ref={waveRing2Ref} rotation={[0, Math.PI / 2, 0]} visible={false}>
            <torusGeometry args={[0.18, 0.01, 12, 32]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={0.65} />
          </mesh>
        </group>
      </ExplodablePart>

      {/* Translucent Shoe Upper Shell (lifts up in Exploded View) */}
      <group ref={upperRef}>
        {/* Toe box + vamp */}
        <mesh position={[0, 0.25, 0.42]} scale={[0.92, 0.56, 1.35]}>
          <sphereGeometry args={[0.42, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#1e293b"
            transparent
            opacity={exploded ? 0.28 : 0.62}
            roughness={0.35}
            metalness={0.15}
            transmission={0.15}
            depthWrite={false}
          />
        </mesh>
        {/* Heel collar cuff */}
        <mesh position={[0, 0.36, -0.58]}>
          <cylinderGeometry args={[0.35, 0.38, 0.46, 24, 1, true]} />
          <meshPhysicalMaterial
            color="#0f172a"
            transparent
            opacity={exploded ? 0.3 : 0.68}
            roughness={0.45}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {/* Collar accent trim */}
        <mesh position={[0, 0.59, -0.58]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.35, 0.025, 12, 32]} />
          <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.4} />
        </mesh>
      </group>
    </group>
  );
};

export const SmartShoe3D: React.FC<SmartShoe3DProps> = ({
  exploded,
  selectedId,
  onSelectComponent,
  autoRotate = false,
  liveClockRef,
  forceMotorVisualActive = false,
  compactMobile = false,
  embedded = false,
  rightFoot,
}) => {
  const [hoveredId, setHoveredId] = useState<ComponentId | null>(null);

  return (
    <WebGLSafeContainer
      className="canvas-frame"
      fallback={
        <ShoeSvgFallback
          exploded={exploded}
          selectedId={selectedId}
          onSelect={onSelectComponent}
          motorActive={forceMotorVisualActive}
        />
      }
    >
      <Canvas
        camera={{
          position: embedded
            ? [4.1, 2.45, 1.45]
            : compactMobile
              ? [2.1, 1.5, 2.2]
              : [1.85, 1.32, 2.05],
          fov: embedded ? 47 : 40,
        }}
        dpr={[1, 1.75]}
        shadows
      >
        <color attach="background" args={['#080b12']} />
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 6, 4]} intensity={1.3} castShadow />
        <pointLight position={[-3, 2, -2]} intensity={0.7} color="#22d3ee" />
        <pointLight position={[2, 1.5, 2]} intensity={0.5} color="#3b82f6" />

        <EmbeddedView.Provider value={embedded}>
          <ShoeAssembly
            exploded={exploded}
            selectedId={selectedId}
            hoveredId={hoveredId}
            onSelect={onSelectComponent}
            onHover={setHoveredId}
            autoRotate={autoRotate}
            liveClockRef={liveClockRef}
            forceMotorVisualActive={forceMotorVisualActive}
            rightFoot={rightFoot}
          />
        </EmbeddedView.Provider>
        <ContactShadows position={[0, -0.35, 0]} opacity={0.45} scale={5} blur={2.2} />
        <OrbitControls
          enablePan={false}
          minDistance={1.5}
          target={embedded ? [0, 0.5, 0] : [0, 0, 0]}
          maxDistance={embedded ? 7 : 4.8}
          maxPolarAngle={Math.PI / 2 + 0.15}
        />
      </Canvas>

      {/* Quick component strip overlay */}
      {!embedded && (
        <div
          style={{
            position: 'absolute',
            bottom: '0.65rem',
            left: '0.65rem',
            right: '0.65rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.35rem',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          {HARDWARE_COMPONENTS.slice(0, compactMobile ? 5 : 10).map((c) => {
            const active = selectedId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectComponent(c.id)}
                style={{
                  pointerEvents: 'auto',
                  background: active ? 'rgba(59, 130, 246, 0.92)' : 'rgba(15, 23, 42, 0.78)',
                  color: '#f8fafc',
                  border: `1px solid ${active ? '#60a5fa' : 'rgba(148,163,184,0.28)'}`,
                  borderRadius: '999px',
                  padding: '0.2rem 0.55rem',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {c.shortName}
              </button>
            );
          })}
        </div>
      )}
    </WebGLSafeContainer>
  );
};
