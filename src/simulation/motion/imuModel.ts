import { ImuReading, ScenarioId } from '../../types/simulation';
import { WALKING_PROFILES } from '../../data/walkingProfiles';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Generates internally consistent 6-axis MPU6050 readings synchronized with the
 * primary monitored shoe's stride cycle and selected scenario.
 */
export function computeImuReading(
  cycleProgress: number,
  scenarioId: ScenarioId,
  simTimeSec: number,
  includeScenarioSlip = true
): ImuReading {
  const profile = WALKING_PROFILES[scenarioId];
  const p = ((cycleProgress % 1) + 1) % 1;
  const twoPiP = p * Math.PI * 2;

  // Foot pitch angle (deg): +heel up at strike, 0 flat at mid-stance, -toe push-off, swing arc
  let pitchDeg =
    22 * Math.exp(-Math.pow((p - 0.05) / 0.07, 2)) -
    26 * Math.exp(-Math.pow((p - 0.58) / 0.08, 2)) +
    8 * Math.sin(twoPiP - 0.6);

  if (profile.footDropFactor > 0.2) {
    pitchDeg *= 1 - 0.45 * profile.footDropFactor;
  }

  let rollDeg = 3.2 * Math.sin(twoPiP * 2);

  // Base gravity + gait kinematics (simulated m/s^2)
  const heelStrikeImpact = 3.8 * Math.exp(-Math.pow((p - 0.08) / 0.045, 2));
  const pushOffThrust = 2.6 * Math.exp(-Math.pow((p - 0.56) / 0.06, 2));

  let accelX = 1.9 * Math.sin(twoPiP) + pushOffThrust * 0.7;
  let accelY = 0.6 * Math.cos(twoPiP * 2);
  let accelZ = 9.81 + heelStrikeImpact + 1.1 * Math.sin(twoPiP - 0.4);

  // Angular velocity (deg/s)
  let gyroX = 95 * Math.cos(twoPiP) + (p > 0.64 ? 65 * Math.sin((p - 0.64) * 9) : 0);
  let gyroY = 24 * Math.sin(twoPiP * 2);
  let gyroZ = 18 * Math.cos(twoPiP);

  // Unstable walking introduces lateral roll wobble and irregular gyro jitter
  if (scenarioId === 'unstable') {
    const jitterA = Math.sin(simTimeSec * 9.5) * 3.4 + Math.cos(simTimeSec * 14.1) * 1.9;
    const jitterG = Math.sin(simTimeSec * 11.3) * 68 + Math.cos(simTimeSec * 6.7) * 42;
    rollDeg += Math.sin(simTimeSec * 6.2) * 14;
    accelY += jitterA;
    accelZ += Math.cos(simTimeSec * 8.4) * 2.4;
    gyroY += jitterG;
    gyroZ += Math.sin(simTimeSec * 10.2) * 48;
  }

  // Simulated slip event: sudden forward acceleration surge & sharp pitch angular spike
  if (includeScenarioSlip && scenarioId === 'slip' && profile.slipEventWindow) {
    const [wStart, wEnd] = profile.slipEventWindow;
    if (p >= wStart && p <= wEnd) {
      const slipEnv = Math.sin(((p - wStart) / (wEnd - wStart)) * Math.PI);
      accelX += 9.4 * slipEnv;
      accelY += 3.8 * slipEnv * Math.sin(simTimeSec * 18);
      accelZ -= 2.9 * slipEnv;
      gyroX -= 195 * slipEnv;
      gyroY += 110 * slipEnv;
      pitchDeg -= 24 * slipEnv;
      rollDeg += 16 * slipEnv;
    }
  }

  // Scale gently by cadence factor for slow elderly/stroke stride
  const cadenceScale = 0.72 + profile.cadenceHz * 0.4;
  if (scenarioId !== 'slip' && scenarioId !== 'unstable') {
    gyroX *= cadenceScale;
    gyroY *= cadenceScale;
    gyroZ *= cadenceScale;
  }

  const accelMag = Math.sqrt(accelX * accelX + accelY * accelY + accelZ * accelZ);
  const angularMag = Math.sqrt(gyroX * gyroX + gyroY * gyroY + gyroZ * gyroZ);

  return {
    accelX: round2(accelX),
    accelY: round2(accelY),
    accelZ: round2(accelZ),
    gyroX: round1(gyroX),
    gyroY: round1(gyroY),
    gyroZ: round1(gyroZ),
    accelMag: round2(accelMag),
    angularMag: round1(angularMag),
    pitchDeg: round1(pitchDeg),
    rollDeg: round1(rollDeg),
  };
}
