import { Belt, RiggedWalker } from './RiggedWalker';
import { legPose } from '../../simulation/motion/legPose';
import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Grid, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { LiveClockState } from '../../simulation/engine/SimulationContext';
import { WALKING_PROFILES } from '../../data/walkingProfiles';
import { WebGLSafeContainer } from '../shoe/WebGLSafeCanvas';

const views: Record<string, [number, number, number]> = {
  Perspective: [2.58, 1.23, 1.43],
  Side: [2.95, 1.06, 0],
  Front: [0, 1.08, 2.95],
  Shoes: [1.52, 0.48, 0.73],
};

interface WalkingCharacter3DProps {
  view?: string;
  liveClockRef: React.MutableRefObject<LiveClockState>;
}

const WalkerFigure: React.FC<{
  liveClockRef: React.MutableRefObject<LiveClockState>;
}> = ({ liveClockRef }) => {
  const pelvisRef = useRef<THREE.Group>(null);
  const leftHipRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const leftAnkleRef = useRef<THREE.Group>(null);
  const rightHipRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);
  const rightAnkleRef = useRef<THREE.Group>(null);
  const vibPulseRef = useRef<THREE.Mesh>(null);
  const leftHeelGlowRef = useRef<THREE.MeshStandardMaterial>(null);
  const leftToeGlowRef = useRef<THREE.MeshStandardMaterial>(null);

  const spine = useRef<THREE.Group>(null);
  const arms = useRef<Array<THREE.Group | null>>([]);
  useFrame(() => {
    const live = liveClockRef.current;
    const profile = WALKING_PROFILES[live.scenarioId];
    const pL = live.cycleProgress;
    const pR = (pL + 0.5) % 1;

    const { slide, catchStep, tilt } = live.motion ?? { slide: 0, catchStep: 0, tilt: 0 };
    const angle = pL * Math.PI * 2;
    const brace = Math.min(1, slide + catchStep);
    const height = 1.1 - 0.024 * Math.cos(2 * angle) - 0.115 * slide - 0.068 * catchStep;
    if (pelvisRef.current) {
      pelvisRef.current.position.set(-0.041 * Math.sin(angle) + 0.06 * tilt, height + 0.05, 0);
      pelvisRef.current.rotation.y = 0.075 * Math.cos(angle);
    }
    if (spine.current) {
      spine.current.rotation.set(
        0.085 - 0.45 * slide + 0.23 * catchStep,
        -0.19 * Math.cos(angle),
        tilt - 0.05 * Math.sin(angle)
      );
    }
    arms.current.forEach((arm, i) => {
      const sign = i ? 1 : -1;
      if (arm)
        arm.rotation.set(
          -sign * 0.41 * Math.cos(angle) - 0.65 * brace,
          0,
          sign * (0.13 + 0.93 * brace + Math.abs(tilt))
        );
    });
    const stride = 0.29 * profile.strideLengthScale;
    const left = legPose(pL, height, stride, profile.footDropFactor, slide, 0);
    const right = legPose(pR, height, stride * profile.asymmetryRatio, 0, 0, catchStep);
    if (leftHipRef.current) leftHipRef.current.rotation.x = left.hip;
    if (leftKneeRef.current) leftKneeRef.current.rotation.x = left.knee;
    if (leftAnkleRef.current) leftAnkleRef.current.rotation.set(left.ankle, 0, tilt);
    if (rightHipRef.current) rightHipRef.current.rotation.x = right.hip;
    if (rightKneeRef.current) rightKneeRef.current.rotation.x = right.knee;
    if (rightAnkleRef.current) rightAnkleRef.current.rotation.set(right.ankle, 0, -tilt * 0.5);

    if (leftHeelGlowRef.current) {
      leftHeelGlowRef.current.emissiveIntensity = 0.3 + (live.leftPressure.heel / 100) * 1.8;
    }
    if (leftToeGlowRef.current) {
      leftToeGlowRef.current.emissiveIntensity = 0.3 + (live.leftPressure.toe / 100) * 1.8;
    }

    if (vibPulseRef.current) {
      vibPulseRef.current.visible = live.motorVisualActive;
      if (live.motorVisualActive) {
        const s = 1 + ((live.simTimeSec * 2.5) % 1) * 1.25;
        vibPulseRef.current.scale.set(s, s, s);
      }
    }
  });

  const renderLeg = (
    side: 'left' | 'right',
    hipRef: React.RefObject<THREE.Group>,
    kneeRef: React.RefObject<THREE.Group>,
    ankleRef: React.RefObject<THREE.Group>
  ) => {
    const xPos = side === 'left' ? -0.17 : 0.17;
    return (
      <group ref={hipRef} position={[xPos, -0.05, 0]}>
        {/* Hip joint */}
        <mesh>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        {/* Thigh */}
        <mesh position={[0, -0.26, 0]} castShadow>
          <capsuleGeometry args={[0.07, 0.36, 8, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>

        {/* Knee */}
        <group ref={kneeRef} position={[0, -0.52, 0]}>
          <mesh>
            <sphereGeometry args={[0.065, 16, 16]} />
            <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.25} />
          </mesh>
          {/* Shin */}
          <mesh position={[0, -0.26, 0]} castShadow>
            <capsuleGeometry args={[0.058, 0.36, 8, 16]} />
            <meshStandardMaterial color="#334155" roughness={0.55} />
          </mesh>

          {/* Ankle + SafeStep Smart Shoe */}
          <group ref={ankleRef} position={[0, -0.52, 0]}>
            <mesh>
              <sphereGeometry args={[0.05, 14, 14]} />
              <meshStandardMaterial color="#22d3ee" />
            </mesh>
            {/* Smart Shoe Shell */}
            <group position={[0, -0.07, 0.08]}>
              <mesh castShadow>
                <boxGeometry args={[0.14, 0.1, 0.34]} />
                <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.2} />
              </mesh>
              {/* Glowing Sole Trim */}
              <mesh position={[0, -0.045, 0]}>
                <boxGeometry args={[0.148, 0.025, 0.35]} />
                <meshStandardMaterial color="#1e40af" />
              </mesh>
              {/* Heel FSR indicator */}
              <mesh position={[0, -0.052, -0.1]}>
                <boxGeometry args={[0.11, 0.015, 0.09]} />
                <meshStandardMaterial
                  ref={side === 'left' ? leftHeelGlowRef : undefined}
                  color="#22d3ee"
                  emissive="#22d3ee"
                  emissiveIntensity={0.6}
                />
              </mesh>
              {/* Toe FSR indicator */}
              <mesh position={[0, -0.052, 0.1]}>
                <boxGeometry args={[0.11, 0.015, 0.09]} />
                <meshStandardMaterial
                  ref={side === 'left' ? leftToeGlowRef : undefined}
                  color="#3b82f6"
                  emissive="#3b82f6"
                  emissiveIntensity={0.6}
                />
              </mesh>
              {/* Collar Electronics Pod */}
              <mesh position={[side === 'left' ? -0.075 : 0.075, 0.03, -0.06]}>
                <boxGeometry args={[0.028, 0.06, 0.1]} />
                <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.4} />
              </mesh>

              {/* Visual Vibration Wave Ring on Left Collar */}
              {side === 'left' && (
                <mesh
                  ref={vibPulseRef}
                  position={[-0.08, 0.05, -0.1]}
                  rotation={[0, Math.PI / 2, 0]}
                  visible={false}
                >
                  <torusGeometry args={[0.14, 0.014, 12, 28]} />
                  <meshBasicMaterial color="#ef4444" transparent opacity={0.85} />
                </mesh>
              )}
            </group>
          </group>
        </group>
      </group>
    );
  };

  return (
    <group>
      <group ref={pelvisRef} position={[0, 1.16, 0]}>
        <group ref={spine}>
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.233, 0.155, 0.39, 28]} />
            <meshStandardMaterial color="#334e70" />
          </mesh>
          <mesh position={[0, 0.49, 0]} castShadow>
            <sphereGeometry args={[0.235, 28, 18]} />
            <meshStandardMaterial color="#334e70" />
          </mesh>
          <mesh position={[0, 0.49, 0.232]}>
            <boxGeometry args={[0.128, 0.024, 0.012]} />
            <meshStandardMaterial color="#50e6ff" emissive="#0088af" />
          </mesh>
          <mesh position={[0, 0.82, 0.027]} scale={[1, 1.22, 1]} castShadow>
            <sphereGeometry args={[0.137, 28, 20]} />
            <meshStandardMaterial color="#94a9c4" />
          </mesh>
          <mesh position={[0, 0.84, 0.111]} scale={[1, 0.42, 0.6]}>
            <sphereGeometry args={[0.126, 24, 16]} />
            <meshStandardMaterial color="#102d49" metalness={0.4} />
          </mesh>
          {[-1, 1].map((sign, i) => (
            <group
              key={sign}
              position={[sign * 0.263, 0.515, 0]}
              ref={(node) => {
                arms.current[i] = node;
              }}
            >
              <mesh position={[0, -0.16, 0]} castShadow>
                <capsuleGeometry args={[0.064, 0.316, 8, 16]} />
                <meshStandardMaterial color="#334e70" />
              </mesh>
              <group position={[0, -0.32, 0]} rotation={[-0.35, 0, 0]}>
                <mesh position={[0, -0.14, 0]} castShadow>
                  <capsuleGeometry args={[0.049, 0.28, 8, 16]} />
                  <meshStandardMaterial color="#647d9b" />
                </mesh>
                <mesh position={[0, -0.351, 0]}>
                  <capsuleGeometry args={[0.048, 0.068, 8, 16]} />
                  <meshStandardMaterial color="#a6bad2" />
                </mesh>
              </group>
            </group>
          ))}
        </group>
        {/* Lower torso / pelvis waist harness */}
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.14, 0.22]} />
          <meshStandardMaterial color="#1e293b" metalness={0.25} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.15, 0.18, 0.2, 20]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </mesh>

        {renderLeg('left', leftHipRef, leftKneeRef, leftAnkleRef)}
        {renderLeg('right', rightHipRef, rightKneeRef, rightAnkleRef)}
      </group>
    </group>
  );
};

