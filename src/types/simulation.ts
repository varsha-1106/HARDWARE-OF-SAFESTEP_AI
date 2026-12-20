export type ComponentId =
  | 'heel-fsr'
  | 'midfoot-fsr'
  | 'toe-fsr'
  | 'mpu6050'
  | 'esp32'
  | 'vibration-motor'
  | 'motor-driver'
  | 'battery-bms'
  | 'wiring-harness'
  | 'flexible-insole';

export type WalkingPhase =
  | 'HEEL_STRIKE'
  | 'FOOT_FLAT'
  | 'MID_STANCE'
  | 'TOE_OFF';

export type ScenarioId =
  | 'elderly'
  | 'stroke'
  | 'gait-abnormality'
  | 'unstable'
  | 'slip';

export type MonitoringMode = 'left' | 'right' | 'bilateral';

export type SimulationSpeed = 0.5 | 1 | 2;

export type RiskLevel = 'NORMAL' | 'UNCERTAIN' | 'RISK';

export interface FootPressure {
  heel: number; // 0-100 simulated normalized pressure index
  midfoot: number;
  toe: number;
  total: number;
}

export interface ImuReading {
  accelX: number; // m/s^2 (simulated)
  accelY: number;
  accelZ: number;
  gyroX: number; // deg/s (simulated)
  gyroY: number;
  gyroZ: number;
  accelMag: number;
  angularMag: number;
  pitchDeg: number;
  rollDeg: number;
}

export interface GaitBaseline {
  profileId: ScenarioId;
  profileName: string;
  monitoringMode: MonitoringMode;
  heelPeak: number;
  midfootPeak: number;
  toePeak: number;
  cadenceSpm: number;
  stanceRatio: number;
  accelMagMean: number;
  angularMagMean: number;
  asymmetryIndex: number;
  calibratedAt: string;
  sampleCount: number;
  isDefaultDemo: boolean;
}

export interface RiskConfig {
  deviationThreshold: number; // default 28
  uncertainThreshold: number; // default 16
  requiredConsecutiveWindows: number; // default 3
}

export interface RiskAssessment {
  level: RiskLevel;
  deviationScore: number;
  consecutiveAbnormalWindows: number;
  requiredWindows: number;
  confidencePassed: boolean;
  motorActivated: boolean;
  reasons: string[];
  activeStageIndex: number;
}

export interface AlertEvent {
  id: string;
  timestamp: string;
  simTimeSec: number;
  scenarioId: ScenarioId;
  scenarioLabel: string;
  level: RiskLevel;
  reasons: string[];
  motorActivated: boolean;
}

export interface TelemetryPoint {
  time: number;
  label: string;
  heelL: number;
  midfootL: number;
  toeL: number;
  heelR: number;
  midfootR: number;
  toeR: number;
  accelMag: number;
  angularMag: number;
  phase: WalkingPhase;
  riskLevel: RiskLevel;
}

export interface HardwareConnectionStatus {
  mode: 'SIMULATION' | 'SERIAL_CONNECTED' | 'SERIAL_ERROR';
  portLabel: string;
  lastMessageAt: string | null;
  errorMessage: string | null;
  isWebSerialSupported: boolean;
}

export interface SimulationSnapshot {
  isPlaying: boolean;
  speed: SimulationSpeed;
  simTimeSec: number;
  cycleProgress: number; // 0..1 within stride cycle
  scenarioId: ScenarioId;
  monitoringMode: MonitoringMode;
  phase: WalkingPhase;
  leftPressure: FootPressure;
  rightPressure: FootPressure;
  imu: ImuReading;
  baseline: GaitBaseline;
  risk: RiskAssessment;
  riskConfig: RiskConfig;
  manualMotorTestActive: boolean;
  alertHistory: AlertEvent[];
  telemetryHistory: TelemetryPoint[];
  hardwareStatus: HardwareConnectionStatus;
}
