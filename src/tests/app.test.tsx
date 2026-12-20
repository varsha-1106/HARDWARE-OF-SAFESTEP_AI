import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from '../app/App';
import { HARDWARE_COMPONENTS } from '../data/hardwareComponents';

describe('SafeStep AI Application & Hardware Data', () => {
  it('defines all 10 required hardware components with separate ESP32 and motor driver', () => {
    expect(HARDWARE_COMPONENTS).toHaveLength(10);
    const ids = HARDWARE_COMPONENTS.map((c) => c.id);
    expect(ids).toContain('esp32');
    expect(ids).toContain('motor-driver');
    expect(ids).toContain('vibration-motor');
    expect(ids).toContain('heel-fsr');
    expect(ids).toContain('midfoot-fsr');
    expect(ids).toContain('toe-fsr');
    expect(ids).toContain('mpu6050');
    expect(ids).toContain('battery-bms');
    expect(ids).toContain('wiring-harness');
    expect(ids).toContain('flexible-insole');
  });

  it('renders Home page cleanly without WebGL crashing and links to main Streamlit dashboard', () => {
    render(<App />);
    expect(
      screen.getByText(/Adaptive Smart Footwear for Personalized Walking Safety/i)
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /OPEN MAIN SAFESTEP AI DASHBOARD/i }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getByText(/NO PHYSICAL HARDWARE CONNECTED – SIMULATION MODE ACTIVE/i)
    ).toBeInTheDocument();
  });
});
