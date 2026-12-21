import { GaitBaseline, ScenarioId } from '../types/simulation';

export interface WalkingProfileDefinition {
  id: ScenarioId;
  code: string;
  name: string;
  shortName: string;
  category: 'Baseline Profile' | 'Personalized Gait' | 'Anomaly Simulation';
  summary: string;
  clinicalNote: string;
  cadenceHz: number; // strides per second
  strideLengthScale: number;
  heelLiftScale: number;
  asymmetryRatio: number; // right foot amplitude relative to left (1 = symmetric)
  footDropFactor: number; // 0..1 simulated reduced toe clearance / altered heel-toe
  instabilityNoise: number; // 0..1
  slipEventWindow: [number, number] | null; // normalized cycle range if slip occurs
  defaultBaseline: GaitBaseline;
}

export const WALKING_PROFILES: Record<ScenarioId, WalkingProfileDefinition> = {
  elderly: {
    id: 'elderly',
    code: 'PROFILE A',
    name: 'Elderly Person (Steady Slow Gait)',
    shortName: 'Elderly Gait',
    category: 'Baseline Profile',
    summary:
      'Demonstrates a calm, deliberate slow-cadence stride with longer stance duration, gentle heel strike, and balanced left/right weight transfer. Includes rare, mild slips (~every 19 s) with steady recovery.',
    clinicalNote:
      'Illustrative simulation only. Slow walking speed is treated as this individual’s normal personalized baseline — not a hazard.',
    cadenceHz: 0.62,
    strideLengthScale: 0.72,
    heelLiftScale: 0.75,
    asymmetryRatio: 0.96,
    footDropFactor: 0.08,
    instabilityNoise: 0.04,
    slipEventWindow: null,
    defaultBaseline: {
      profileId: 'elderly',
      profileName: 'Elderly Person – Demo Baseline',
      monitoringMode: 'bilateral',
      heelPeak: 72,
      midfootPeak: 58,
      toePeak: 66,
      cadenceSpm: 74,
      stanceRatio: 0.66,
      accelMagMean: 10.6,
      angularMagMean: 82,
      asymmetryIndex: 4,
      calibratedAt: 'Default Simulated Baseline',
      sampleCount: 120,
      isDefaultDemo: true,
    },
  },
  stroke: {
    id: 'stroke',
    code: 'PROFILE B',
    name: 'Stroke Survivor (Asymmetric Baseline)',
    shortName: 'Stroke Survivor',
    category: 'Personalized Gait',
    summary:
      'Demonstrates a personalized asymmetric gait where left and right feet exhibit distinct loading timing and pressure magnitude without triggering false alarms. Includes occasional imbalances and moderate slips (~every 18 s).',
    clinicalNote:
      'Illustrative simulation only. SafeStep AI calibrates to the person’s own asymmetric pattern and alerts only on unusual deviations from that personal baseline.',
    cadenceHz: 0.56,
    strideLengthScale: 0.66,
    heelLiftScale: 0.7,
    asymmetryRatio: 0.74,
    footDropFactor: 0.22,
    instabilityNoise: 0.06,
    slipEventWindow: null,
    defaultBaseline: {
      profileId: 'stroke',
      profileName: 'Stroke Survivor – Asymmetric Baseline',
      monitoringMode: 'bilateral',
      heelPeak: 68,
      midfootPeak: 55,
      toePeak: 54,
      cadenceSpm: 67,
      stanceRatio: 0.69,
      accelMagMean: 10.4,
      angularMagMean: 76,
      asymmetryIndex: 26,
      calibratedAt: 'Default Simulated Baseline',
      sampleCount: 120,
      isDefaultDemo: true,
    },
  },
  'gait-abnormality': {
    id: 'gait-abnormality',
    code: 'PROFILE C',
    name: 'Gait Abnormality (Simulated Foot-Drop Pattern)',
    shortName: 'Gait Abnormality',
    category: 'Personalized Gait',
    summary:
      'Demonstrates altered foot placement with flatter initial contact (midfoot-heavy landing) and reduced toe clearance during swing. Includes periodic imbalances and slips (~every 14 s).',
    clinicalNote:
      'Illustrative simulation only. Altered heel-to-toe transition is modeled as part of the calibrated baseline so pre-existing gait differences remain GREEN.',
    cadenceHz: 0.64,
    strideLengthScale: 0.74,
    heelLiftScale: 0.58,
    asymmetryRatio: 0.88,
    footDropFactor: 0.65,
    instabilityNoise: 0.07,
    slipEventWindow: null,
    defaultBaseline: {
      profileId: 'gait-abnormality',
      profileName: 'Gait Abnormality – Calibrated Baseline',
      monitoringMode: 'bilateral',
      heelPeak: 52,
      midfootPeak: 74,
      toePeak: 58,
      cadenceSpm: 77,
      stanceRatio: 0.65,
      accelMagMean: 10.9,
      angularMagMean: 88,
      asymmetryIndex: 12,
      calibratedAt: 'Default Simulated Baseline',
      sampleCount: 120,
      isDefaultDemo: true,
    },
  },
  unstable: {
    id: 'unstable',
    code: 'PROFILE D',
    name: 'Unstable Walking (Wobble & Pressure Drift)',
    shortName: 'Unstable Walking',
    category: 'Anomaly Simulation',
    summary:
      'Simulates irregular lateral weight shifts, inconsistent heel-to-toe progression, and elevated gyroscope roll/yaw jitter with frequent imbalances and slips (~every 10 s) followed by recovery.',
    clinicalNote:
      'Triggers UNCERTAIN / MONITOR (Amber) during early fluctuations and escalates to POTENTIAL RISK CONFIRMED (Red) when deviations persist across consecutive windows.',
    cadenceHz: 0.7,
    strideLengthScale: 0.68,
    heelLiftScale: 0.68,
    asymmetryRatio: 0.84,
    footDropFactor: 0.28,
    instabilityNoise: 0.52,
    slipEventWindow: null,
    defaultBaseline: {
      profileId: 'elderly',
      profileName: 'Personalized Elderly Baseline (Reference)',
      monitoringMode: 'bilateral',
      heelPeak: 72,
      midfootPeak: 58,
      toePeak: 66,
      cadenceSpm: 74,
      stanceRatio: 0.66,
      accelMagMean: 10.6,
      angularMagMean: 82,
      asymmetryIndex: 4,
      calibratedAt: 'Default Simulated Baseline',
      sampleCount: 120,
      isDefaultDemo: true,
    },
  },
  slip: {
    id: 'slip',
    code: 'PROFILE E',
    name: 'Simulated Potential Slip Event',
    shortName: 'Potential Slip Event',
    category: 'Anomaly Simulation',
    summary:
      'Simulates repeated higher-intensity forward foot slips spaced across normal walking strides (~every 8 s): sudden heel pressure drop, high forward acceleration spike, rapid pitch angular velocity, and full recovery.',
    clinicalNote:
      'Demonstrates multi-window risk confirmation, ESP32 GPIO signal trigger, MOSFET motor driver activation, and visual vibration alert.',
    cadenceHz: 0.75,
    strideLengthScale: 0.82,
    heelLiftScale: 0.8,
    asymmetryRatio: 0.9,
    footDropFactor: 0.15,
    instabilityNoise: 0.35,
    slipEventWindow: [0.18, 0.58],
    defaultBaseline: {
      profileId: 'elderly',
      profileName: 'Personalized Elderly Baseline (Reference)',
      monitoringMode: 'bilateral',
      heelPeak: 72,
      midfootPeak: 58,
      toePeak: 66,
      cadenceSpm: 74,
      stanceRatio: 0.66,
      accelMagMean: 10.6,
      angularMagMean: 82,
      asymmetryIndex: 4,
      calibratedAt: 'Default Simulated Baseline',
      sampleCount: 120,
      isDefaultDemo: true,
    },
  },
};

export const WALKING_PROFILE_LIST: WalkingProfileDefinition[] = [
  WALKING_PROFILES.elderly,
  WALKING_PROFILES.stroke,
  WALKING_PROFILES['gait-abnormality'],
  WALKING_PROFILES.unstable,
  WALKING_PROFILES.slip,
];
