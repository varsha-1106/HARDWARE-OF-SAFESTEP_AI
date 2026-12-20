import { ComponentId } from '../types/simulation';

export interface HardwareComponentSpec {
  id: ComponentId;
  name: string;
  shortName: string;
  category: 'Sensing' | 'Compute' | 'Actuation' | 'Power' | 'Structure';
  location: string;
  purpose: string;
  workingPrinciple: string;
  walkingBehavior: string;
  inputSignal: string;
  outputSignal: string;
  connectionToNext: string;
  electricalRole: string;
  specs: {
    operatingVoltage: string;
    interfaceType: string;
    typicalRange: string;
    placementNote: string;
  };
  explodedOffset: [number, number, number];
  markerPosition: [number, number, number];
  accentColor: string;
}

export const HARDWARE_COMPONENTS: HardwareComponentSpec[] = [
  {
    id: 'heel-fsr',
    name: 'Heel FSR Pressure Sensor',
    shortName: 'Heel FSR',
    category: 'Sensing',
    location: 'Inside the heel pocket of the flexible insole',
    purpose: 'Measures relative vertical contact force applied by the heel during initial contact and loading.',
    workingPrinciple:
      'Force-Sensitive Resistor (FSR) polymer film decreases electrical resistance as compressive force increases across its active sensing pad.',
    walkingBehavior:
      'Peaks sharply during Heel Strike / Initial Contact, softens through Mid-Stance, and drops near zero during Toe-Off and Swing.',
    inputSignal: 'Mechanical plantar pressure at the calcaneus (heel) zone',
    outputSignal: 'Variable resistance converted via voltage divider to an analog voltage (0–3.3 V conceptual)',
    connectionToNext:
      'Connected through a pull-down resistor divider network to an ESP32 ADC1 analog input pin.',
    electricalRole: 'Primary heel-contact analog transducer',
    specs: {
      operatingVoltage: '3.3 V (via voltage divider)',
      interfaceType: 'Analog ADC1 Input',
      typicalRange: '0–100% normalized load index',
      placementNote: 'Seated flat beneath heel cushion pad',
    },
    explodedOffset: [0, 0.35, -0.78],
    markerPosition: [0, 0.16, -0.78],
    accentColor: '#22D3EE',
  },
  {
    id: 'midfoot-fsr',
    name: 'Mid-Foot FSR Pressure Sensor',
    shortName: 'Mid-Foot FSR',
    category: 'Sensing',
    location: 'Under the medial/lateral arch transition of the flexible insole',
    purpose: 'Tracks weight transfer from heel to forefoot during Foot Flat and Mid-Stance.',
    workingPrinciple:
      'Thin-film piezoresistive sensor whose conductivity rises smoothly as body weight rolls across the midfoot arch.',
    walkingBehavior:
      'Rises smoothly after Heel Strike, plateaus during Mid-Stance, and tapers off as load shifts onto the metatarsal heads.',
    inputSignal: 'Midfoot plantar weight distribution',
    outputSignal: 'Pressure-dependent analog voltage signal',
    connectionToNext:
      'Routed via shielded flexible trace to a dedicated ESP32 ADC1 analog channel.',
    electricalRole: 'Weight-transfer transition transducer',
    specs: {
      operatingVoltage: '3.3 V (via voltage divider)',
      interfaceType: 'Analog ADC1 Input',
      typicalRange: '0–100% normalized load index',
      placementNote: 'Recessed channel prevents edge shear',
    },
    explodedOffset: [0, 0.38, -0.05],
    markerPosition: [0, 0.16, -0.05],
    accentColor: '#3B82F6',
  },
  {
    id: 'toe-fsr',
    name: 'Toe / Forefoot FSR Pressure Sensor',
    shortName: 'Toe FSR',
    category: 'Sensing',
    location: 'Beneath the first metatarsal and hallux (forefoot) region of the insole',
    purpose: 'Detects forefoot loading and push-off force during Terminal Stance and Toe-Off.',
    workingPrinciple:
      'Force-sensitive conductive ink layers compress under forefoot push-off, lowering resistance proportionally to applied load.',
    walkingBehavior:
      'Remains low during Heel Strike, builds rapidly through Mid-Stance, and peaks sharply right before Toe-Off.',
    inputSignal: 'Forefoot push-off force',
    outputSignal: 'Analog voltage proportional to forefoot loading',
    connectionToNext:
      'Wired through the insole flex harness to a third ESP32 ADC1 analog input pin.',
    electricalRole: 'Push-off phase analog transducer',
    specs: {
      operatingVoltage: '3.3 V (via voltage divider)',
      interfaceType: 'Analog ADC1 Input',
      typicalRange: '0–100% normalized load index',
      placementNote: 'Aligned under ball-of-foot contact area',
    },
    explodedOffset: [0, 0.35, 0.78],
    markerPosition: [0, 0.16, 0.78],
    accentColor: '#60A5FA',
  },
  {
    id: 'mpu6050',
    name: 'MPU6050 6-Axis Motion Sensor',
    shortName: 'MPU6050 IMU',
    category: 'Sensing',
    location: 'Mounted rigidly inside the protected midfoot lateral housing / collar pocket',
    purpose: 'Measures 3-axis linear acceleration and 3-axis angular velocity of the foot.',
    workingPrinciple:
      'MEMS 3-axis accelerometer + 3-axis gyroscope sampled over an I2C digital bus to capture foot pitch, swing speed, and abrupt jolts.',
    walkingBehavior:
      'Captures heel-strike deceleration spikes, steady stance baseline, and swing-phase angular rotation.',
    inputSignal: '3D foot linear acceleration (m/s²) and angular velocity (°/s)',
    outputSignal: 'Digital 16-bit sensor registers transmitted over I2C (SDA / SCL)',
    connectionToNext:
      'Communicates directly with the ESP32 hardware I2C controller using SDA, SCL, 3.3 V, and GND.',
    electricalRole: '6-DOF inertial kinematics sensor (not a standalone balance detector)',
    specs: {
      operatingVoltage: '3.3 V regulated',
      interfaceType: 'I2C Bus (SDA / SCL)',
      typicalRange: '±4g accel, ±500 °/s gyro (configurable)',
      placementNote: 'Rigidly fixed away from flexing sole bend lines',
    },
    explodedOffset: [0.58, 0.72, -0.1],
    markerPosition: [0.32, 0.36, -0.1],
    accentColor: '#22D3EE',
  },
  {
    id: 'esp32',
    name: 'ESP32 Microcontroller Module',
    shortName: 'ESP32 MCU',
    category: 'Compute',
    location: 'Protected lateral ankle/collar electronics bay above the sole line',
    purpose: 'Acquires FSR & MPU6050 signals, extracts gait features, compares against baseline, and drives alert logic.',
    workingPrinciple:
      'Dual-core microcontroller reads 3 ADC channels and I2C IMU frames, computes sliding-window deviations, and toggles a GPIO control signal.',
    walkingBehavior:
      'Continuously samples sensors at fixed intervals, evaluates consecutive abnormal windows, and triggers the MOSFET gate when confirmed.',
    inputSignal: '3x analog FSR voltages + I2C MPU6050 motion stream',
    outputSignal: 'Digital PWM/HIGH alert signal to the motor driver gate + optional telemetry',
    connectionToNext:
      'Drives the gate/base input of the separate MOSFET/transistor motor driver stage (never directly driving motor coil current).',
    electricalRole: 'Central embedded acquisition & decision controller',
    specs: {
      operatingVoltage: '3.3 V logic (5 V / Li-ion regulated)',
      interfaceType: 'ADC1, I2C, GPIO/PWM, USB/Serial/BLE',
      typicalRange: '50–100 Hz conceptual gait sampling',
      placementNote: 'Housed in cushioned rigid enclosure above arch',
    },
    explodedOffset: [-0.62, 0.92, -0.25],
    markerPosition: [-0.34, 0.45, -0.25],
    accentColor: '#3B82F6',
  },
  {
    id: 'motor-driver',
    name: 'MOSFET / Transistor Motor Driver Stage',
    shortName: 'Motor Driver',
    category: 'Actuation',
    location: 'Adjacent to the ESP32 in the lateral collar electronics bay',
    purpose: 'Safely switches higher vibration-motor current from the battery using a low-current ESP32 GPIO signal.',
    workingPrinciple:
      'Logic-level N-channel MOSFET (with gate resistor, pull-down resistor, and flyback diode) isolates ESP32 GPIO pins from inductive motor current.',
    walkingBehavior:
      'Remains OFF during normal and uncertain states; switches ON cleanly only when ESP32 confirms risk conditions.',
    inputSignal: 'Low-current 3.3 V GPIO/PWM control signal from ESP32',
    outputSignal: 'Switched battery current path to the vibration motor terminals',
    connectionToNext:
      'Switches the low-side power path of the haptic vibration motor while a flyback diode protects against inductive spikes.',
    electricalRole: 'Power-isolation switching stage (mandatory between ESP32 and motor)',
    specs: {
      operatingVoltage: '3.3 V gate drive / 3.7–4.2 V load path',
      interfaceType: 'Logic-level MOSFET + Flyback Diode',
      typicalRange: 'Supports ~80–150 mA haptic motor burst',
      placementNote: 'Mounted on main controller carrier PCB',
    },
    explodedOffset: [-0.58, 0.65, -0.58],
    markerPosition: [-0.32, 0.38, -0.58],
    accentColor: '#F59E0B',
  },
  {
    id: 'vibration-motor',
    name: 'Haptic Vibration Motor (ERM / Coin)',
    shortName: 'Vibration Motor',
    category: 'Actuation',
    location: 'Upper lateral heel-collar pocket — isolated from plantar pressure zones',
    purpose: 'Delivers a gentle tactile cue at the ankle/heel collar when potential balance-loss risk is confirmed.',
    workingPrinciple:
      'Eccentric Rotating Mass (ERM) coin actuator spins when energized by the MOSFET driver, generating noticeable tactile vibration against the collar.',
    walkingBehavior:
      'Completely OFF during normal walking and uncertain monitoring; pulses visually/tactilely when consecutive risk confirmation succeeds.',
    inputSignal: 'Switched DC current from the MOSFET motor driver',
    outputSignal: 'Mechanical tactile vibration cue at the upper collar',
    connectionToNext:
      'End actuator of the alert loop — physically separated from FSR pads so vibrations never corrupt pressure readings.',
    electricalRole: 'Non-invasive tactile alert actuator',
    specs: {
      operatingVoltage: '3.0–3.7 V DC (via driver)',
      interfaceType: '2-wire switched DC via MOSFET',
      typicalRange: '150–250 Hz tactile pulse frequency',
      placementNote: 'Collar-mounted away from FSR load path',
    },
    explodedOffset: [0.55, 0.86, -0.78],
    markerPosition: [0.3, 0.48, -0.78],
    accentColor: '#EF4444',
  },
  {
    id: 'battery-bms',
    name: 'Li-Ion Battery & Protection Circuit (BMS)',
    shortName: 'Battery + BMS',
    category: 'Power',
    location: 'Recessed rear-lateral heel-collar compartment with shock foam',
    purpose: 'Supplies portable energy with over-charge, over-discharge, and short-circuit protection.',
    workingPrinciple:
      '3.7 V rechargeable Li-Po cell paired with a Battery Management System (BMS) and 3.3 V LDO/buck regulator feeds ESP32 and motor power rails.',
    walkingBehavior:
      'Provides continuous regulated 3.3 V for sensing/compute and isolated burst current for the motor driver.',
    inputSignal: 'USB 5 V charging input (when docked)',
    outputSignal: 'Protected 3.7 V–4.2 V rail + regulated 3.3 V logic rail',
    connectionToNext:
      'Feeds the 3.3 V regulator for ESP32/sensors and the switched power rail for the MOSFET motor driver.',
    electricalRole: 'Protected portable power & regulation subsystem',
    specs: {
      operatingVoltage: '3.7 V nominal (3.3 V regulated out)',
      interfaceType: 'JST-PH + BMS Protection + LDO',
      typicalRange: '500–1000 mAh wearable cell concept',
      placementNote: 'Rigidly encased away from foot strike impact',
    },
    explodedOffset: [0, 1.05, -0.92],
    markerPosition: [0, 0.54, -0.88],
    accentColor: '#22C55E',
  },
  {
    id: 'wiring-harness',
    name: 'Flexible Routing & Strain-Relieved Wiring',
    shortName: 'Flex Wiring',
    category: 'Structure',
    location: 'Channeled along the lateral sole edge up to the collar electronics bay',
    purpose: 'Carries analog FSR signals cleanly around flex zones without pinching or wire fatigue.',
    workingPrinciple:
      'Silicone-jacketed flexible leads follow neutral-bend paths along the shoe rim with strain relief at solder pads.',
    walkingBehavior:
      'Flexes smoothly during Toe-Off dorsiflexion while maintaining continuous sensor signal integrity.',
    inputSignal: 'Analog FSR signals from insole pockets',
    outputSignal: 'Routed sensor signals into the lateral ESP32 carrier board',
    connectionToNext:
      'Bridges the plantar insole sensors to the upper collar electronics module.',
    electricalRole: 'Mechanical strain-relieved signal interconnect',
    specs: {
      operatingVoltage: '3.3 V signal level',
      interfaceType: 'Multi-conductor flexible silicone/FPC',
      typicalRange: 'High flex-cycle endurance routing',
      placementNote: 'Follows lateral neutral axis to avoid creasing',
    },
    explodedOffset: [-0.46, 0.35, 0.25],
    markerPosition: [-0.28, 0.2, 0.25],
    accentColor: '#94A3B8',
  },
  {
    id: 'flexible-insole',
    name: 'Flexible Smart Insole Layer',
    shortName: 'Smart Insole',
    category: 'Structure',
    location: 'Directly beneath the wearer’s foot inside the shoe cavity',
    purpose: 'Provides comfortable ergonomic support while housing the 3 FSR pads in repeatable anatomical pockets.',
    workingPrinciple:
      'Dual-density EVA/silicone insole sandwiches the thin FSR sensors and distributes load evenly without sharp pressure points.',
    walkingBehavior:
      'Bends naturally across the forefoot metatarsal line during Toe-Off while shielding sensors from moisture and shear.',
    inputSignal: 'Full plantar foot contact',
    outputSignal: 'Localized mechanical compression onto Heel, Mid-Foot, and Toe FSR zones',
    connectionToNext:
      'Transfers foot load cleanly into the three FSR sensors.',
    electricalRole: 'Ergonomic mechanical housing & sensor carrier',
    specs: {
      operatingVoltage: 'Passive mechanical layer',
      interfaceType: '3 recessed FSR pockets',
      typicalRange: 'Flexible arch-to-forefoot articulation',
      placementNote: 'Removable protective top liner',
    },
    explodedOffset: [0, 0.24, 0],
    markerPosition: [0.16, 0.14, 0.3],
    accentColor: '#38BDF8',
  },
];

export const HARDWARE_COMPONENT_MAP: Record<ComponentId, HardwareComponentSpec> =
  HARDWARE_COMPONENTS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<ComponentId, HardwareComponentSpec>
  );
