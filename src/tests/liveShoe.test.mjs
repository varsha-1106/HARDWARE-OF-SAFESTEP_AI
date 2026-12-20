import { readFileSync } from 'node:fs';
import { beforeAll, describe, it, expect } from 'vitest';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { prepareShoe } from '../components/shoe/shoeSignals';
import { sampleWalk } from '../simulation/engine/walk';
import { intensityColor } from '../components/sensors/PlantarHeatmap';

describe('Live SafeStep footwear', () => {
  let source;
  beforeAll(async () => {
    const bytes = readFileSync('public/models/safestep_shoe.glb');
    source = (await new GLTFLoader().parseAsync(new Uint8Array(bytes).buffer, '')).scene;
  });
  it('keeps the fitted shells opaque while the close-up shows internal hardware', () => {
    const fitted = prepareShoe(source);
    const reveal = prepareShoe(source, true);
    const getFoam = (shoe) => shoe.model.getObjectByName('Layered_foam_midsole_1').material;
    expect(getFoam(fitted).opacity).toBe(1);
    expect(getFoam(reveal).opacity).toBeLessThan(0.25);
    expect(reveal.pads.every((p) => p.material.opacity === 1)).toBe(true);
    reveal.dispose();
    fitted.dispose();
  });
  it('isolates all six pads and both IMUs without modifying cached materials', () => {
    const left = prepareShoe(source),
      right = prepareShoe(source);
    expect(
      new Set([...left.pads, ...right.pads, left.imu, right.imu].map((p) => p.material)).size
    ).toBe(8);
    const original = source.getObjectByName('pad_heel').material;
    expect(left.pads[0].material).not.toBe(original);
    const { leftPressure, rightPressure } = sampleWalk('elderly', 0.11 / 0.62);
    left.update(leftPressure, true);
    right.update(rightPressure, false);
    expect(left.pads[0].material.emissiveIntensity).toBeGreaterThan(
      right.pads[0].material.emissiveIntensity
    );
    expect(left.imu.material.emissiveIntensity).toBeGreaterThan(
      right.imu.material.emissiveIntensity
    );
    left.update(leftPressure, false);
    expect(left.imu.material.emissiveIntensity).toBe(right.imu.material.emissiveIntensity);
    expect(original.emissive.getHex()).toBe(0);
    left.dispose();
    right.dispose();
  });
  it('tracks each FSR through loading, toe-off, a slip and backward replay', () => {
    const shoe = prepareShoe(source);
    for (const p of [0.11, 0.34, 0.55, 1.19, 1.75, 0.11]) {
      const sample = sampleWalk('elderly', p / 0.62, { kind: 'slip', strength: 0.95, start: 1 });
      shoe.update(sample.leftPressure, false);
      for (const pad of shoe.pads) {
        const v = sample.leftPressure[pad.zone];
        expect('#' + pad.material.color.getHexString()).toBe(intensityColor(v));
        expect(pad.material.emissiveIntensity).toBeCloseTo(0.08 + v / 65);
      }
    }
    shoe.dispose();
  });
});