class ModelBoundary extends React.Component<{
  fallback: React.ReactNode;
  children: React.ReactNode;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export const WalkingCharacter3D: React.FC<WalkingCharacter3DProps> = ({
  liveClockRef,
  view = 'Perspective',
}) => {
  return (
    <WebGLSafeContainer
      className="canvas-frame canvas-frame-tall"
      fallback={
        <div
          style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            textAlign: 'center',
            gap: '0.75rem',
          }}
        >
          <div className="badge badge-sim">2D Simulation Sync Active</div>
          <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: '42ch' }}>
            WebGL 3D rendering is unavailable in this environment. Pressure heatmaps, gait phase
            indicators, IMU waveforms, and risk alerts remain fully synchronized below.
          </p>
        </div>
      }
    >
      <Canvas key={view} camera={{ position: views[view], fov: 42 }} dpr={[1, 1.6]} shadows>
        <color attach="background" args={['#0a1322']} />
        <hemisphereLight args={['#e6f4ff', '#6d88bf', 1.65]} />
        <directionalLight position={[-3, 3, -4]} intensity={3} color="#67d9ff" />
        <directionalLight position={[4, 6, 3]} intensity={2.15} castShadow />
        <pointLight position={[-2.5, 2, -2]} intensity={0.6} color="#22d3ee" />

        <Belt liveClockRef={liveClockRef} />
        <ModelBoundary fallback={<WalkerFigure liveClockRef={liveClockRef} />}>
          <React.Suspense fallback={null}>
            <RiggedWalker liveClockRef={liveClockRef} />
          </React.Suspense>
        </ModelBoundary>

        <Grid
          position={[0, -0.014, 0]}
          args={[8, 8]}
          cellSize={0.4}
          cellThickness={0.6}
          cellColor="#1e293b"
          sectionSize={1.6}
          sectionThickness={1}
          sectionColor="#334155"
          fadeDistance={7}
        />
        <ContactShadows position={[0, 0.01, 0]} opacity={0.5} scale={4} blur={2} />
        <OrbitControls
          target={[0, view === 'Shoes' ? 0.26 : 0.92, 0]}
          enablePan={false}
          minDistance={1.5}
          maxDistance={4.8}
          maxPolarAngle={Math.PI / 2 - 0.04}
        />
      </Canvas>
    </WebGLSafeContainer>
  );
};
