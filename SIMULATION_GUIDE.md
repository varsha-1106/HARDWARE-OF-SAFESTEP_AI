# SafeStep AI – Simulation & Risk Engine Guide

## 1. Unified Simulation State

A single deterministic clock inside `SimulationContext.tsx` drives:
- Full-body 3D walking with two-link leg inverse kinematics (`WalkingCharacter3D.tsx`)
- 4-Phase Gait Cycle State (`HEEL_STRIKE`, `FOOT_FLAT`, `MID_STANCE`, `TOE_OFF`)
- Plantar FSR Pressure Heatmaps (`pressureModel.ts`)
- 6-Axis MPU6050 Kinematics (`imuModel.ts`)
- Recharts Time-Series Telemetry (`TelemetryCharts.tsx`)
- Simulated Risk-Decision Engine (`riskEngine.ts`)

No chart generates independent random numbers; every visual reflects the same shared simulation frame.

## 2. Five Walking Profiles

All five profiles share the same deterministic natural incident scheduler in `walk.ts`. During normal playback, each profile walks normally between disturbances whose frequency and intensity match its safety level:

1. **Profile A – Elderly Person:** Steady slow cadence, balanced left/right weight transfer (`GREEN: NORMAL`), with a rare mild slip roughly every 12 strides (~19 s).
2. **Profile B – Stroke Survivor:** Personalized asymmetric baseline (`GREEN: NORMAL`), with occasional imbalance and a moderate slip roughly every 10 strides (~18 s).
3. **Profile C – Gait Abnormality:** Simulated foot-drop pattern matching its calibrated baseline (`GREEN: NORMAL`), with periodic imbalances and slips roughly every 9 strides (~14 s).
4. **Profile D – Unstable Walking:** Irregular lateral roll wobble and midfoot pressure drift with frequent imbalances and slips roughly every 7 strides (~10 s), transitioning naturally through `Walking`, `Imbalance`, `Slipping`, `Corrective step`, and `Recovery`.
5. **Profile E – Simulated Potential Slip Event:** Walks steadily between recurring higher-intensity forward slips roughly every 6 strides (~8 s), demonstrating multi-window risk confirmation, ESP32 trigger, MOSFET activation, visual vibration alert, and full recovery rather than slipping every stride.

## 3. What Is Simulated vs. Real Hardware

- **Simulated in Browser:** Plantar FSR values (0–100 normalized index), MPU6050 acceleration/gyroscope vectors, personalized calibration collection, rule-based risk engine, and visual vibration waves.
- **Requires Physical Hardware:** Real plantar Newton/kPa force sensing, physical I2C IMU sampling on an ESP32, and physical tactile vibration on a wearer's ankle collar.


## 4. Running a continuous incident

Open Walking Sim and select any profile (A–E). Each profile automatically alternates between normal walking and safety-scaled imbalances/slips with recovery. Optional **Trigger slip** and **Imbalance** controls remain available on every profile to schedule an immediate test disturbance at the next left contact; adjust intensity before triggering. Once a manual disturbance finishes recovering, the simulation resumes that profile’s natural rhythm.

The engine advances in 20 ms steps. Every third sample feeds the rule-based detector and dashboard. Pressure, acceleration, angular velocity and roll drive the decision. The detector ignores the scenario label. These are synthetic signals and illustrative thresholds with no clinical validation.

Select **Side** for knee flexion or **Shoes** for the slide and corrective step. Drag the scene to orbit. **Replay last 15 s** pauses live simulation and replays up to 15 seconds of locally buffered dashboard frames at half speed. Scrub to inspect the pose, pressure, risk and simulated motor together. **Return to live** resumes the walk. Replay creates no new alerts. Leaving the page or restarting the walk clears the local recording.


## 5. Body motion and balance

The Walking Sim and Guided Demo use the SafeStep-AI walker in `public/models`. See the adjacent credits for the rig, animation sources and usage notes. The lightweight joint model remains available if loading the rig fails.

The walker blends the normal walk, alerted head movement, stumble catch and cautious walk at the simulation clock time. The left heel slides, the trunk lags, the arms spread and the opposite foot plants wider. The pelvis shifts toward that foot while the knees absorb the load. The walker returns to a regular stride gradually. Inverse kinematics places the shoes on a moving belt and the shoe indicators follow the simulated pressure and vibration signals. The movement is authored for demonstration and does not predict a real wearer's ability to recover.

## 6. Live shoe and vibration

In Walking Sim, select **Shoe close-up** or open `/walking-simulation/?view=shoe`. Select either foot and choose **View sole** to see the three pressure pads. The foam sidewall reflects those same simulated readings. Cyan begins at 22, amber at 48 and red at 72 on the 0–100 scale. The motor signal triggers a small tremor and expanding rings. **Test vibration** activates the visual motor only. Replay uses the recorded signals and disables the test button.

**Show walker** restores the full figure without resetting the simulation. Shoe Explorer also offers **Live shoe** alongside its original hardware views. Both shoes share the simulator's single motor command. Each foot has separate pressure data. The mirrored shoe and pad positions illustrate the design and do not establish physical sensor locations.

## 7. Watch the person and the fitted shoe together

Walking Sim opens both views together. **Shoe close-up** expands the shoe, and **Show walker** restores the paired view. **Freeze both**, **Continue both** and the replay slider control the same simulation time. **Slip now** schedules a single slip for profiles A–C.

Both shoes carry the collar electronics. Select **X-ray** or choose any of the ten component buttons to inspect the sensors, wiring, flexible insole and electronics through the realistic shell. **Exploded** switches the right pane to the original assembly diagram. Its pressure sensors follow the selected foot. **Live shoe** restores the fitted model. The hardware locations are illustrative. **Test vibration** simulates the motor output without forcing a risk decision or sending a hardware command.
