import { smooth } from '../engine/walk';

// Solve the two 52 cm links from a treadmill-relative ankle target.
// Positive Z is forward. Heel and toe pivots keep the sole above the floor.
export function legPose(
  p: number,
  hipHeight: number,
  amplitude: number,
  drop: number,
  slide: number,
  correction: number
) {
  const swing = Math.max(0, (p - 0.66) / 0.34);
  const lift = Math.sin(Math.PI * swing);
  const travel = p <= 0.66 ? 1 - (2 * p) / 0.66 : 2 * smooth(swing) - 1;
  const z = amplitude * travel + 0.24 * slide + 0.08 * correction * lift;
  const heel = -0.18 * (1 - drop) * (1 - smooth(p / 0.13) + smooth((p - 0.87) / 0.13));
  const toe = 0.36 * smooth((p - 0.46) / 0.2) * (1 - smooth(swing / 0.55));
  const pitch = heel + toe + 0.15 * drop * lift - 0.22 * slide;
  const sole = 0.13 * Math.cos(pitch) + Math.sin(pitch) * (pitch > 0 ? 0.255 : -0.095);
  const y = hipHeight - sole - lift * (0.105 - 0.055 * drop + 0.07 * correction);
  const knee = 2 * Math.acos(Math.min(1, Math.hypot(y, z) / 1.04));
  const hip = -Math.atan2(z, y) - knee / 2;
  return { hip, knee, ankle: pitch - hip - knee };
}
