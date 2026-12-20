# SafeStep AI – Simulation & Risk Engine Guide

## 1. Unified Simulation State

A single deterministic clock inside `SimulationContext.tsx` drives:
- 3D Lower-Body Walking Kinematics (`WalkingCharacter3D.tsx`)
- 4-Phase Gait Cycle State (`HEEL_STRIKE`, `FOOT_FLAT`, `MID_STANCE`, `TOE_OFF`)
- Plantar FSR Pressure Heatmaps (`pressureModel.ts`)
- 6-Axis MPU6050 Kinematics (`imuModel.ts`)
- Recharts Time-Series Telemetry (`TelemetryCharts.tsx`)
- Simulated Risk-Decision Engine (`riskEngine.ts`)

No chart generates independent random numbers; every visual reflects the same shared simulation frame.

## 2. Five Walking Profiles

1. **Profile A – Elderly Person:** Steady slow cadence, balanced left/right weight transfer. Remains `GREEN: NORMAL`.
2. **Profile B – Stroke Survivor:** Personalized asymmetric left/right stride timing and loading amplitude. Calibrated to its own asymmetric baseline so it remains `GREEN: NORMAL`.
3. **Profile C – Gait Abnormality:** Simulated foot-drop-like pattern with flatter initial contact and reduced swing toe clearance. Matches its calibrated baseline (`GREEN: NORMAL`).
4. **Profile D – Unstable Walking:** Irregular lateral roll wobble and midfoot pressure drift. Transitions through `AMBER: UNCERTAIN / MONITOR` and `RED: POTENTIAL RISK CONFIRMED` when deviations persist.
5. **Profile E – Simulated Potential Slip Event:** Sudden forward foot slide during initial loading (sharp heel drop + acceleration/gyro spike), demonstrating multi-window risk confirmation, ESP32 trigger, MOSFET activation, and visual vibration alert.

## 3. What Is Simulated vs. Real Hardware

- **Simulated in Browser:** Plantar FSR values (0–100 normalized index), MPU6050 acceleration/gyroscope vectors, personalized calibration collection, rule-based risk engine, and visual vibration waves.
- **Requires Physical Hardware:** Real plantar Newton/kPa force sensing, physical I2C IMU sampling on an ESP32, and physical tactile vibration on a wearer's ankle collar.
