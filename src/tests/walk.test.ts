import { describe, expect, it } from 'vitest';
import { WALKING_PROFILES } from '../data/walkingProfiles';
import { sampleWalk, schedule } from '../simulation/engine/walk';
import { legPose } from '../simulation/motion/legPose';
import { DEFAULT_RISK_CONFIG, evaluateSimulatedRisk } from '../simulation/risk/riskEngine';

describe('continuous gait', () => {
  for (const id of ['elderly', 'stroke', 'gait-abnormality'] as const) {
    it(id + ' keeps its baseline through a guided incident', () => {
      const profile = WALKING_PROFILES[id];
      const event = schedule('demo', 0.45, 0.9);
      let windows = 0;
      const stages = new Set<string>();
      const alerts = new Set<string>();
      for (let i = 0; i < 220; i++) {
        const sample = sampleWalk(id, i * 0.06, event);
        const { stage } = sample.motion;
        stages.add(stage);
        const input = {
          ...sample,
          scenarioId: id,
          baseline: profile.defaultBaseline,
          config: DEFAULT_RISK_CONFIG,
          previousConsecutiveWindows: windows,
        };
        const risk = evaluateSimulatedRisk(input);
        expect(evaluateSimulatedRisk({ ...input, scenarioId: 'slip' })).toEqual(risk);
        if (stage === 'Walking') expect(risk.level).toBe('NORMAL');
        if (risk.motorActivated) alerts.add(stage);
        windows = risk.consecutiveAbnormalWindows;
      }
      expect([...stages]).toEqual([
        'Approach',
        'Imbalance',
        'Slipping',
        'Corrective step',
        'Recovery',
        'Walking',
      ]);
      expect(alerts.has('Slipping')).toBe(true);
      expect(windows).toBe(0);
    });
  }

  it('has a continuous heel strike and flexes the knee during swing', () => {
    const pose = (phase: number) => legPose(phase, 1.08, 0.2, 0, 0, 0);
    expect(pose(1).hip).toBeCloseTo(pose(0).hip);
    expect(pose(0.82).knee).toBeGreaterThan(pose(0.32).knee);
    expect(pose(0.25).hip + pose(0.25).knee + pose(0.25).ankle).toBeCloseTo(0);
  });
});
