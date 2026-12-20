import { WALKING_PROFILES } from '../../data/walkingProfiles';
import type { ScenarioId } from '../../types/simulation';
import { smooth } from '../engine/walk';

export const strideMetres = (id: ScenarioId) => 1.44 * WALKING_PROFILES[id].strideLengthScale;

const ramp = (x: number, from: number, to: number) => smooth((x - from) / (to - from));
const pulse = (x: number, a: number, b: number, c: number, d: number) =>
  ramp(x, a, b) * (1 - ramp(x, c, d));

// Absolute stride time keeps playback, pausing and reverse scrubbing deterministic.
export function balancePose(
  id: ScenarioId,
  phase: number,
  age: number,
  strength: number,
  tilt: number
) {
  const profile = WALKING_PROFILES[id];
  const stride = strideMetres(id);
  const angle = phase * 2 * Math.PI;
  const slip = strength * pulse(age, 0, 0.18, 0.23, 0.43);
  const brace = strength * pulse(age, 0.075, 0.31, 0.52, 0.91);
  const settle = strength * pulse(age, 0.43, 0.73, 0.92, 1.48);
  const transfer = strength * pulse(age, 0.32, 0.56, 0.69, 0.98);
  const wobble = tilt - 0.12 * slip;
  const caution = Math.min(
    0.97,
    0.12 + profile.footDropFactor * 0.38 + 0.77 * settle + Math.abs(wobble) * 2
  );
  const leftFoot = foot(true);
  const rightFoot = foot(false);

  function foot(left: boolean) {
    const p = (phase + (left ? 0 : 0.5)) % 1;
    const drop = left ? profile.footDropFactor : 0;
    const swing = Math.max(0, (p - 0.63) / 0.37);
    const lift = Math.sin(Math.PI * swing) ** 2;
    // Move the stance foot at belt speed. Only the slipping heel breaks traction.
    // The opposite foot swings out, lands wider, and stays there until its next toe-off.
    const skid = left ? strength * pulse(age, 0.015, 0.145, 0.64, 0.98) : 0;
    const plant = left ? 0 : strength * pulse(age, 0.14, 0.48, 1.13, 1.5);
    const pivot = pulse(p, 0.46, 0.65, 0.66, 0.84);
    const heel = 1 - ramp(p, 0, 0.115) + ramp(p, 0.86, 1);
    const pitch =
      0.53 * pivot - 0.235 * heel * (1 - drop) + 0.19 * lift * drop - (left ? 0.35 * slip : 0);
    const roll = Math.sin(pitch);
    const clearance =
      lift *
      ((left ? 0.069 : 0.069 * profile.asymmetryRatio) - 0.05 * drop + (left ? 0 : 0.064 * brace));
    // Rotate about the contacting edge of the outsole, then lift during swing.
    const edge = pitch > 0 ? 0.194 : -0.078;
    return {
      x: (left ? 1 : -1) * (0.078 + 0.015 * lift + 0.125 * plant + 0.038 * skid),
      y: 0.105 * Math.cos(pitch) + edge * roll + clearance,
      z:
        stride * (0.276 - p + smooth(swing)) +
        0.342 * skid -
        0.065 * plant +
        0.105 * roll +
        edge * (1 - Math.cos(pitch)) -
        (left ? 0 : 0.18 * (1 - profile.asymmetryRatio)),
      pitch,
    };
  }

  return {
    stride,
    leftFoot,
    rightFoot,
    slip,
    brace,
    settle,
    caution,
    wobble,
    // The trunk first lags the sliding heel, then moves over the new supporting leg.
    shiftX: 0.029 * Math.sin(angle - 0.24) - 0.119 * transfer + 0.12 * wobble,
    shiftZ: -0.083 * slip + 0.065 * brace - 0.046 * transfer + 0.019 * settle,
    catchTime: Math.max(0, Math.min(1, age / 0.94)),
    alertTime: Math.max(0, Math.min(1, age / 0.56)),
  };
}
