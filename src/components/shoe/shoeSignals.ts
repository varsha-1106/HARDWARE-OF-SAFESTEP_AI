import * as T from 'three';
import type { FootPressure } from '../../types/simulation';
import { intensityColor } from '../sensors/PlantarHeatmap';

export const zones = ['heel', 'midfoot', 'toe'] as const;
const meshNames = { heel: 'pad_heel', midfoot: 'pad_mid', toe: 'pad_toe' };

// The Blender export uses one shared material for all four devices. Keep cached
// geometry immutable and isolate materials per device and per foot.
export function prepareShoe(source: T.Object3D, xray = false) {
  const model = source.clone(true);
  model.updateMatrixWorld(true);
  const owned: T.Material[] = [];
  function independent(name: string) {
    const mesh = model.getObjectByName(name);
    if (!(mesh instanceof T.Mesh) || !(mesh.material instanceof T.MeshStandardMaterial))
      throw new Error('Missing shoe sensor: ' + name);
    const material: T.MeshStandardMaterial = mesh.material.clone();
    mesh.material = material;
    owned.push(material);
    return { material, center: new T.Box3().setFromObject(mesh).getCenter(new T.Vector3()) };
  }
  const pads = zones.map((zone) => ({
    ...independent(meshNames[zone]),
    zone,
    light: new T.Color(0),
  }));
  const imu = independent('imu');
  // Show the underside signals through the foam sidewall as soft bands. Map
  // each vertex to shoe space once so mirroring and ankle rotation work too.
  const geometries: T.BufferGeometry[] = [];
  model.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh)) return;
    mesh.castShadow = true;
    if (xray && !mesh.name.startsWith('pad_') && mesh.name !== 'imu') {
      mesh.material = mesh.material.clone();
      owned.push(mesh.material);
      mesh.material.transparent = true;
      mesh.material.depthWrite = false;
      mesh.material.opacity = mesh.name.startsWith('Layered_foam') ? 0.17 : 0.12;
      mesh.material.color.set('#6aa5c9');
      return;
    }
    if (!mesh.name.startsWith('Layered_foam_midsole')) return;
    const { material } = independent(mesh.name);
    const geometry = mesh.geometry.clone();
    mesh.geometry = geometry;
    geometries.push(geometry);
    const vertices = geometry.getAttribute('position');
    const longitudinal = new Float32Array(vertices.count);
    const p = new T.Vector3();
    for (let i = 0; i < vertices.count; i++) {
      longitudinal[i] = p.fromBufferAttribute(vertices, i).applyMatrix4(mesh.matrixWorld).z;
    }
    geometry.setAttribute('shoeZ', new T.BufferAttribute(longitudinal, 1));
    material.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'attribute float shoeZ; varying float alongSole;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nalongSole=shoeZ;'
        );
      shader.uniforms.zoneLight = { value: pads.map((pad) => pad.light) };
      shader.uniforms.zoneZ = { value: pads.map((pad) => pad.center.z) };
      shader.fragmentShader =
        'varying float alongSole; uniform vec3 zoneLight[3]; uniform float zoneZ[3];\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
      for (int i=0; i<3; ++i) {
        float falloff = 1.0 - smoothstep(0.015,0.16,abs(alongSole-zoneZ[i]));
        totalEmissiveRadiance += zoneLight[i] * falloff;
        diffuseColor.rgb *= 1.0 - min(0.82,length(zoneLight[i])) * falloff;
      }`
        );
    };
  });
  function update(pressure: FootPressure, motor: boolean) {
    for (const { material, zone, light } of pads) {
      const value = pressure[zone];
      material.color.set(intensityColor(value));
      material.emissive.copy(material.color);
      material.emissiveIntensity = 0.08 + value / 65;
      light.copy(material.color).multiplyScalar(value / 55);
    }
    imu.material.emissive.set(motor ? '#ff3418' : '#05d5ed');
    imu.material.emissiveIntensity = motor ? 2 : 0.45;
  }
  return {
    model,
    pads,
    imu,
    update,
    dispose() {
      owned.forEach((m) => m.dispose());
      geometries.forEach((g) => g.dispose());
    },
  };
}
