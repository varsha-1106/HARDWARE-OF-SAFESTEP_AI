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

interface NaturalPattern {
  cycleStrides: number;
  events: Array<{ offset: number; kind: 'slip' | 'imbalance'; strength: number }>;
  strengthStep: number;
}

// Deterministic per-profile natural disturbance cadence scaled by each profile's safety.
// Higher-safety profiles walk steadily longer with rare, milder events; higher-risk
// profiles encounter wobbles and slips more frequently — never on every single stride.
export const NATURAL_INCIDENT_PATTERNS: Record<ScenarioId, NaturalPattern> = {
  elderly: {
    cycleStrides: 12,
    events: [{ offset: 7, kind: 'slip', strength: 0.62 }],
    strengthStep: 0.06,
  },
  stroke: {
    cycleStrides: 10,
    events: [
      { offset: 4, kind: 'imbalance', strength: 0.54 },
      { offset: 7, kind: 'slip', strength: 0.72 },
    ],
    strengthStep: 0.06,
  },
  'gait-abnormality': {
    cycleStrides: 9,
    events: [
      { offset: 3, kind: 'imbalance', strength: 0.64 },
      { offset: 6, kind: 'slip', strength: 0.8 },
    ],
    strengthStep: 0.06,
  },
  unstable: {
    cycleStrides: 7,
    events: [
      { offset: 2, kind: 'imbalance', strength: 0.82 },
      { offset: 4, kind: 'slip', strength: 0.86 },
    ],
    strengthStep: 0.06,
  },
  slip: {
    cycleStrides: 6,
    events: [{ offset: 2, kind: 'slip', strength: 0.94 }],
    strengthStep: 0.04,
  },
};

export function naturalIncident(id: ScenarioId, strides: number): Incident | undefined {
  const pattern = NATURAL_INCIDENT_PATTERNS[id];
  const cycle = Math.floor(Math.max(0, strides) / pattern.cycleStrides);
  const jitter = (n: number) => ((n * 7 + 3) % 3) - 1; // -1, 0, +1 deterministic

  // Pick the active or most recent upcoming event within the current cycle (or trailing recovery from previous cycle).
  const candidates: Incident[] = [];
  for (let c = Math.max(0, cycle - 1); c <= cycle; c++) {
    const cycleBase = c * pattern.cycleStrides;
    const shift = c % 2; // subtle alternating shift so timing feels organic, never metronomic
    for (const ev of pattern.events) {
      const start = cycleBase + ev.offset + shift;
      const strength = Math.min(
        1,
        Math.max(0.45, ev.strength + jitter(c + ev.offset) * pattern.strengthStep)
      );
      candidates.push({ kind: ev.kind, start, strength });
    }
  }
  return candidates.find((ev) => strides >= ev.start - 0.1 && strides < ev.start + 1.55);
}

export function schedule(kind: EventKind, strides: number, strength: number): Incident {
  return { kind, start: Math.ceil(strides) + (kind === 'demo' ? 3 : 0), strength };
}

export function smooth(x: number) {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
}

export function sampleWalk(id: ScenarioId, time: number, explicitEvent?: Incident) {
  const strides = time * WALKING_PROFILES[id].cadenceHz;
  const p = strides % 1;
  const isManual = Boolean(explicitEvent);
  const event = explicitEvent ?? naturalIncident(id, strides);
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
  const slide = !event || event.kind === 'imbalance' ? 0 : strength * envelope(age, 0.16, 0.22, 0.58);
  const catchStep =
    !event || event.kind === 'imbalance' ? 0 : strength * envelope(age - 0.16, 0.26, 0.48, 1);
  const tilt = wobble ? wobble * strength * Math.sin(12 * age) : 0;

  function currentStage() {
    if (!event || age >= 1.5) return 'Walking';
    if (wobble) return 'Imbalance';
    if (age < 0) return isManual ? 'Approach' : 'Walking';
    if (event.kind === 'imbalance') return age < 0.95 ? 'Imbalance' : 'Recovery';
    if (age < 0.32) return 'Slipping';
    return age < 0.75 ? 'Corrective step' : 'Recovery';
  }
  const stage = currentStage();

  const leftPressure = computeFootPressure(p, id, 'left', time, false);
  const rightPressure = computeFootPressure(p, id, 'right', time, false);
  const imu = computeImuReading(p, id, time, false);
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
  return {
    leftPressure,
    rightPressure,
    imu,
    phase: getWalkingPhase(p),
    cycleProgress: p,
    motion: {
      stage,
      slide,
      catchStep,
      tilt: imu.rollDeg / 120,
      age,
      strength: !event || event.kind === 'imbalance' ? 0 : strength,
    },
  };
}
