import { readFileSync } from 'node:fs';
import { beforeAll, describe, it, expect } from 'vitest';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Vector3 } from 'three';
import { sampleWalk } from '../simulation/engine/walk';
import { createWalkerRig } from '../simulation/motion/walkerRig';
import { WALKING_PROFILES } from '../data/walkingProfiles';

describe('SafeStep walker', () => {
  let rig, body;
  beforeAll(async () => {
    const bytes = readFileSync('public/models/safestep_walker.glb');
    const { scene, animations } = await new GLTFLoader().parseAsync(
      new Uint8Array(bytes).buffer,
      ''
    );
    body = scene;
    rig = createWalkerRig(scene, animations);
  });
  const pos = (name) => body.getObjectByName('mixamorig' + name).getWorldPosition(new Vector3());
  function at(age, id = 'elderly') {
    const simTimeSec = (age + 2) / WALKING_PROFILES[id].cadenceHz;
    const sample = sampleWalk(id, simTimeSec, { kind: 'slip', start: 2, strength: 0.95 });
    return rig.update({
      ...sample,
      simTimeSec,
      scenarioId: id,
      isPlaying: true,
      speed: 1,
      motorVisualActive: false,
    });
  }
  it('extends the sliding foot, lowers into a wide catch, transfers weight and stands up', () => {
    at(0);
    const start = pos('LeftFoot'),
      height = pos('Hips').y;
    at(0.15);
    expect(pos('LeftFoot').z - start.z).toBeGreaterThan(0.12);
    expect(pos('Head').z).toBeLessThan(pos('Hips').z);
    at(0.51);
    expect(pos('RightFoot').x).toBeLessThan(-0.17);
    expect(height - pos('Hips').y).toBeGreaterThan(0.09);
    at(0.65);
    expect(pos('Hips').x).toBeLessThan(-0.1);
    at(1.55);
    expect(pos('Hips').y).toBeGreaterThan(height - 0.05);
  });
  it('reconstructs poses on pause and backward replay without drift', () => {
    function frame(age) {
      at(age);
      return ['Hips', 'LeftFoot', 'RightFoot', 'Head', 'LeftHand', 'RightHand'].map(pos);
    }
    const first = frame(0.24);
    for (const time of [0.24, 0.62, 1.35, 0.24]) {
      const current = frame(time);
      if (time === 0.24)
        current.forEach((v, i) => expect(v.distanceTo(first[i])).toBeLessThan(0.0001));
    }
  });
  for (const id of ['elderly', 'stroke', 'gait-abnormality', 'slip', 'unstable']) {
    it(id + ' keeps both ankles on their targets throughout each stride', () => {
      for (let i = -15; i <= 90; i++) {
        const pose = at(i / 60, id);
        for (const [name, foot] of [
          ['LeftFoot', pose.leftFoot],
          ['RightFoot', pose.rightFoot],
        ]) {
          expect(pos(name).distanceTo(new Vector3(foot.x, foot.y, foot.z))).toBeLessThan(0.001);
        }
      }
    });
  }
});
