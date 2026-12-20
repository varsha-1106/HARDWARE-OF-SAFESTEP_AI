import { LiveShoe } from '../shoe/LiveShoe';
import { strideMetres } from '../../simulation/motion/balance';
import React, { useMemo, useRef } from 'react';
import { useFrame, createPortal } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as T from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { LiveClockState } from '../../simulation/engine/SimulationContext';
import { createWalkerRig } from '../../simulation/motion/walkerRig';
import { WALKING_PROFILES } from '../../data/walkingProfiles';

type Props = { liveClockRef: React.MutableRefObject<LiveClockState> };

// Hide the stock mannequin feet inside the fitted shoes. Keep the foot
// bones for IK and portals, and leave the cached GLB geometry untouched.
function fitAnkle(mesh: T.SkinnedMesh) {
  const geometry = mesh.geometry.clone();
  const indices = geometry.getIndex()!;
  const skin = geometry.getAttribute('skinIndex');
  const covered = mesh.skeleton.bones.map((b) => /(Foot|ToeBase|Toe_End)$/.test(b.name));
  const visible: number[] = [];
  for (let i = 0; i < indices.count; i += 3) {
    const a = indices.getX(i),
      b = indices.getX(i + 1),
      c = indices.getX(i + 2);
    if (![a, b, c].every((v) => covered[skin.getX(v)])) visible.push(a, b, c);
  }
  geometry.setIndex(visible);
  mesh.geometry = geometry;
}

export function RiggedWalker({ liveClockRef }: Props) {
  const { scene, animations } = useGLTF('/models/safestep_walker.glb');
  const { body, rig } = useMemo(() => {
    const body = clone(scene);
    body.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        if (obj instanceof T.SkinnedMesh) fitAnkle(obj);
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
        if (node instanceof T.SkinnedMesh) node.geometry.dispose();
      }),
    [body]
  );
  useFrame(() => rig.update(liveClockRef.current));
  const fitted = (left: boolean) => (
    <group scale={100}>
      <mesh position={[0, 0.006, 0]}>
        <cylinderGeometry args={[0.048, 0.039, 0.065, 24]} />
        <meshStandardMaterial color="#16233a" />
      </mesh>
      <LiveShoe liveClockRef={liveClockRef} left={left} />
    </group>
  );
  return (
    <>
      <primitive object={body} />
      {createPortal(fitted(true), rig.left)}
      {createPortal(fitted(false), rig.right)}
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
