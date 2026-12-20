# SafeStep AI – Hardware Architecture

> **Conceptual vs. Verified Schematics:** This document describes the conceptual hardware partitioning and signal interfaces of the SafeStep AI smart shoe. Before fabricating a physical PCB, verify resistor values, MOSFET part ratings, flyback diode specs, and Li-ion BMS datasheets.

## 1. Component Placement Overview

| # | Component | Anatomical Location | Role |
|---|-----------|---------------------|------|
| 1 | **Heel FSR** | Insole heel pocket | Detects initial heel contact force |
| 2 | **Mid-Foot FSR** | Insole midfoot arch | Tracks Foot Flat & Mid-Stance weight transfer |
| 3 | **Toe FSR** | Insole forefoot / hallux zone | Detects push-off force during Toe-Off |
| 4 | **Flexible Smart Insole** | Footbed cavity | Cushions foot & holds FSR pads flat |
| 5 | **Strain-Relieved Flex Wiring** | Lateral rim neutral axis | Routes analog FSR lines without pinching |
| 6 | **MPU6050 6-Axis IMU** | Rigid midfoot lateral collar pocket | Measures 3-axis acceleration & 3-axis angular velocity over I2C |
| 7 | **ESP32 MCU** | Protected lateral collar electronics bay | Samples ADC1 + I2C, extracts features, runs confirmation logic |
| 8 | **MOSFET Motor Driver** | Adjacent to ESP32 in collar bay | Switches higher battery current safely from 3.3 V GPIO |
| 9 | **Vibration Motor (ERM)** | Upper heel collar (away from FSRs) | Provides tactile cue without disturbing pressure readings |
| 10 | **Li-Ion Battery + BMS** | Cushioned rear-lateral heel pocket | Protected 3.7 V power + 3.3 V regulated logic rail |

## 2. Why the Motor Driver Must Be Separate from ESP32 GPIO

- ESP32 GPIO pins can safely handle only ~12–20 mA (40 mA absolute max).
- Coin ERM vibration motors typically draw ~80–150 mA and generate inductive back-EMF spikes when switched off.
- Therefore, the ESP32 drives the gate of a logic-level N-channel MOSFET (with gate resistor, pull-down resistor, and flyback diode across the motor), isolating microcontroller silicon from motor current and voltage transients.

## 3. Future ESP32 Hardware Integration (`src/services/serialBridge.ts`)

The frontend includes a modular Web Serial validation interface expecting newline-delimited JSON packets at 115200 baud:

```json
{
  "heel": 72,
  "midfoot": 54,
  "toe": 68,
  "accelX": 1.4,
  "accelY": 0.2,
  "accelZ": 9.9,
  "gyroX": 45,
  "gyroY": -12,
  "gyroZ": 8
}
```

When no physical ESP32 is connected, the application automatically runs in **Simulation Mode**.
