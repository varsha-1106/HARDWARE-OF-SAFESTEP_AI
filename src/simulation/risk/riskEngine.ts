import {
  FootPressure,
  GaitBaseline,
  ImuReading,
  RiskAssessment,
  RiskConfig,
  RiskLevel,
  ScenarioId,
} from '../../types/simulation';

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
  const { leftPressure, rightPressure, imu, baseline, config, previousConsecutiveWindows } = input;

  const reasons: string[] = [];

  const peak = Math.max(leftPressure.midfoot, rightPressure.midfoot);
  const pressureDeviation = Math.min(30, Math.max(0, peak - baseline.midfootPeak - 12));
  if (pressureDeviation > 8) reasons.push('Midfoot pressure above calibrated peak');
  let motionDeviation = 0;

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

  // Horizontal surge and lateral rotation are independent of the scenario label.
  if (Math.abs(imu.accelX) > 5) {
    motionDeviation += Math.min(45, (Math.abs(imu.accelX) - 5) * 10);
    reasons.push('Longitudinal acceleration surge');
  }
  if (Math.abs(imu.gyroY) > 72 && Math.abs(imu.rollDeg) > 8) {
    motionDeviation += 22;
    reasons.push('Lateral rotation with excessive roll');
  }
  const rawScore = pressureDeviation + motionDeviation;
  const deviationScore = Math.round(Math.max(0, Math.min(100, rawScore)));
  const isAbnormalWindow = deviationScore >= config.uncertainThreshold;
  const isHighDeviation = deviationScore >= config.deviationThreshold;

  const consecutiveAbnormalWindows = isAbnormalWindow
    ? Math.min(config.requiredConsecutiveWindows + 2, previousConsecutiveWindows + 1)
    : 0;

  let level: RiskLevel = 'NORMAL';
  let confidencePassed = false;
  let motorActivated = false;

  if (isHighDeviation && consecutiveAbnormalWindows >= config.requiredConsecutiveWindows) {
    level = 'RISK';
    confidencePassed = true;
    motorActivated = true;
    reasons.push(`Confirmed across ${consecutiveAbnormalWindows} consecutive observation windows`);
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
  const activeStageIndex = level === 'RISK' ? 6 : level === 'UNCERTAIN' ? 5 : 3;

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
