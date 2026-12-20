import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertEvent,
  FootPressure,
  GaitBaseline,
  HardwareConnectionStatus,
  ImuReading,
  MonitoringMode,
  RiskAssessment,
  RiskConfig,
  ScenarioId,
  SimulationSnapshot,
  SimulationSpeed,
  TelemetryPoint,
  WalkingPhase,
} from '../../types/simulation';
import { WALKING_PROFILES } from '../../data/walkingProfiles';
import {
  computeFootPressure,
  getWalkingPhase,
} from '../pressure/pressureModel';
import { computeImuReading } from '../motion/imuModel';
import {
  DEFAULT_RISK_CONFIG,
  evaluateSimulatedRisk,
} from '../risk/riskEngine';
import {
  clearBaseline,
  getBaselineForScenario,
  saveBaseline,
} from '../../services/calibrationStorage';
import {
  getInitialHardwareStatus,
  requestEsp32SerialPort,
} from '../../services/serialBridge';

export interface LiveClockState {
  simTimeSec: number;
  cycleProgress: number;
  scenarioId: ScenarioId;
  isPlaying: boolean;
  speed: SimulationSpeed;
  phase: WalkingPhase;
  leftPressure: FootPressure;
  rightPressure: FootPressure;
  imu: ImuReading;
  motorVisualActive: boolean;
}

