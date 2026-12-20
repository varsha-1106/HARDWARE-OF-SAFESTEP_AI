import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Grid, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { LiveClockState } from '../../simulation/engine/SimulationContext';
import { WALKING_PROFILES } from '../../data/walkingProfiles';
import { WebGLSafeContainer } from '../shoe/WebGLSafeCanvas';

interface WalkingCharacter3DProps {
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

  useFrame((state) => {
    const live = liveClockRef.current;
    const profile = WALKING_PROFILES[live.scenarioId];
    const pL = live.cycleProgress;
    const pR = (pL + 0.5) % 1;

    const swingAmp = 0.44 * profile.strideLengthScale;

    // Left leg kinematics
    const hipAngleL = Math.sin(pL * Math.PI * 2) * swingAmp;
    const kneeFlexL = Math.max(
      0.06,
      Math.sin(pL * Math.PI * 2 - 0.85) * 0.55 + 0.14
    );
    let anklePitchL = Math.sin(pL * Math.PI * 2 + 0.7) * 0.24;
    if (profile.footDropFactor > 0.2) {
      anklePitchL -= 0.18 * profile.footDropFactor;
    }

    // Right leg kinematics (scaled for stroke asymmetry if active)
    const rightScale = profile.asymmetryRatio;
    const hipAngleR = Math.sin(pR * Math.PI * 2) * swingAmp * rightScale;
    const kneeFlexR = Math.max(
      0.06,
      Math.sin(pR * Math.PI * 2 - 0.85) * 0.55 * rightScale + 0.14
    );
    const anklePitchR = Math.sin(pR * Math.PI * 2 + 0.7) * 0.22 * rightScale;

    // Slip event kinematic disturbance on left foot
    let slipOffsetZ = 0;
    let slipPitch = 0;
    let rollWobble = 0;

    if (live.scenarioId === 'unstable') {
      rollWobble = Math.sin(live.simTimeSec * 6.5) * 0.12;
    }

    if (live.scenarioId === 'slip' && profile.slipEventWindow) {
      const [wStart, wEnd] = profile.slipEventWindow;
      if (pL >= wStart && pL <= wEnd) {
        const env = Math.sin(((pL - wStart) / (wEnd - wStart)) * Math.PI);
        slipOffsetZ = 0.32 * env;
        slipPitch = -0.35 * env;
        rollWobble = 0.14 * env;
      }
    }

    if (pelvisRef.current) {
      pelvisRef.current.position.y =
        1.16 + Math.abs(Math.cos(pL * Math.PI * 2)) * 0.035;
      pelvisRef.current.rotation.z = rollWobble * 0.65;
      pelvisRef.current.rotation.y = Math.sin(pL * Math.PI * 2) * 0.08;
    }

    if (leftHipRef.current) {
      leftHipRef.current.rotation.x = -hipAngleL - slipPitch * 0.5;
      leftHipRef.current.position.z = slipOffsetZ * 0.4;
    }
    if (leftKneeRef.current) leftKneeRef.current.rotation.x = kneeFlexL;
    if (leftAnkleRef.current) {
      leftAnkleRef.current.rotation.x = anklePitchL + slipPitch;
      leftAnkleRef.current.rotation.z = rollWobble;
    }

    if (rightHipRef.current) rightHipRef.current.rotation.x = -hipAngleR;
    if (rightKneeRef.current) rightKneeRef.current.rotation.x = kneeFlexR;
    if (rightAnkleRef.current) {
      rightAnkleRef.current.rotation.x = anklePitchR;
      rightAnkleRef.current.rotation.z = -rollWobble * 0.5;
    }

    if (leftHeelGlowRef.current) {
      leftHeelGlowRef.current.emissiveIntensity =
        0.3 + (live.leftPressure.heel / 100) * 1.8;
    }
    if (leftToeGlowRef.current) {
      leftToeGlowRef.current.emissiveIntensity =
        0.3 + (live.leftPressure.toe / 100) * 1.8;
    }

    if (vibPulseRef.current) {
      vibPulseRef.current.visible = live.motorVisualActive;
      if (live.motorVisualActive) {
        const s = 1 + ((state.clock.elapsedTime * 2.5) % 1) * 1.25;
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

export const WalkingCharacter3D: React.FC<WalkingCharacter3DProps> = ({
  liveClockRef,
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
            WebGL 3D rendering is unavailable in this environment. Pressure
            heatmaps, gait phase indicators, IMU waveforms, and risk alerts remain
            fully synchronized below.
          </p>
        </div>
      }
    >
      <Canvas camera={{ position: [1.9, 1.15, 2.2], fov: 42 }} dpr={[1, 1.6]} shadows>
        <color attach="background" args={['#080b12']} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 6, 3]} intensity={1.25} castShadow />
        <pointLight position={[-2.5, 2, -2]} intensity={0.6} color="#22d3ee" />

        <WalkerFigure liveClockRef={liveClockRef} />

        <Grid
          position={[0, 0, 0]}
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
          target={[0, 0.65, 0]}
          enablePan={false}
          minDistance={1.5}
          maxDistance={4.8}
          maxPolarAngle={Math.PI / 2 - 0.04}
        />
      </Canvas>
    </WebGLSafeContainer>
  );
};
