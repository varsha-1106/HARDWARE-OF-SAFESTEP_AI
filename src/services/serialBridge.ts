import { HardwareConnectionStatus } from '../types/simulation';

export interface Esp32SerialPacket {
  heel: number;
  midfoot: number;
  toe: number;
  accelX: number;
  accelY: number;
  accelZ: number;
  gyroX: number;
  gyroY: number;
  gyroZ: number;
  timestampMs?: number;
}

export function isWebSerialAvailable(): boolean {
  return typeof navigator !== 'undefined' && 'serial' in navigator;
}

export function validateEsp32Packet(raw: string): Esp32SerialPacket | null {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const numericKeys: Array<keyof Esp32SerialPacket> = [
      'heel',
      'midfoot',
      'toe',
      'accelX',
      'accelY',
      'accelZ',
      'gyroX',
      'gyroY',
      'gyroZ',
    ];
    for (const key of numericKeys) {
      if (typeof parsed[key] !== 'number' || !Number.isFinite(parsed[key] as number)) {
        return null;
      }
    }
    return parsed as unknown as Esp32SerialPacket;
  } catch {
    return null;
  }
}

export function getInitialHardwareStatus(): HardwareConnectionStatus {
  return {
    mode: 'SIMULATION',
    portLabel: 'No physical hardware connected',
    lastMessageAt: null,
    errorMessage: null,
    isWebSerialSupported: isWebSerialAvailable(),
  };
}

/**
 * Modular future Web Serial connector for ESP32 USB/UART JSON streaming.
 * Never invoked automatically on startup; requires explicit user gesture.
 */
export async function requestEsp32SerialPort(): Promise<{
  ok: boolean;
  message: string;
}> {
  if (!isWebSerialAvailable()) {
    return {
      ok: false,
      message:
        'Web Serial API is not supported in this browser. Simulation Mode remains active.',
    };
  }

  try {
    const serialNav = navigator as Navigator & {
      serial: { requestPort: () => Promise<unknown> };
    };
    await serialNav.serial.requestPort();
    return {
      ok: true,
      message:
        'Serial port selected. Connect ESP32 JSON telemetry firmware (115200 baud) to stream live readings.',
    };
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : 'Serial port selection cancelled or unavailable.';
    return {
      ok: false,
      message: msg,
    };
  }
}
