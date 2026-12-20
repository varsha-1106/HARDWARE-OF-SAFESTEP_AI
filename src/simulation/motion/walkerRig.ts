import * as T from 'three';
import type { LiveClockState } from '../engine/SimulationContext';
import { balancePose } from './balance';

const forward = new T.Vector3(0, 0, 1);
const lateral = new T.Vector3(1, 0, 0);
type Pose = ReturnType<typeof balancePose>;
type Foot = Pose['leftFoot'];

function rotateWorld(bone: T.Object3D, axis: T.Vector3, radians: number) {
  const localAxis = axis
    .clone()
    .applyQuaternion(bone.parent!.getWorldQuaternion(new T.Quaternion()).invert());
  bone.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(localAxis, radians));
}

function aim(bone: T.Object3D, child: T.Object3D, target: T.Vector3) {
  const local = bone.worldToLocal(target.clone()).normalize();
  const rotation = new T.Quaternion().setFromUnitVectors(child.position.clone().normalize(), local);
  bone.quaternion.multiply(rotation);
}

function leg(root: T.Object3D, side: 'Left' | 'Right') {
  const bone = (name: string) => root.getObjectByName('mixamorig' + side + name)!;
  const thigh = bone('UpLeg'),
    shin = bone('Leg'),
    ankle = bone('Foot'),
    toe = bone('ToeBase');
  const hip = new T.Vector3(),
    goal = new T.Vector3();
  const upper = shin.position.length() * thigh.getWorldScale(new T.Vector3()).y;
  const lower = ankle.position.length() * shin.getWorldScale(new T.Vector3()).y;
  const sign = side === 'Left' ? 1 : -1;
  function reach(target: Foot) {
    thigh.getWorldPosition(hip);
    goal.set(target.x, target.y, target.z);
    const planar = (goal.x - hip.x) ** 2 + (goal.z - hip.z) ** 2;
    return hip.y - goal.y - Math.sqrt(Math.max(0, (upper + lower - 0.002) ** 2 - planar));
  }
  function solve(target: Foot) {
    thigh.getWorldPosition(hip);
    const down = goal.clone().sub(hip);
    const length = down.length();
    down.normalize();
    const along = (upper * upper - lower * lower + length * length) / (2 * length);
    const bend = Math.sqrt(Math.max(0, upper * upper - along * along));
    const pole = new T.Vector3(0.09 * sign, 0, 1);
    pole.addScaledVector(down, -pole.dot(down)).normalize();
    const knee = hip.clone().addScaledVector(down, along).addScaledVector(pole, bend);
    aim(thigh, shin, knee);
    aim(shin, ankle, goal);
    const rotation = new T.Quaternion().setFromEuler(
      new T.Euler(target.pitch, 0.045 * sign, 0, 'YXZ')
    );
    ankle.quaternion.copy(shin.getWorldQuaternion(new T.Quaternion()).invert()).multiply(rotation);
    toe.quaternion.identity();
  }
  return { reach, solve, ankle };
}

// The mixer is sampled at explicit times instead of advancing on render frames.
// It supplies the captured shoulder, spine, hip, head and arm motion. Leg IK keeps
// the animated soles on the belt during stance, including the wider catch step.
export function createWalkerRig(root: T.Object3D, clips: T.AnimationClip[]) {
  const mixer = new T.AnimationMixer(root);
  const action = (name: string, additive = false) => {
    const original = clips.find((clip) => clip.name === name)!;
    const clip = additive ? T.AnimationUtils.makeClipAdditive(original.clone()) : original;
    const act = mixer.clipAction(clip).play();
    act.paused = true;
    return (phase: number, weight: number) => {
      act.time = phase * clip.duration;
      act.setEffectiveWeight(weight);
    };
  };
  const walk = action('walk'),
    careful = action('walk_cautious');
  const catchStep = action('stumble_catch'),
    alert = action('alerted', true);
  const bone = (name: string) => root.getObjectByName('mixamorig' + name)!;
  const hips = bone('Hips'),
    spine = bone('Spine'),
    neck = bone('Neck');
  const left = leg(root, 'Left'),
    right = leg(root, 'Right');
  const rest = new T.Vector3();
  // Three skips writes for unchanged tracks. Restore pre-IK rotations before each
  // sample so repeated frames (pause) cannot accumulate our corrective rotations.
  const rotations: { node: T.Object3D; base: T.Quaternion }[] = [];
  root.traverse((node) => {
    if (node instanceof T.Bone) rotations.push({ node, base: node.quaternion.clone() });
  });
  function update(live: LiveClockState) {
    const { age = -1, strength = 0, tilt = 0 } = live.motion ?? {};
    const pose = balancePose(live.scenarioId, live.cycleProgress, age, strength, tilt);
    const { slip, brace, caution, catchTime, alertTime, wobble } = pose;
    const phase = (live.cycleProgress + 0.25) % 1;
    const caught = Math.min(1, brace + 0.54 * slip);
    walk(phase, (1 - caught) * (1 - caution));
    careful(phase, (1 - caught) * caution);
    catchStep(catchTime, caught);
    alert(alertTime, slip);
    for (const { node, base } of rotations) node.quaternion.copy(base);
    mixer.update(0);
    for (const { node, base } of rotations) base.copy(node.quaternion);
    // Preserve the clip's vertical loading response, decouple its travel from the belt.
    root.position.set(0, 0, 0);
    hips.getWorldPosition(rest);
    root.position.set(
      pose.shiftX - rest.x,
      0.051 - 0.018 * brace - 0.016 * slip,
      pose.shiftZ - rest.z
    );
    rotateWorld(spine, lateral, -0.68 * slip + 0.075 * brace);
    rotateWorld(spine, forward, 1.35 * wobble + 0.12 * brace);
    rotateWorld(neck, lateral, 0.32 * slip - 0.07 * brace);
    rotateWorld(neck, forward, -0.9 * wobble);
    for (const side of ['Left', 'Right']) {
      const sign = side === 'Left' ? 1 : -1;
      const arm = bone(side + 'Arm');
      rotateWorld(arm, forward, sign * (0.32 * slip + 0.26 * brace + Math.abs(wobble)));
      rotateWorld(arm, lateral, -0.58 * slip - (sign > 0 ? 0.08 : 0.34) * brace);
      rotateWorld(bone(side + 'ForeArm'), lateral, -0.28 * slip - 0.21 * brace);
    }
    root.position.y -= Math.max(0, left.reach(pose.leftFoot), right.reach(pose.rightFoot));
    left.solve(pose.leftFoot);
    right.solve(pose.rightFoot);
    root.updateMatrixWorld(true);
    return pose;
  }
  return { update, left: left.ankle, right: right.ankle };
}
