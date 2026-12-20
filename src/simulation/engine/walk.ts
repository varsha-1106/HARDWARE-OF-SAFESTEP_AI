import { WALKING_PROFILES } from '../../data/walkingProfiles';
import { ScenarioId } from '../../types/simulation';
import { computeImuReading } from '../motion/imuModel';
import { computeFootPressure, getWalkingPhase } from '../pressure/pressureModel';

export type EventKind = 'slip' | 'imbalance' | 'demo';
export interface Incident {
  kind: EventKind;
  start: number; // absolute stride count, aligned to left contact
  strength: number;
}

export function schedule(kind: EventKind, strides: number, strength: number): Incident {
  return { kind, start: Math.ceil(strides) + (kind === 'demo' ? 3 : 0), strength };
}

export function smooth(x: number) {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
}

export function sampleWalk(id: ScenarioId, time: number, event?: Incident) {
  const strides = time * WALKING_PROFILES[id].cadenceHz;
  const p = strides % 1;
  const age = event ? strides - event.start : -Infinity;
  const envelope = (t: number, rise: number, hold: number, end: number) =>
    smooth(t / rise) * smooth((end - t) / (end - hold));
  const strength = event?.strength ?? 1;
  const wobble =
    event?.kind === 'demo'
      ? envelope(age + 2, 0.2, 0.65, 1)
      : event?.kind === 'imbalance'
        ? envelope(age, 0.15, 0.55, 0.95)
        : 0;
  const slide = event?.kind === 'imbalance' ? 0 : strength * envelope(age, 0.16, 0.22, 0.58);
  const catchStep =
    event?.kind === 'imbalance' ? 0 : strength * envelope(age - 0.16, 0.26, 0.48, 1);
  const tilt = wobble ? wobble * strength * Math.sin(12 * age) : 0;

  const legacy = WALKING_PROFILES[id].slipEventWindow;
  function currentStage() {
    if (id === 'unstable') return 'Imbalance';
    if (legacy) {
      if (p < legacy[0]) return 'Approach';
      if (p < legacy[0] + 0.24) return 'Slipping';
      return p < 0.72 ? 'Corrective step' : 'Recovery';
    }
    if (!event || age >= 1.5) return 'Walking';
    if (wobble) return 'Imbalance';
    if (age < 0) return 'Approach';
    if (event.kind === 'imbalance') return age < 0.95 ? 'Imbalance' : 'Recovery';
    if (age < 0.32) return 'Slipping';
    return age < 0.75 ? 'Corrective step' : 'Recovery';
  }
  const stage = currentStage();
  // Keep the repeated slide through left stance, then blend back during swing.
  const responseAge = legacy
    ? p < 0.64
      ? (0.64 * (p - legacy[0])) / (0.64 - legacy[0])
      : 0.64 + (0.86 * (p - 0.64)) / 0.36
    : age;

  const leftPressure = computeFootPressure(p, id, 'left', time);
  const rightPressure = computeFootPressure(p, id, 'right', time);
  const imu = computeImuReading(p, id, time);
  if (slide || tilt || catchStep) {
    leftPressure.heel = Math.round(leftPressure.heel * (1 - 0.88 * slide));
    leftPressure.midfoot = Math.min(
      100,
      Math.round(leftPressure.midfoot + 37 * slide + 20 * Math.abs(tilt))
    );
    rightPressure.heel = Math.min(100, Math.round(rightPressure.heel * (1 + 0.45 * catchStep)));
    for (const foot of [leftPressure, rightPressure]) {
      foot.total = Math.round((foot.heel + foot.midfoot + foot.toe) / 3);
    }
    imu.accelX += 11 * slide - 2 * catchStep;
    imu.accelY += 5 * tilt;
    imu.gyroX -= 215 * slide;
    imu.gyroY += 135 * slide + 108 * tilt;
    imu.rollDeg += 18 * slide + 17 * tilt - 5 * catchStep;
    imu.pitchDeg -= 22 * slide;
    imu.accelMag = Math.hypot(imu.accelX, imu.accelY, imu.accelZ);
    imu.angularMag = Math.hypot(imu.gyroX, imu.gyroY, imu.gyroZ);
  }
  const repeated =
    legacy && p >= legacy[0] && p <= legacy[1]
      ? Math.sin((Math.PI * (p - legacy[0])) / (legacy[1] - legacy[0]))
      : 0;
  return {
    leftPressure,
    rightPressure,
    imu,
    phase: getWalkingPhase(p),
    cycleProgress: p,
    motion: {
      stage,
      slide: slide + repeated,
      catchStep,
      tilt: imu.rollDeg / 120,
      // The repeating slip preset completes its response before the next stride.
      age: responseAge,
      strength: legacy ? 1 : !event || event.kind === 'imbalance' ? 0 : strength,
    },
  };
}
