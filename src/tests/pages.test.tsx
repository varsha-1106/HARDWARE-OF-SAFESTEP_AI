import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from '../app/App';

const WAIT_OPTS = { timeout: 5000 };

describe('SafeStep AI Pages & Interactive Controls', () => {
  it('switches the homepage shoe view and dismisses navigation with Escape', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    const xray = screen.getByRole('button', { name: 'X-ray' });
    fireEvent.click(xray);
    expect(xray).toHaveAttribute('aria-pressed', 'true');
    const menu = screen.getByRole('button', { name: 'Open navigation' });
    fireEvent.click(menu);
    expect(menu).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(menu).toHaveFocus();
    expect(menu).toHaveAttribute('aria-expanded', 'false');
  });

  it('navigates across all main pages and interacts with key controls', async () => {
    window.history.pushState({}, '', '/');
    render(<App />);

    // 1. Shoe Explorer -> Exploded View & Component click
    fireEvent.click(screen.getAllByRole('link', { name: /Explore Shoe/i })[0]);
    await waitFor(
      () =>
        expect(
          screen.getByRole('heading', { name: /Interactive 3D Smart Shoe Explorer/i })
        ).toBeInTheDocument(),
      WAIT_OPTS
    );
    fireEvent.click(screen.getByRole('button', { name: /Live shoe/i }));
    fireEvent.click(screen.getByRole('button', { name: /View sole/i }));
    expect(screen.getByRole('button', { name: /Side view/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Exploded Hardware View/i }));
    fireEvent.click(screen.getByRole('button', { name: /Motor Driver/i }));
    expect(screen.getByText(/MOSFET \/ Transistor Motor Driver Stage/i)).toBeInTheDocument();

    // 2. Components Page
    fireEvent.click(screen.getAllByRole('link', { name: /Components/i })[0]);
    await waitFor(
      () =>
        expect(
          screen.getByRole('heading', { name: /Hardware Component Explorer/i })
        ).toBeInTheDocument(),
      WAIT_OPTS
    );
    expect(screen.getByText(/Why a Separate Motor Driver Is Mandatory/i)).toBeInTheDocument();

    // 3. Walking Simulation -> Profile switching & Playback controls
    fireEvent.click(screen.getAllByRole('link', { name: /Walking Sim/i })[0]);
    await waitFor(
      () =>
        expect(
          screen.getByRole('heading', { name: /Interactive 3D Walking Simulation/i })
        ).toBeInTheDocument(),
      WAIT_OPTS
    );
    fireEvent.click(screen.getByRole('button', { name: /Pause/i }));
    expect(screen.getByRole('button', { name: /Resume|Start Walking/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Walker' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Synchronized shoe' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'ESP32 MCU' }));
    expect(screen.getByRole('button', { name: 'Fitted shoe' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    fireEvent.click(screen.getByRole('button', { name: 'Exploded' }));
    expect(screen.getByRole('region', { name: 'Walker' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Live shoe' }));
    fireEvent.click(screen.getByRole('button', { name: /Shoe close-up/i }));
    fireEvent.click(screen.getByRole('button', { name: /Right foot/i }));
    fireEvent.click(screen.getByRole('button', { name: /Test vibration/i }));
    expect(screen.getByText(/Vibration active/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Show walker/i }));
    expect(screen.getByRole('button', { name: /Resume/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Stroke Survivor/i }));
    expect(screen.getByText(/Stroke Survivor \(Asymmetric Baseline\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Potential Slip Event/i }));
    expect(screen.getByText(/Simulated Potential Slip Event/i)).toBeInTheDocument();

    // 4. Live Sensor Monitoring
    fireEvent.click(screen.getAllByRole('link', { name: /Live Sensors/i })[0]);
    await waitFor(
      () =>
        expect(
          screen.getByRole('heading', { name: /Live Sensor Monitoring Dashboard/i })
        ).toBeInTheDocument(),
      WAIT_OPTS
    );

    // 5. Personalized Calibration
    fireEvent.click(screen.getAllByRole('link', { name: /Calibration/i })[0]);
    await waitFor(
      () =>
        expect(
          screen.getByRole('heading', { name: /Personalized Gait Calibration/i })
        ).toBeInTheDocument(),
      WAIT_OPTS
    );

    // 6. AI Risk Detection
    fireEvent.click(screen.getAllByRole('link', { name: /Risk Engine/i })[0]);
    await waitFor(
      () =>
        expect(
          screen.getByRole('heading', { name: /AI Risk Detection Simulation/i })
        ).toBeInTheDocument(),
      WAIT_OPTS
    );

    // 7. Vibration Alert Simulation -> Manual Visual Motor Test
    fireEvent.click(screen.getAllByRole('link', { name: /Vibration Alert/i })[0]);
    await waitFor(
      () =>
        expect(
          screen.getByRole('heading', { name: /Vibration Alert & Motor Driver Simulation/i })
        ).toBeInTheDocument(),
      WAIT_OPTS
    );
    fireEvent.click(screen.getByRole('button', { name: /Manual Visual Motor Test/i }));
    expect(screen.getByText(/VIBRATION ALERT ACTIVATED/i)).toBeInTheDocument();

    // 8. Hardware Workflow
    fireEvent.click(screen.getAllByRole('link', { name: /Workflow/i })[0]);
    await waitFor(
      () =>
        expect(
          screen.getByRole('heading', { name: /Complete Hardware Workflow/i })
        ).toBeInTheDocument(),
      WAIT_OPTS
    );
    fireEvent.click(screen.getByRole('button', { name: /RUN COMPLETE HARDWARE WORKFLOW/i }));

    // 9. Guided Presentation Mode
    fireEvent.click(screen.getAllByRole('link', { name: /Guided Demo/i })[0]);
    await waitFor(
      () =>
        expect(
          screen.getByRole('button', { name: /START COMPLETE PROJECT DEMONSTRATION/i })
        ).toBeInTheDocument(),
      WAIT_OPTS
    );
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    expect(screen.getByRole('heading', { name: /Target User Groups/i })).toBeInTheDocument();

    // 10. About Page
    fireEvent.click(screen.getAllByRole('link', { name: /About/i })[0]);
    await waitFor(
      () => expect(screen.getByRole('heading', { name: /About SafeStep AI/i })).toBeInTheDocument(),
      WAIT_OPTS
    );

    vi.restoreAllMocks();
  }, 15000);
});
