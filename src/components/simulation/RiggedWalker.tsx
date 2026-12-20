import { strideMetres } from '../../simulation/motion/balance';
import React, { useMemo, useRef } from 'react';
import { useFrame, createPortal } from '@react-three/fiber';
import { RoundedBox, useGLTF } from '@react-three/drei';
import * as T from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { LiveClockState } from '../../simulation/engine/SimulationContext';
import { createWalkerRig } from '../../simulation/motion/walkerRig';
import { WALKING_PROFILES } from '../../data/walkingProfiles';

type Props = { liveClockRef: React.MutableRefObject<LiveClockState> };

function SmartShoe({ liveClockRef, left }: Props & { left: boolean }) {
  const heel = useRef<T.MeshStandardMaterial>(null);
  const toe = useRef<T.MeshStandardMaterial>(null);
  const pulse = useRef<T.Mesh>(null);
  useFrame(() => {
    const live = liveClockRef.current;
    const pressure = left ? live.leftPressure : live.rightPressure;
    heel.current!.emissiveIntensity = 0.1 + pressure.heel / 40;
    toe.current!.emissiveIntensity = 0.1 + pressure.toe / 40;
    if (pulse.current) {
      pulse.current.visible = live.motorVisualActive;
      pulse.current.scale.setScalar(1 + 0.85 * ((live.simTimeSec * 3) % 1));
    }
  });
  return (
    <group scale={100}>
      <RoundedBox
        args={[0.126, 0.033, 0.272]}
        radius={0.016}
        smoothness={3}
        position={[0, -0.088, 0.058]}
      >
        <meshStandardMaterial color="#9daec6" />
      </RoundedBox>
      <mesh position={[0, -0.056, 0.076]} scale={[0.068, 0.05, 0.128]}>
        <sphereGeometry args={[1, 24, 14]} />
        <meshStandardMaterial color="#182543" />
      </mesh>
      <RoundedBox args={[0.124, 0.117, 0.145]} radius={0.035} position={[0, -0.023, -0.002]}>
        <meshStandardMaterial color="#213556" />
      </RoundedBox>
      <RoundedBox args={[0.13, 0.019, 0.065]} radius={0.008} position={[0, -0.079, -0.036]}>
        <meshStandardMaterial ref={heel} color="#127f93" emissive="#2beefa" />
      </RoundedBox>
      <RoundedBox args={[0.129, 0.019, 0.073]} radius={0.008} position={[0, -0.079, 0.133]}>
        <meshStandardMaterial ref={toe} color="#1456aa" emissive="#489eff" />
      </RoundedBox>
      <RoundedBox
        args={[0.018, 0.046, 0.057]}
        radius={0.008}
        position={[left ? 0.065 : -0.065, 0.004, -0.01]}
      >
        <meshStandardMaterial color="#14cadb" emissive="#007696" />
      </RoundedBox>
      {left && (
        <mesh ref={pulse} rotation={[Math.PI / 2, 0, 0]} visible={false}>
          <torusGeometry args={[0.11, 0.008, 8, 36]} />
          <meshBasicMaterial color="#ff5245" />
        </mesh>
      )}
    </group>
  );
}

export function RiggedWalker({ liveClockRef }: Props) {
  const { scene, animations } = useGLTF('/models/safestep_walker.glb');
  const { body, rig } = useMemo(() => {
    const body = clone(scene);
    body.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.frustumCulled = false;
        obj.castShadow = true;
        const surface = obj.name === 'Beta_Surface';
        obj.material = new T.MeshStandardMaterial({
          color: surface ? '#aac4d9' : '#203554',
          metalness: surface ? 0.22 : 0.12,
          roughness: 0.48,
        });
      }
    });
    return { body, rig: createWalkerRig(body, animations) };
  }, [scene, animations]);
  React.useEffect(
    () => () =>
      body.traverse((node) => {
        if (node instanceof T.Mesh) node.material.dispose();
      }),
    [body]
  );
  useFrame(() => rig.update(liveClockRef.current));
  return (
    <>
      <primitive object={body} />
      {createPortal(<SmartShoe liveClockRef={liveClockRef} left />, rig.left)}
      {createPortal(<SmartShoe liveClockRef={liveClockRef} left={false} />, rig.right)}
    </>
  );
}

export function Belt({ liveClockRef }: Props) {
  const belt = useRef<T.Group>(null);
  useFrame(() => {
    const live = liveClockRef.current;
    const profile = WALKING_PROFILES[live.scenarioId];
    belt.current!.position.z =
      -(live.simTimeSec * profile.cadenceHz * strideMetres(live.scenarioId)) % 0.4;
  });
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.006, 0]} receiveShadow>
        <planeGeometry args={[1.4, 12]} />
        <meshStandardMaterial color="#16243a" roughness={1} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.69, -0.002, 0]}>
          <boxGeometry args={[0.009, 0.002, 12]} />
          <meshBasicMaterial color="#30748c" />
        </mesh>
      ))}
      <group ref={belt}>
        {Array.from({ length: 22 }, (_, i) => (
          <mesh key={i} position={[0, -0.003, (i - 10) * 0.4]}>
            <boxGeometry args={[1.36, 0.001, 0.006]} />
            <meshBasicMaterial color="#28405a" />
          </mesh>
        ))}
      </group>
    </>
  );
}
