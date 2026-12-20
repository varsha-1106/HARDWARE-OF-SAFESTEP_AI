# SafeStep AI – Interactive Smart Footwear & Hardware Simulator

**Tagline:** *Intelligent Walking Assistance Through Personalized Gait Monitoring.*

SafeStep AI is an interactive 3D hardware visualization and walking simulation web application built with React, Vite, TypeScript, Three.js / React Three Fiber, Framer Motion, and Recharts. It demonstrates how the SafeStep AI smart shoe is built, where each internal electronic component sits, how personalized walking patterns are calibrated, and how unusual deviations trigger visual vibration alerts.

> **Relationship with the Main Dashboard:**
> The primary SafeStep AI monitoring & analytics dashboard lives separately at:
> https://safestep-ai-c2d6rr6dd3ory4xg2sxewt.streamlit.app/
> This application is a dedicated hardware showcase and simulation companion and does **not** modify or replace the existing Streamlit website.

---

## Key Features & Pages

1. **Home (`/`)** – Cinematic product introduction, interactive rotating 3D smart shoe, target user groups (Elderly Adults, Stroke Survivors, People with Gait Variations), and direct links to the simulation and main Streamlit dashboard.
2. **Explore the Smart Shoe (`/shoe-explorer`)** – Normal Shoe View & Exploded Hardware View with 10 clickable component pins (`Heel FSR`, `Mid-Foot FSR`, `Toe FSR`, `MPU6050`, `ESP32`, `Motor Driver`, `Vibration Motor`, `Battery + BMS`, `Flex Wiring`, `Smart Insole`) plus WebGL SVG fallback.
3. **Hardware Components (`/components`)** – Detailed component cards, specification table, mandatory MOSFET motor-driver isolation explanation, and Li-ion battery/power distribution overview.
4. **Walking Simulation (`/walking-simulation`)** – Animated 3D lower-body character wearing the smart shoes across 5 selectable profiles (Elderly, Stroke Survivor, Gait Abnormality, Unstable Walking, Simulated Potential Slip Event) synchronized with the 4-phase gait cycle.
5. **Live Sensor Monitoring (`/sensor-monitoring`)** – Synchronized plantar FSR pressure heatmaps, 6-axis MPU6050 visualization, Recharts telemetry waveforms, and future ESP32 Web Serial integration readiness.
6. **Personalized Gait Calibration (`/calibration`)** – 6-step calibration flow storing local baselines safely in `localStorage`.
7. **AI Risk Detection (`/risk-detection`)** – Transparent **Simulated Risk-Decision Engine** pipeline with GREEN / AMBER / RED states and consecutive-window confirmation thresholds.
8. **Vibration Alert Simulation (`/vibration-alert`)** – Visual ESP32 → MOSFET → collar-mounted vibration motor animation, manual visual motor test, and alert event history.
9. **Complete Hardware Workflow (`/hardware-workflow`)** – Interactive end-to-end 8-stage pipeline with automated sequence runner.
10. **Guided Presentation Mode (`/presentation`)** – 16-step automated evaluator walkthrough (`START COMPLETE PROJECT DEMONSTRATION`) with Pause, Resume, Next, Previous, and Restart.
11. **About SafeStep AI (`/about`)** – Personalized baseline philosophy and transparent clinical/engineering boundaries.

---

## Quick Start

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Run tests:

```bash
npm test
```

## Disclaimers

- **Simulation Mode:** All sensor data, pressure indices, IMU vectors, risk decisions, and motor cues are simulated unless real hardware is explicitly connected.
- **No Medical Claims:** SafeStep AI does not provide medical diagnosis, clinical validation, or guaranteed fall prevention.
- **Visual Motor Only:** Browser animations do not physically vibrate.
