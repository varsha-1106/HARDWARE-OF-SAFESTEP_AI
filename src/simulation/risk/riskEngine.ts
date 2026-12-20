import {
  FootPressure,
  GaitBaseline,
  ImuReading,
  RiskAssessment,
  RiskConfig,
  RiskLevel,
  ScenarioId,
} from '../../types/simulation';
import { WALKING_PROFILES } from '../../data/walkingProfiles';

export const DEFAULT_RISK_CONFIG: RiskConfig = {
  uncertainThreshold: 18,
  deviationThreshold: 34,
  requiredConsecutiveWindows: 3,
};

export interface RiskEvaluationInput {
  scenarioId: ScenarioId;
  leftPressure: FootPressure;
  rightPressure: FootPressure;
  imu: ImuReading;
  baseline: GaitBaseline;
  config: RiskConfig;
  previousConsecutiveWindows: number;
  cycleProgress: number;
}

/**
 * SIMULATED RISK-DECISION ENGINE
 * Compares current features against the individual's personalized baseline.
 * Pre-existing slow, asymmetric, or altered gait patterns matching the user's baseline
 * remain GREEN (NORMAL). Only sustained unusual deviations trigger AMBER/RED.
 */
export function evaluateSimulatedRisk(input: RiskEvaluationInput): RiskAssessment {
  const {
    scenarioId,
    leftPressure,
    rightPressure,
    imu,
    baseline,
    config,
    previousConsecutiveWindows,
    cycleProgress,
  } = input;

  const reasons: string[] = [];
  const profile = WALKING_PROFILES[scenarioId];

  // 1. Compare pressure load profile against personal baseline peaks
  const currentMaxHeel = Math.max(leftPressure.heel, rightPressure.heel);
  const currentMaxMid = Math.max(leftPressure.midfoot, rightPressure.midfoot);
  const currentMaxToe = Math.max(leftPressure.toe, rightPressure.toe);

  // Instantaneous asymmetry difference vs personal baseline asymmetryIndex
  const totalL = Math.max(1, leftPressure.total);
  const totalR = Math.max(1, rightPressure.total);
  const instantAsymmetry =
    totalL + totalR > 15 ? (Math.abs(totalL - totalR) / Math.max(totalL, totalR)) * 100 : baseline.asymmetryIndex;

  // Deviation components
  let pressureDeviation = 0;
  let motionDeviation = 0;

  // Check if user is walking in a calibrated baseline scenario vs an anomaly scenario
  const isMatchedBaselineProfile =
    scenarioId === baseline.profileId &&
    scenarioId !== 'unstable' &&
    scenarioId !== 'slip';

  // Motion deviation from baseline mean
  const accelDelta = Math.abs(imu.accelMag - baseline.accelMagMean);
  const gyroDelta = Math.abs(imu.angularMag - baseline.angularMagMean);

  if (accelDelta > 3.2) {
    motionDeviation += Math.min(45, (accelDelta - 3.2) * 8.5);
    reasons.push('Sudden change in foot acceleration magnitude vs. baseline');
  }

  if (gyroDelta > 75) {
    motionDeviation += Math.min(40, (gyroDelta - 75) * 0.42);
    reasons.push('Unusual angular velocity spike detected by MPU6050');
  }

  if (Math.abs(imu.rollDeg) > 12) {
    motionDeviation += Math.min(30, (Math.abs(imu.rollDeg) - 12) * 2.2);
    reasons.push('Pronounced lateral foot roll outside steady stance range');
  }

  // Pressure transition anomalies
  if (scenarioId === 'slip' && profile.slipEventWindow) {
    const [wStart, wEnd] = profile.slipEventWindow;
    const p = ((cycleProgress % 1) + 1) % 1;
    if (p >= wStart && p <= wEnd) {
      pressureDeviation += 38;
      reasons.push('Sudden heel-to-toe pressure drop during loading phase');
    }
  } else if (scenarioId === 'unstable') {
    const asymShift = Math.abs(instantAsymmetry - baseline.asymmetryIndex);
    if (asymShift > 16 || currentMaxMid > baseline.midfootPeak + 14) {
      pressureDeviation += 24;
      reasons.push('Irregular heel-to-toe pressure transfer and weight shift');
    }
  }

  // Ensure a matched personalized baseline (Elderly / Stroke / Gait Abnormality)
  // is not penalized for normal stride swing or its own calibrated asymmetry.
  let rawScore = pressureDeviation + motionDeviation;
  if (isMatchedBaselineProfile) {
    rawScore = Math.min(12, rawScore * 0.25);
    reasons.length = 0;
    reasons.push('Observations align with the wearer’s personalized baseline pattern');
  } else {
    // Check baseline peak drift if user switched to a markedly different uncalibrated gait
    if (
      scenarioId !== 'unstable' &&
      scenarioId !== 'slip' &&
      baseline.profileId !== scenarioId
    ) {
      const heelDiff = Math.abs(profile.defaultBaseline.heelPeak - baseline.heelPeak);
      const asymDiff = Math.abs(profile.defaultBaseline.asymmetryIndex - baseline.asymmetryIndex);
      rawScore = Math.max(rawScore, Math.min(26, (heelDiff + asymDiff) * 0.55));
      if (rawScore >= config.uncertainThreshold && reasons.length === 0) {
        reasons.push(
          `Pattern differs from saved ${baseline.profileName}; monitoring before alerting`
        );
      }
    }
  }

  // Avoid unused var warning while keeping informative metrics
  void currentMaxHeel;
  void currentMaxToe;

  const deviationScore = Math.round(Math.max(0, Math.min(100, rawScore)));
  const isAbnormalWindow = deviationScore >= config.uncertainThreshold;
  const isHighDeviation = deviationScore >= config.deviationThreshold;

  const consecutiveAbnormalWindows = isAbnormalWindow
    ? Math.min(config.requiredConsecutiveWindows + 2, previousConsecutiveWindows + 1)
    : 0;

  let level: RiskLevel = 'NORMAL';
  let confidencePassed = false;
  let motorActivated = false;

  if (
    isHighDeviation &&
    consecutiveAbnormalWindows >= config.requiredConsecutiveWindows
  ) {
    level = 'RISK';
    confidencePassed = true;
    motorActivated = true;
    reasons.push(
      `Confirmed across ${consecutiveAbnormalWindows} consecutive observation windows`
    );
  } else if (isAbnormalWindow || isHighDeviation) {
    level = 'UNCERTAIN';
    if (reasons.length === 0) {
      reasons.push('Transient deviation observed — awaiting consecutive window check');
    }
  } else {
    level = 'NORMAL';
    if (reasons.length === 0) {
      reasons.push('Pressure and IMU kinematics within personalized baseline limits');
    }
  }

  // Pipeline stage index (0..6) for visual animation
  const activeStageIndex =
    level === 'RISK' ? 6 : level === 'UNCERTAIN' ? 5 : 3;

  return {
    level,
    deviationScore,
    consecutiveAbnormalWindows,
    requiredWindows: config.requiredConsecutiveWindows,
    confidencePassed,
    motorActivated,
    reasons,
    activeStageIndex,
  };
}
