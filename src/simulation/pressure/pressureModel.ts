import { FootPressure, ScenarioId, WalkingPhase } from '../../types/simulation';
import { WALKING_PROFILES } from '../../data/walkingProfiles';

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, v));
}

function gaussian(x: number, center: number, width: number): number {
  const d = (x - center) / width;
  return Math.exp(-0.5 * d * d);
}

export function getWalkingPhase(cycleProgress: number): WalkingPhase {
  const p = ((cycleProgress % 1) + 1) % 1;
  if (p < 0.16) return 'HEEL_STRIKE';
  if (p < 0.34) return 'FOOT_FLAT';
  if (p < 0.56) return 'MID_STANCE';
  return 'TOE_OFF';
}

export function getPhaseLabel(phase: WalkingPhase): string {
  switch (phase) {
    case 'HEEL_STRIKE':
      return '1. Heel Strike / Initial Contact';
    case 'FOOT_FLAT':
      return '2. Foot Flat / Loading Response';
    case 'MID_STANCE':
      return '3. Mid-Stance';
    case 'TOE_OFF':
      return '4. Toe-Off / Push-Off';
  }
}

/**
 * Generates internally consistent simulated plantar FSR readings (0-100 normalized index)
 * for a single foot given its normalized gait phase p in [0, 1).
 */
export function computeFootPressure(
  cycleProgress: number,
  scenarioId: ScenarioId,
  side: 'left' | 'right',
  simTimeSec: number,
  includeScenarioSlip = true
): FootPressure {
  const profile = WALKING_PROFILES[scenarioId];
  // Right foot is offset by half a stride cycle (0.5)
  const p = ((cycleProgress + (side === 'right' ? 0.5 : 0)) % 1 + 1) % 1;

  // Stance spans roughly 0..0.66 of cycle, swing spans 0.66..1.0
  const ampScale = side === 'right' ? profile.asymmetryRatio : 1;

  // Base heel, midfoot, toe activation curves during stance
  let heel = 76 * gaussian(p, 0.11, 0.085) + 22 * gaussian(p, 0.28, 0.1);
  let midfoot = 62 * gaussian(p, 0.34, 0.13);
  let toe = 74 * gaussian(p, 0.55, 0.095) + 16 * gaussian(p, 0.4, 0.08);

  // Foot-drop-like pattern: reduced initial heel strike, elevated early midfoot slap
  if (profile.footDropFactor > 0.2) {
    const fd = profile.footDropFactor;
    heel *= 1 - 0.38 * fd;
    midfoot += 28 * fd * gaussian(p, 0.18, 0.1);
  }

  // Deterministic harmonic wobble for unstable walking (no unseeded Math.random per chart)
  if (scenarioId === 'unstable') {
    const wobble =
      Math.sin(simTimeSec * 7.4 + (side === 'right' ? 1.3 : 0)) * 18 +
      Math.cos(simTimeSec * 11.2) * 10;
    const shift = Math.sin(simTimeSec * 4.8) * 16;
    heel += wobble * 0.7 - shift * 0.4;
    midfoot += Math.abs(wobble) * 0.55 + shift * 0.6;
    toe -= wobble * 0.5;
  }

  // Potential slip event: sudden loss of heel grip + erratic midfoot spike during loading
  if (includeScenarioSlip && scenarioId === 'slip' && profile.slipEventWindow && side === 'left') {
    const [wStart, wEnd] = profile.slipEventWindow;
    if (p >= wStart && p <= wEnd) {
      const slipIntensity = Math.sin(((p - wStart) / (wEnd - wStart)) * Math.PI);
      heel *= 1 - 0.75 * slipIntensity;
      midfoot = Math.max(midfoot, 24) + 34 * slipIntensity;
      toe *= 0.45;
    }
  }

  // Quiet swing floor (0.68 .. 0.96)
  if (p > 0.68 && p < 0.96) {
    const swingFade = gaussian(p, 0.82, 0.1);
    const keepFactor = Math.max(0.03, 1 - swingFade * 1.1);
    heel *= keepFactor;
    midfoot *= keepFactor;
    toe *= keepFactor;
  }

  const h = Math.round(clamp(heel * ampScale));
  const m = Math.round(clamp(midfoot * ampScale));
  const t = Math.round(clamp(toe * ampScale));
  const total = Math.round((h + m + t) / 3);

  return { heel: h, midfoot: m, toe: t, total };
}
