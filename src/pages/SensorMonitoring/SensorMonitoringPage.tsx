import React from 'react';
import { Usb, WifiOff } from 'lucide-react';
import { useSimulation } from '../../hooks/useSimulation';
import { SimulationControls } from '../../components/simulation/SimulationControls';
import { PlantarHeatmap } from '../../components/sensors/PlantarHeatmap';
import { ImuVisualizer } from '../../components/sensors/ImuVisualizer';
import { TelemetryCharts } from '../../components/charts/TelemetryCharts';
import { RiskStatusBadge } from '../../components/alerts/RiskStatusBadge';
import { WALKING_PROFILES } from '../../data/walkingProfiles';
import { getPhaseLabel } from '../../simulation/pressure/pressureModel';

export const SensorMonitoringPage: React.FC = () => {
  const {
    snapshot,
    connectSerialHardware,
    disconnectSerialHardware,
  } = useSimulation();
  const profile = WALKING_PROFILES[snapshot.scenarioId];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 className="section-heading">Live Sensor Monitoring Dashboard</h1>
        <p className="section-subtext">
          Unified real-time telemetry driven by the shared simulation engine. Heatmaps,
          MPU6050 orientation, Recharts waveforms, and risk decisions all derive from
          the exact same state.
        </p>
      </div>

      {/* Simulation Controls */}
      <SimulationControls />

      {/* Compact Status Strip */}
      <div className="grid-4">
        <div className="card-subtle">
          <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
            User Profile
          </div>
          <strong>{profile.shortName}</strong>
        </div>
        <div className="card-subtle">
          <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
            Walking Phase
          </div>
          <strong style={{ color: 'var(--accent-cyan)' }}>
            {getPhaseLabel(snapshot.phase)}
          </strong>
        </div>
        <div className="card-subtle">
          <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
            Risk Engine Status
          </div>
          <div style={{ marginTop: '0.2rem' }}>
            <RiskStatusBadge level={snapshot.risk.level} compact />
          </div>
        </div>
        <div className="card-subtle">
          <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
            Visual Motor Status
          </div>
          <strong
            style={{
              color:
                snapshot.risk.motorActivated || snapshot.manualMotorTestActive
                  ? '#f87171'
                  : '#4ade80',
            }}
          >
            {snapshot.risk.motorActivated || snapshot.manualMotorTestActive
              ? 'ON (VISUAL ALERT)'
              : 'MOTOR OFF'}
          </strong>
        </div>
      </div>

      {/* Plantar Heatmap & MPU6050 */}
      <div className="grid-2">
        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.08rem' }}>
            Plantar FSR Pressure Heatmap (Simulated)
          </h2>
          <PlantarHeatmap
            leftPressure={snapshot.leftPressure}
            rightPressure={snapshot.rightPressure}
            monitoringMode={snapshot.monitoringMode}
          />
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.08rem' }}>
            MPU6050 6-Axis Motion Sensor (Simulated)
          </h2>
          <ImuVisualizer imu={snapshot.imu} />
        </div>
      </div>

      {/* Recharts Line Charts */}
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.08rem' }}>
          Synchronized Time-Series Telemetry
        </h2>
        <TelemetryCharts history={snapshot.telemetryHistory} showImu />
      </div>

      {/* Future Hardware Web Serial Bridge Interface */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
              Simulation Mode &amp; Future ESP32 Hardware Interface
            </h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {snapshot.hardwareStatus.mode === 'SIMULATION'
                ? 'NO PHYSICAL HARDWARE CONNECTED – SIMULATION MODE ACTIVE'
                : snapshot.hardwareStatus.portLabel}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {snapshot.hardwareStatus.mode === 'SIMULATION' ? (
              <button
                type="button"
                className="btn btn-cyan"
                onClick={connectSerialHardware}
              >
                <Usb size={15} />
                Connect ESP32 via Web Serial
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={disconnectSerialHardware}
              >
                <WifiOff size={15} />
                Return to Simulation Mode
              </button>
            )}
          </div>
        </div>

        {snapshot.hardwareStatus.errorMessage && (
          <div className="card-subtle" style={{ fontSize: '0.82rem', color: '#fbbf24' }}>
            {snapshot.hardwareStatus.errorMessage}
          </div>
        )}

        <div className="card-subtle" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          <strong>Expected ESP32 JSON Packet Schema (115200 baud / local bridge):</strong>{' '}
          <code>
            {`{"heel":72,"midfoot":54,"toe":68,"accelX":1.4,"accelY":0.2,"accelZ":9.9,"gyroX":45,"gyroY":-12,"gyroZ":8}`}
          </code>
        </div>
      </div>
    </div>
  );
};