interface SimulationContextValue {
  snapshot: SimulationSnapshot;
  liveClockRef: React.MutableRefObject<LiveClockState>;
  play: () => void;
  pause: () => void;
  stop: () => void;
  reset: () => void;
  setSpeed: (speed: SimulationSpeed) => void;
  setScenario: (scenarioId: ScenarioId) => void;
  setMonitoringMode: (mode: MonitoringMode) => void;
  updateRiskConfig: (patch: Partial<RiskConfig>) => void;
  applySavedBaseline: (baseline: GaitBaseline) => void;
  recalibrateToDefault: (scenarioId: ScenarioId) => void;
  triggerManualMotorTest: (durationMs?: number) => void;
  clearAlertHistory: () => void;
  connectSerialHardware: () => Promise<void>;
  disconnectSerialHardware: () => void;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

const MAX_TELEMETRY_POINTS = 48;
const MAX_ALERT_EVENTS = 30;

function buildInitialSnapshot(scenarioId: ScenarioId): SimulationSnapshot {
  const baseline = getBaselineForScenario(scenarioId);
  const leftPressure = computeFootPressure(0, scenarioId, 'left', 0);
  const rightPressure = computeFootPressure(0, scenarioId, 'right', 0);
  const imu = computeImuReading(0, scenarioId, 0);
  const phase = getWalkingPhase(0);
  const risk = evaluateSimulatedRisk({
    scenarioId,
    leftPressure,
    rightPressure,
    imu,
    baseline,
    config: DEFAULT_RISK_CONFIG,
    previousConsecutiveWindows: 0,
    cycleProgress: 0,
  });

  return {
    isPlaying: true,
    speed: 1,
    simTimeSec: 0,
    cycleProgress: 0,
    scenarioId,
    monitoringMode: 'bilateral',
    phase,
    leftPressure,
    rightPressure,
    imu,
    baseline,
    risk,
    riskConfig: DEFAULT_RISK_CONFIG,
    manualMotorTestActive: false,
    alertHistory: [],
    telemetryHistory: [
      {
        time: 0,
        label: '0.0s',
        heelL: leftPressure.heel,
        midfootL: leftPressure.midfoot,
        toeL: leftPressure.toe,
        heelR: rightPressure.heel,
        midfootR: rightPressure.midfoot,
        toeR: rightPressure.toe,
        accelMag: imu.accelMag,
        angularMag: imu.angularMag,
        phase,
        riskLevel: risk.level,
      },
    ],
    hardwareStatus: getInitialHardwareStatus(),
  };
}

export const SimulationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() =>
    buildInitialSnapshot('elderly')
  );

  const snapshotRef = useRef<SimulationSnapshot>(snapshot);
  snapshotRef.current = snapshot;

  const liveClockRef = useRef<LiveClockState>({
    simTimeSec: 0,
    cycleProgress: 0,
    scenarioId: 'elderly',
    isPlaying: true,
    speed: 1,
    phase: 'HEEL_STRIKE',
    leftPressure: snapshot.leftPressure,
    rightPressure: snapshot.rightPressure,
    imu: snapshot.imu,
    motorVisualActive: false,
  });

  const motorTestTimerRef = useRef<number | null>(null);
  const lastAlertLoggedTimeRef = useRef<number>(-10);

  const stepSimulationFrame = useCallback((dtSec: number) => {
    const cur = snapshotRef.current;
    const profile = WALKING_PROFILES[cur.scenarioId];

    const nextSimTime = cur.simTimeSec + dtSec * cur.speed;
    const nextCycle = (cur.cycleProgress + dtSec * cur.speed * profile.cadenceHz) % 1;
    const phase = getWalkingPhase(nextCycle);
    const leftPressure = computeFootPressure(
      nextCycle,
      cur.scenarioId,
      'left',
      nextSimTime
    );
    const rightPressure = computeFootPressure(
      nextCycle,
      cur.scenarioId,
      'right',
      nextSimTime
    );
    const imu = computeImuReading(nextCycle, cur.scenarioId, nextSimTime);

    const risk: RiskAssessment = evaluateSimulatedRisk({
      scenarioId: cur.scenarioId,
      leftPressure,
      rightPressure,
      imu,
      baseline: cur.baseline,
      config: cur.riskConfig,
      previousConsecutiveWindows: cur.risk.consecutiveAbnormalWindows,
      cycleProgress: nextCycle,
    });

    const motorVisualActive = risk.motorActivated || cur.manualMotorTestActive;

    liveClockRef.current = {
      simTimeSec: nextSimTime,
      cycleProgress: nextCycle,
      scenarioId: cur.scenarioId,
      isPlaying: cur.isPlaying,
      speed: cur.speed,
      phase,
      leftPressure,
      rightPressure,
      imu,
      motorVisualActive,
    };

    return {
      nextSimTime,
      nextCycle,
      phase,
      leftPressure,
      rightPressure,
      imu,
      risk,
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastFrameMs = performance.now();
    let lastUiCommitMs = lastFrameMs;

    const tick = (nowMs: number) => {
      const dtSec = Math.min(0.1, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
      lastFrameMs = nowMs;

      const cur = snapshotRef.current;
      if (cur.isPlaying) {
        const profile = WALKING_PROFILES[cur.scenarioId];
        const nextSimTime = liveClockRef.current.simTimeSec + dtSec * cur.speed;
        const nextCycle =
          (liveClockRef.current.cycleProgress +
            dtSec * cur.speed * profile.cadenceHz) %
          1;
        const phase = getWalkingPhase(nextCycle);
        const leftPressure = computeFootPressure(
          nextCycle,
          cur.scenarioId,
          'left',
          nextSimTime
        );
        const rightPressure = computeFootPressure(
          nextCycle,
          cur.scenarioId,
          'right',
          nextSimTime
        );
        const imu = computeImuReading(nextCycle, cur.scenarioId, nextSimTime);

        liveClockRef.current = {
          simTimeSec: nextSimTime,
          cycleProgress: nextCycle,
          scenarioId: cur.scenarioId,
          isPlaying: cur.isPlaying,
          speed: cur.speed,
          phase,
          leftPressure,
          rightPressure,
          imu,
          motorVisualActive:
            cur.risk.motorActivated || cur.manualMotorTestActive,
        };

        // Commit React UI state at ~12 Hz (every 80ms) for smooth charts without overloading DOM
        if (nowMs - lastUiCommitMs >= 80) {
          lastUiCommitMs = nowMs;
          setSnapshot((prev) => {
            const risk = evaluateSimulatedRisk({
              scenarioId: prev.scenarioId,
              leftPressure,
              rightPressure,
              imu,
              baseline: prev.baseline,
              config: prev.riskConfig,
              previousConsecutiveWindows: prev.risk.consecutiveAbnormalWindows,
              cycleProgress: nextCycle,
            });

            liveClockRef.current.motorVisualActive =
              risk.motorActivated || prev.manualMotorTestActive;

            const point: TelemetryPoint = {
              time: Math.round(nextSimTime * 10) / 10,
              label: `${nextSimTime.toFixed(1)}s`,
              heelL: leftPressure.heel,
              midfootL: leftPressure.midfoot,
              toeL: leftPressure.toe,
              heelR: rightPressure.heel,
              midfootR: rightPressure.midfoot,
              toeR: rightPressure.toe,
              accelMag: imu.accelMag,
              angularMag: imu.angularMag,
              phase,
              riskLevel: risk.level,
            };

            const nextTelemetry = [...prev.telemetryHistory, point].slice(
              -MAX_TELEMETRY_POINTS
            );

            let nextAlerts = prev.alertHistory;
            if (
              risk.level === 'RISK' &&
              nextSimTime - lastAlertLoggedTimeRef.current >= 2.2
            ) {
              lastAlertLoggedTimeRef.current = nextSimTime;
              const event: AlertEvent = {
                id: `evt-${Date.now()}-${Math.round(nextSimTime * 10)}`,
                timestamp: new Date().toLocaleTimeString(),
                simTimeSec: Math.round(nextSimTime * 10) / 10,
                scenarioId: prev.scenarioId,
                scenarioLabel: WALKING_PROFILES[prev.scenarioId].shortName,
                level: risk.level,
                reasons: [...risk.reasons],
                motorActivated: risk.motorActivated,
              };
              nextAlerts = [event, ...prev.alertHistory].slice(
                0,
                MAX_ALERT_EVENTS
              );
            }

            return {
              ...prev,
              simTimeSec: nextSimTime,
              cycleProgress: nextCycle,
              phase,
              leftPressure,
              rightPressure,
              imu,
              risk,
              telemetryHistory: nextTelemetry,
              alertHistory: nextAlerts,
            };
          });
        }
      } else {
        liveClockRef.current.isPlaying = false;
        liveClockRef.current.motorVisualActive =
          cur.risk.motorActivated || cur.manualMotorTestActive;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [stepSimulationFrame]);

  useEffect(() => {
    return () => {
      if (motorTestTimerRef.current !== null) {
        window.clearTimeout(motorTestTimerRef.current);
      }
    };
  }, []);

  const play = useCallback(() => {
    setSnapshot((prev) => ({ ...prev, isPlaying: true }));
    liveClockRef.current.isPlaying = true;
  }, []);

  const pause = useCallback(() => {
    setSnapshot((prev) => ({ ...prev, isPlaying: false }));
    liveClockRef.current.isPlaying = false;
  }, []);

  const stop = useCallback(() => {
    lastAlertLoggedTimeRef.current = -10;
    setSnapshot((prev) => {
      const baseline = prev.baseline;
      const leftPressure = computeFootPressure(0, prev.scenarioId, 'left', 0);
      const rightPressure = computeFootPressure(0, prev.scenarioId, 'right', 0);
      const imu = computeImuReading(0, prev.scenarioId, 0);
      const phase = getWalkingPhase(0);
      const risk = evaluateSimulatedRisk({
        scenarioId: prev.scenarioId,
        leftPressure,
        rightPressure,
        imu,
        baseline,
        config: prev.riskConfig,
        previousConsecutiveWindows: 0,
        cycleProgress: 0,
      });
      liveClockRef.current = {
        ...liveClockRef.current,
        simTimeSec: 0,
        cycleProgress: 0,
        isPlaying: false,
        phase,
        leftPressure,
        rightPressure,
        imu,
        motorVisualActive: prev.manualMotorTestActive,
      };
      return {
        ...prev,
        isPlaying: false,
        simTimeSec: 0,
        cycleProgress: 0,
        phase,
        leftPressure,
        rightPressure,
        imu,
        risk,
      };
    });
  }, []);

  const reset = useCallback(() => {
    lastAlertLoggedTimeRef.current = -10;
    setSnapshot((prev) => {
      const fresh = buildInitialSnapshot(prev.scenarioId);
      liveClockRef.current = {
        ...liveClockRef.current,
        simTimeSec: 0,
        cycleProgress: 0,
        scenarioId: prev.scenarioId,
        isPlaying: true,
        speed: prev.speed,
        phase: fresh.phase,
        leftPressure: fresh.leftPressure,
        rightPressure: fresh.rightPressure,
        imu: fresh.imu,
        motorVisualActive: false,
      };
      return {
        ...fresh,
        speed: prev.speed,
        monitoringMode: prev.monitoringMode,
        riskConfig: prev.riskConfig,
        hardwareStatus: prev.hardwareStatus,
      };
    });
  }, []);

  const setSpeed = useCallback((speed: SimulationSpeed) => {
    setSnapshot((prev) => ({ ...prev, speed }));
    liveClockRef.current.speed = speed;
  }, []);

  const setScenario = useCallback((scenarioId: ScenarioId) => {
    lastAlertLoggedTimeRef.current = -10;
    const baseline = getBaselineForScenario(scenarioId);
    setSnapshot((prev) => {
      const leftPressure = computeFootPressure(0, scenarioId, 'left', 0);
      const rightPressure = computeFootPressure(0, scenarioId, 'right', 0);
      const imu = computeImuReading(0, scenarioId, 0);
      const phase = getWalkingPhase(0);
      const risk = evaluateSimulatedRisk({
        scenarioId,
        leftPressure,
        rightPressure,
        imu,
        baseline,
        config: prev.riskConfig,
        previousConsecutiveWindows: 0,
        cycleProgress: 0,
      });

      liveClockRef.current = {
        ...liveClockRef.current,
        simTimeSec: 0,
        cycleProgress: 0,
        scenarioId,
        phase,
        leftPressure,
        rightPressure,
        imu,
        motorVisualActive: risk.motorActivated || prev.manualMotorTestActive,
      };

      return {
        ...prev,
        scenarioId,
        baseline,
        simTimeSec: 0,
        cycleProgress: 0,
        phase,
        leftPressure,
        rightPressure,
        imu,
        risk,
        telemetryHistory: [
          {
            time: 0,
            label: '0.0s',
            heelL: leftPressure.heel,
            midfootL: leftPressure.midfoot,
            toeL: leftPressure.toe,
            heelR: rightPressure.heel,
            midfootR: rightPressure.midfoot,
            toeR: rightPressure.toe,
            accelMag: imu.accelMag,
            angularMag: imu.angularMag,
            phase,
            riskLevel: risk.level,
          },
        ],
      };
    });
  }, []);

  const setMonitoringMode = useCallback((monitoringMode: MonitoringMode) => {
    setSnapshot((prev) => ({ ...prev, monitoringMode }));
  }, []);

  const updateRiskConfig = useCallback((patch: Partial<RiskConfig>) => {
    setSnapshot((prev) => ({
      ...prev,
      riskConfig: { ...prev.riskConfig, ...patch },
    }));
  }, []);

  const applySavedBaseline = useCallback((baseline: GaitBaseline) => {
    saveBaseline(baseline);
    setSnapshot((prev) => ({
      ...prev,
      baseline,
      monitoringMode: baseline.monitoringMode,
    }));
  }, []);

  const recalibrateToDefault = useCallback((scenarioId: ScenarioId) => {
    clearBaseline(scenarioId);
    const defaultB = getBaselineForScenario(scenarioId);
    setSnapshot((prev) => ({
      ...prev,
      baseline: defaultB,
    }));
  }, []);

  const triggerManualMotorTest = useCallback((durationMs = 2600) => {
    if (motorTestTimerRef.current !== null) {
      window.clearTimeout(motorTestTimerRef.current);
    }
    setSnapshot((prev) => ({ ...prev, manualMotorTestActive: true }));
    liveClockRef.current.motorVisualActive = true;

    motorTestTimerRef.current = window.setTimeout(() => {
      setSnapshot((prev) => ({
        ...prev,
        manualMotorTestActive: false,
      }));
      liveClockRef.current.motorVisualActive =
        snapshotRef.current.risk.motorActivated;
      motorTestTimerRef.current = null;
    }, durationMs);
  }, []);

  const clearAlertHistory = useCallback(() => {
    setSnapshot((prev) => ({ ...prev, alertHistory: [] }));
  }, []);

  const connectSerialHardware = useCallback(async () => {
    const res = await requestEsp32SerialPort();
    setSnapshot((prev) => {
      const hardwareStatus: HardwareConnectionStatus = res.ok
        ? {
            ...prev.hardwareStatus,
            mode: 'SERIAL_CONNECTED',
            portLabel: 'ESP32 Serial Port Ready (Awaiting JSON stream)',
            lastMessageAt: new Date().toLocaleTimeString(),
            errorMessage: null,
          }
        : {
            ...prev.hardwareStatus,
            mode: 'SIMULATION',
            portLabel: 'No physical hardware connected',
            errorMessage: res.message,
          };
      return { ...prev, hardwareStatus };
    });
  }, []);

  const disconnectSerialHardware = useCallback(() => {
    setSnapshot((prev) => ({
      ...prev,
      hardwareStatus: getInitialHardwareStatus(),
    }));
  }, []);

  const value = useMemo<SimulationContextValue>(
    () => ({
      snapshot,
      liveClockRef,
      play,
      pause,
      stop,
      reset,
      setSpeed,
      setScenario,
      setMonitoringMode,
      updateRiskConfig,
      applySavedBaseline,
      recalibrateToDefault,
      triggerManualMotorTest,
      clearAlertHistory,
      connectSerialHardware,
      disconnectSerialHardware,
    }),
    [
      snapshot,
      play,
      pause,
      stop,
      reset,
      setSpeed,
      setScenario,
      setMonitoringMode,
      updateRiskConfig,
      applySavedBaseline,
      recalibrateToDefault,
      triggerManualMotorTest,
      clearAlertHistory,
      connectSerialHardware,
      disconnectSerialHardware,
    ]
  );

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  );
};

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) {
    throw new Error('useSimulation must be used within a SimulationProvider');
  }
  return ctx;
}
