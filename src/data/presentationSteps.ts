import { ComponentId, ScenarioId } from '../types/simulation';

export interface PresentationStep {
  id: number;
  title: string;
  subtitle: string;
  caption: string;
  visualFocus:
    | 'intro'
    | 'users'
    | 'shoe-normal'
    | 'shoe-exploded'
    | 'calibration'
    | 'walk'
    | 'pressure'
    | 'imu'
    | 'risk'
    | 'motor-driver'
    | 'vibration'
    | 'alerts'
    | 'workflow';
  scenarioId?: ScenarioId;
  highlightComponent?: ComponentId;
  explodedShoe?: boolean;
  triggerMotorTest?: boolean;
  durationMs: number;
}

export const PRESENTATION_STEPS: PresentationStep[] = [
  {
    id: 1,
    title: 'Project Introduction',
    subtitle: 'SafeStep AI Smart Footwear Concept',
    caption:
      'SafeStep AI is an adaptive smart footwear hardware concept that learns each wearer’s personalized walking baseline using plantar pressure and motion sensors.',
    visualFocus: 'intro',
    scenarioId: 'elderly',
    durationMs: 4500,
  },
  {
    id: 2,
    title: 'Target User Groups',
    subtitle: 'Designed for Diverse Mobility Needs',
    caption:
      'Built for elderly adults, stroke survivors, and individuals with gait variations—without falsely flagging pre-existing slow or asymmetric walking.',
    visualFocus: 'users',
    scenarioId: 'elderly',
    durationMs: 4500,
  },
  {
    id: 3,
    title: '3D Smart Shoe Architecture',
    subtitle: 'Ergonomic Wearable Form Factor',
    caption:
      'The upper, flexible insole, lateral electronics collar housing, and durable sole protect all sensing and haptic hardware inside a familiar shoe.',
    visualFocus: 'shoe-normal',
    explodedShoe: false,
    durationMs: 4500,
  },
  {
    id: 4,
    title: 'Component Exploration (Exploded View)',
    subtitle: 'Internal Sensors, Compute, Driver & Power',
    caption:
      'Exploded hardware view reveals 3 FSR pads in the insole, the MPU6050 IMU, ESP32 MCU, MOSFET driver, battery/BMS, and collar-mounted vibration motor.',
    visualFocus: 'shoe-exploded',
    explodedShoe: true,
    highlightComponent: 'esp32',
    durationMs: 5500,
  },
  {
    id: 5,
    title: 'Personalized Gait Calibration',
    subtitle: 'Learning Individual Baseline Features',
    caption:
      'Instead of comparing everyone to one universal gait template, SafeStep AI records the user’s own heel, midfoot, toe, and IMU norms locally.',
    visualFocus: 'calibration',
    scenarioId: 'elderly',
    durationMs: 4500,
  },
  {
    id: 6,
    title: 'Normal Walking Animation',
    subtitle: 'Synchronized 4-Phase Gait Cycle',
    caption:
      'Profile A demonstrates steady slow walking through Heel Strike, Foot Flat, Mid-Stance, and Toe-Off while keeping risk status GREEN (Normal).',
    visualFocus: 'walk',
    scenarioId: 'elderly',
    durationMs: 5000,
  },
  {
    id: 7,
    title: 'Pressure Sensor Response',
    subtitle: 'Heel, Mid-Foot & Toe FSR Loading',
    caption:
      'As body weight rolls forward during each step, simulated FSR readings shift smoothly from Heel FSR → Mid-Foot FSR → Toe FSR.',
    visualFocus: 'pressure',
    scenarioId: 'elderly',
    highlightComponent: 'heel-fsr',
    durationMs: 5000,
  },
  {
    id: 8,
    title: 'MPU6050 Motion Readings',
    subtitle: 'Linear Acceleration vs. Angular Velocity',
    caption:
      'The 6-axis MPU6050 captures linear acceleration (m/s²) during foot impact and angular velocity (°/s) during swing rotation.',
    visualFocus: 'imu',
    scenarioId: 'elderly',
    highlightComponent: 'mpu6050',
    durationMs: 5000,
  },
  {
    id: 9,
    title: 'Personalized Gait Example (Asymmetric)',
    subtitle: 'Stroke Survivor & Gait Variation Respect',
    caption:
      'Profile B shows asymmetric left/right loading. Because it matches the wearer’s calibrated personal baseline, the system stays GREEN and does not false-alarm.',
    visualFocus: 'walk',
    scenarioId: 'stroke',
    durationMs: 5500,
  },
  {
    id: 10,
    title: 'Unstable Walking Example',
    subtitle: 'Early Deviation & Uncertainty Monitoring',
    caption:
      'Profile D introduces irregular weight shifts and lateral wobble. The simulated engine enters AMBER (Uncertain / Monitor) while checking consecutive windows.',
    visualFocus: 'walk',
    scenarioId: 'unstable',
    durationMs: 5500,
  },
  {
    id: 11,
    title: 'Potential Slip-Risk Scenario',
    subtitle: 'Sudden Heel Drop & Acceleration Spike',
    caption:
      'Profile E simulates a sudden slip event: rapid heel unloading, forward acceleration burst, and abrupt foot pitch change.',
    visualFocus: 'walk',
    scenarioId: 'slip',
    durationMs: 5500,
  },
  {
    id: 12,
    title: 'Simulated AI Risk Assessment',
    subtitle: 'Multi-Stage Confirmation Pipeline',
    caption:
      'Sensor preprocessing, feature extraction, baseline comparison, and consecutive-window confirmation verify the anomaly before triggering RED alert.',
    visualFocus: 'risk',
    scenarioId: 'slip',
    durationMs: 5000,
  },
  {
    id: 13,
    title: 'Motor Driver Signal Isolation',
    subtitle: 'ESP32 GPIO → MOSFET Gate Switching',
    caption:
      'The ESP32 outputs a low-current 3.3 V GPIO control signal to the MOSFET driver stage, protecting microcontroller pins from inductive motor current.',
    visualFocus: 'motor-driver',
    scenarioId: 'slip',
    highlightComponent: 'motor-driver',
    triggerMotorTest: true,
    durationMs: 5000,
  },
  {
    id: 14,
    title: 'Visual Vibration Motor Animation',
    subtitle: 'Collar-Mounted Tactile Alert Cue',
    caption:
      'With risk confirmed, the collar-mounted vibration motor visually activates away from FSR pads. Browser mode displays a visual motor simulation only.',
    visualFocus: 'vibration',
    scenarioId: 'slip',
    highlightComponent: 'vibration-motor',
    triggerMotorTest: true,
    durationMs: 5000,
  },
  {
    id: 15,
    title: 'Alert Event History',
    subtitle: 'Traceable Risk Reasoning Log',
    caption:
      'Every confirmed event logs timestamp, scenario, detected anomalies (e.g., sudden acceleration + pressure shift), and simulated motor response.',
    visualFocus: 'alerts',
    scenarioId: 'slip',
    durationMs: 4500,
  },
  {
    id: 16,
    title: 'Complete End-to-End Hardware Workflow',
    subtitle: 'From Plantar Contact to Haptic Alert',
    caption:
      'FSR + MPU6050 → ESP32 → Processing → Personalized Comparison → Confirmation Logic → MOSFET Driver → Vibration Motor completes the SafeStep AI loop.',
    visualFocus: 'workflow',
    scenarioId: 'slip',
    durationMs: 5500,
  },
];
