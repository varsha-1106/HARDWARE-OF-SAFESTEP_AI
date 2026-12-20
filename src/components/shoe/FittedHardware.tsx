import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as T from 'three';
import { HARDWARE_COMPONENT_MAP } from '../../data/hardwareComponents';
import type { ComponentId } from '../../types/simulation';
import type { LiveClockState } from '../../simulation/engine/SimulationContext';
import { intensityColor } from '../sensors/PlantarHeatmap';

export type HardwareFocus = {
  selected?: ComponentId | null;
  onSelect?: (id: ComponentId) => void;
};

type Props = HardwareFocus & {
  liveClockRef: React.MutableRefObject<LiveClockState>;
  left: boolean;
  xray?: boolean;
};

const pads = [
  ['heel-fsr', 'heel', -43, 22],
  ['midfoot-fsr', 'midfoot', 52, 17],
  ['toe-fsr', 'toe', 143, 26],
] as const;

// Millimetres relative to the ankle. Mirror the whole lateral bay for the
// other foot. The original pressure pads remain on the GLB's underside.
export function FittedHardware({ left, liveClockRef, xray, selected, onSelect }: Props) {
  const motor = useRef<T.MeshStandardMaterial>(null);
  const driver = useRef<T.MeshStandardMaterial>(null);
  const lights = useRef<(T.MeshStandardMaterial | null)[]>([]);
  const wire = useMemo(
    () =>
      new T.CatmullRomCurve3(
        [
          [0, -61, 143],
          [38, -61, 105],
          [39, -61, 52],
          [37, -60, 16],
          [39, -38, 9],
          [39, -17, -18],
          [35, -21, -44],
          [0, -57, -43],
        ].map((v) => new T.Vector3(...v))
      ),
    []
  );
  useFrame(() => {
    const live = liveClockRef.current;
    const pressure = left ? live.leftPressure : live.rightPressure;
    lights.current.forEach((m, i) => {
      if (m) {
        const value = pressure[pads[i][1]];
        m.color.set(intensityColor(value));
        m.emissive.copy(m.color);
        m.emissiveIntensity = 0.18 + value / 60;
      }
    });
    motor.current!.emissiveIntensity = live.motorVisualActive ? 2.8 : 0.12;
    driver.current!.emissiveIntensity = live.motorVisualActive ? 1.6 : 0.12;
  });

  function part(id: ComponentId, at: [number, number, number], children: React.ReactNode) {
    return (
      <group
        key={id}
        name={id}
        position={at}
        onClick={
          onSelect
            ? (e) => {
                if (e.delta > 4) return;
                e.stopPropagation();
                onSelect(id);
              }
            : undefined
        }
      >
        {children}
        {selected === id && (
          <mesh rotation={[0, Math.PI / 2, 0]} renderOrder={5}>
            <torusGeometry args={[19, 1.4, 6, 36]} />
            <meshBasicMaterial color="#fff" transparent depthTest={false} depthWrite={false} />
          </mesh>
        )}
      </group>
    );
  }
  function board(id: ComponentId, w: number, h: number) {
    return (
      <mesh>
        <boxGeometry args={[6, h, w]} />
        <meshStandardMaterial
          color={HARDWARE_COMPONENT_MAP[id].accentColor}
          metalness={0.28}
          roughness={0.48}
        />
      </mesh>
    );
  }
  return (
    <group scale={[left ? 0.001 : -0.001, 0.001, 0.001]}>
      {!xray && (
        <RoundedBox args={[12, 35, 100]} radius={5} smoothness={2} position={[41, -22, -5]}>
          <meshStandardMaterial color="#121d2c" roughness={0.55} />
        </RoundedBox>
      )}
      {part(
        'esp32',
        [48, -21, -7],
        <>
          {board('esp32', 43, 26)}
          <mesh position={[4, 0, -4]}>
            <boxGeometry args={[3, 16, 20]} />
            <meshStandardMaterial color="#c6d6df" metalness={0.55} />
          </mesh>
          <mesh position={[4, 0, 13]}>
            <boxGeometry args={[3, 15, 8]} />
            <meshStandardMaterial color="#14263c" />
          </mesh>
          {[-9, 9].map((y) => (
            <mesh key={y} position={[3.5, y, 0]}>
              <boxGeometry args={[1, 1, 37]} />
              <meshBasicMaterial color="#ffc681" />
            </mesh>
          ))}
        </>
      )}
      {part(
        'mpu6050',
        [48, -23, 31],
        <>
          {board('mpu6050', 21, 19)}
          <mesh position={[4, 0, 0]}>
            <boxGeometry args={[3, 10, 10]} />
            <meshStandardMaterial color="#112334" />
          </mesh>
        </>
      )}
      {part(
        'motor-driver',
        [48, -32, -42],
        <mesh>
          <boxGeometry args={[6, 11, 18]} />
          <meshStandardMaterial ref={driver} color="#c57614" emissive="#ffb737" />
        </mesh>
      )}
      {part(
        'battery-bms',
        [0, -24, -76],
        <>
          <RoundedBox args={[53, 25, 11]} radius={3} smoothness={2}>
            <meshStandardMaterial color="#195744" />
          </RoundedBox>
          <mesh position={[0, 0, -6]}>
            <boxGeometry args={[34, 4, 1]} />
            <meshBasicMaterial color="#56df9a" />
          </mesh>
        </>
      )}
      {part(
        'vibration-motor',
        [45, -9, -42],
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[14, 14, 10, 32]} />
            <meshStandardMaterial color="#243243" metalness={0.35} />
          </mesh>
          <mesh position={[0, -6, 0]}>
            <cylinderGeometry args={[10, 10, 3, 32]} />
            <meshStandardMaterial ref={motor} color="#b32432" emissive="#ff3022" />
          </mesh>
        </group>
      )}
      {xray && (
        <>
          {part(
            'flexible-insole',
            [0, -67, 57],
            <mesh scale={[44, 4, 131]}>
              <sphereGeometry args={[1, 32, 12]} />
              <meshStandardMaterial color="#279ade" transparent opacity={0.58} depthWrite={false} />
            </mesh>
          )}
          {part(
            'wiring-harness',
            [0, 0, 0],
            <mesh>
              <tubeGeometry args={[wire, 44, 1.5, 6, false]} />
              <meshStandardMaterial color="#ffcf7a" emissive="#865020" />
            </mesh>
          )}
          {pads.map(([id, , z, r], i) =>
            part(
              id,
              [0, -60, z],
              <mesh>
                <cylinderGeometry args={[r, r, 4, 32]} />
                <meshStandardMaterial
                  ref={(m) => {
                    lights.current[i] = m;
                  }}
                />
              </mesh>
            )
          )}
        </>
      )}
    </group>
  );
}
