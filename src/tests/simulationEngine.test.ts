import { describe, expect, it, beforeEach } from 'vitest';
import {
  computeFootPressure,
  getWalkingPhase,
} from '../simulation/pressure/pressureModel';
import { computeImuReading } from '../simulation/motion/imuModel';
import {
  DEFAULT_RISK_CONFIG,
  evaluateSimulatedRisk,
} from '../simulation/risk/riskEngine';
import { WALKING_PROFILES } from '../data/walkingProfiles';
import {
  createCalibratedBaseline,
  getBaselineForScenario,
  loadSavedBaselines,
  saveBaseline,
} from '../services/calibrationStorage';
import { validateEsp32Packet } from '../services/serialBridge';

describe('SafeStep AI Simulation Engine', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('cycles smoothly through all 4 walking phases and peaks heel before toe', () => {
    expect(getWalkingPhase(0.08)).toBe('HEEL_STRIKE');
    expect(getWalkingPhase(0.25)).toBe('FOOT_FLAT');
    expect(getWalkingPhase(0.45)).toBe('MID_STANCE');
    expect(getWalkingPhase(0.75)).toBe('TOE_OFF');

    const heelStrike = computeFootPressure(0.11, 'elderly', 'left', 1);
    const toeOff = computeFootPressure(0.55, 'elderly', 'left', 2);
    expect(heelStrike.heel).toBeGreaterThan(heelStrike.toe);
    expect(toeOff.toe).toBeGreaterThan(toeOff.heel);
  });

  it('does not classify personalized elderly, stroke, or gait-abnormality baselines as RISK', () => {
    for (const id of ['elderly', 'stroke', 'gait-abnormality'] as const) {
      const baseline = WALKING_PROFILES[id].defaultBaseline;
      const left = computeFootPressure(0.12, id, 'left', 1.2);
      const right = computeFootPressure(0.12, id, 'right', 1.2);
      const imu = computeImuReading(0.12, id, 1.2);
      const assessment = evaluateSimulatedRisk({
        scenarioId: id,
        leftPressure: left,
        rightPressure: right,
        imu,
        baseline,
        config: DEFAULT_RISK_CONFIG,
        previousConsecutiveWindows: 0,
        cycleProgress: 0.12,
      });

      expect(assessment.level).toBe('NORMAL');
      expect(assessment.motorActivated).toBe(false);
    }
  });

  it('requires consecutive abnormal windows before confirming RISK and activating visual motor', () => {
    const baseline = WALKING_PROFILES.elderly.defaultBaseline;
    // Slip event peak around cycleProgress = 0.38
    const p = 0.38;
    const left = computeFootPressure(p, 'slip', 'left', 3.5);
    const right = computeFootPressure(p, 'slip', 'right', 3.5);
    const imu = computeImuReading(p, 'slip', 3.5);

    // First window -> UNCERTAIN, motor OFF
    const first = evaluateSimulatedRisk({
      scenarioId: 'slip',
      leftPressure: left,
      rightPressure: right,
      imu,
      baseline,
      config: DEFAULT_RISK_CONFIG,
      previousConsecutiveWindows: 0,
      cycleProgress: p,
    });
    expect(first.level).toBe('UNCERTAIN');
    expect(first.motorActivated).toBe(false);

    // Third consecutive window -> RISK confirmed, visual motor ON
    const third = evaluateSimulatedRisk({
      scenarioId: 'slip',
      leftPressure: left,
      rightPressure: right,
      imu,
      baseline,
      config: DEFAULT_RISK_CONFIG,
      previousConsecutiveWindows: 2,
      cycleProgress: p,
    });
    expect(third.level).toBe('RISK');
    expect(third.confidencePassed).toBe(true);
    expect(third.motorActivated).toBe(true);
  });

  it('safely persists calibration baselines and handles corrupted localStorage', () => {
    window.localStorage.setItem('safestep_ai_personalized_baselines_v1', '{broken-json');
    expect(loadSavedBaselines()).toEqual({});

    const custom = createCalibratedBaseline('stroke', 'bilateral', [
      {
        heel: 65,
        midfoot: 52,
        toe: 49,
        accelMag: 10.5,
        angularMag: 78,
        asymmetry: 24,
      },
    ]);
    expect(saveBaseline(custom)).toBe(true);
    const loaded = getBaselineForScenario('stroke');
    expect(loaded.heelPeak).toBe(65);
    expect(loaded.isDefaultDemo).toBe(false);
  });

  it('validates ESP32 serial JSON packets strictly', () => {
    const valid = validateEsp32Packet(
      JSON.stringify({
        heel: 70,
        midfoot: 50,
        toe: 60,
        accelX: 1.2,
        accelY: 0.3,
        accelZ: 9.8,
        gyroX: 22,
        gyroY: -10,
        gyroZ: 4,
      })
    );
    expect(valid).not.toBeNull();
    expect(validateEsp32Packet('{"heel":"bad"}')).toBeNull();
  });
});
