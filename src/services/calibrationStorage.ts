import { GaitBaseline, MonitoringMode, ScenarioId } from '../types/simulation';
import { WALKING_PROFILES } from '../data/walkingProfiles';

const STORAGE_KEY = 'safestep_ai_personalized_baselines_v1';

function isValidBaseline(value: unknown): value is GaitBaseline {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.profileId === 'string' &&
    typeof v.profileName === 'string' &&
    typeof v.heelPeak === 'number' &&
    Number.isFinite(v.heelPeak) &&
    typeof v.midfootPeak === 'number' &&
    Number.isFinite(v.midfootPeak) &&
    typeof v.toePeak === 'number' &&
    Number.isFinite(v.toePeak) &&
    typeof v.cadenceSpm === 'number' &&
    Number.isFinite(v.cadenceSpm) &&
    typeof v.accelMagMean === 'number' &&
    Number.isFinite(v.accelMagMean) &&
    typeof v.angularMagMean === 'number' &&
    Number.isFinite(v.angularMagMean) &&
    typeof v.calibratedAt === 'string'
  );
}

export function loadSavedBaselines(): Partial<Record<ScenarioId, GaitBaseline>> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};

    const result: Partial<Record<ScenarioId, GaitBaseline>> = {};
    for (const key of Object.keys(parsed) as ScenarioId[]) {
      if (isValidBaseline(parsed[key])) {
        result[key] = parsed[key] as GaitBaseline;
      }
    }
    return result;
  } catch {
    // Safely recover from corrupted localStorage or unavailable storage
    return {};
  }
}

export function saveBaseline(baseline: GaitBaseline): boolean {
  try {
    if (!isValidBaseline(baseline)) return false;
    const current = loadSavedBaselines();
    current[baseline.profileId] = baseline;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    return true;
  } catch {
    return false;
  }
}

export function clearBaseline(profileId: ScenarioId): void {
  try {
    const current = loadSavedBaselines();
    delete current[profileId];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage errors safely
  }
}

export function getBaselineForScenario(scenarioId: ScenarioId): GaitBaseline {
  const saved = loadSavedBaselines();
  if (saved[scenarioId]) {
    return saved[scenarioId]!;
  }
  // For anomaly scenarios (unstable/slip), default reference baseline is elderly
  const fallbackId: ScenarioId =
    scenarioId === 'unstable' || scenarioId === 'slip' ? 'elderly' : scenarioId;
  return saved[fallbackId] ?? WALKING_PROFILES[scenarioId].defaultBaseline;
}

export function createCalibratedBaseline(
  profileId: ScenarioId,
  monitoringMode: MonitoringMode,
  samples: Array<{
    heel: number;
    midfoot: number;
    toe: number;
    accelMag: number;
    angularMag: number;
    asymmetry: number;
  }>
): GaitBaseline {
  const profile = WALKING_PROFILES[profileId];
  if (samples.length === 0) {
    return {
      ...profile.defaultBaseline,
      monitoringMode,
      isDefaultDemo: false,
      calibratedAt: new Date().toLocaleString(),
    };
  }

  const maxHeel = Math.max(...samples.map((s) => s.heel));
  const maxMid = Math.max(...samples.map((s) => s.midfoot));
  const maxToe = Math.max(...samples.map((s) => s.toe));
  const meanAccel = samples.reduce((sum, s) => sum + s.accelMag, 0) / samples.length;
  const meanGyro = samples.reduce((sum, s) => sum + s.angularMag, 0) / samples.length;
  const meanAsym = samples.reduce((sum, s) => sum + s.asymmetry, 0) / samples.length;

  return {
    profileId,
    profileName: `${profile.shortName} (Locally Calibrated)`,
    monitoringMode,
    heelPeak: Math.round(maxHeel),
    midfootPeak: Math.round(maxMid),
    toePeak: Math.round(maxToe),
    cadenceSpm: Math.round(profile.cadenceHz * 120),
    stanceRatio: profile.defaultBaseline.stanceRatio,
    accelMagMean: Math.round(meanAccel * 100) / 100,
    angularMagMean: Math.round(meanGyro),
    asymmetryIndex: Math.round(meanAsym),
    calibratedAt: new Date().toLocaleString(),
    sampleCount: samples.length,
    isDefaultDemo: false,
  };
}
