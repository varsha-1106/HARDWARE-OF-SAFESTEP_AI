import React from 'react';
import { ImuReading } from '../../types/simulation';

interface ImuVisualizerProps {
  imu: ImuReading;
}

export const ImuVisualizer: React.FC<ImuVisualizerProps> = ({ imu }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
      {/* Animated Foot Tilt & Orientation Graphic */}
      <div
        className="card-subtle"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(150px, 0.9fr) 1.3fr',
          gap: '1rem',
          alignItems: 'center',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <svg viewBox="0 0 180 110" style={{ width: '100%', maxWidth: '180px' }}>
            <line
              x1="15"
              y1="88"
              x2="165"
              y2="88"
              stroke="rgba(148,163,184,0.3)"
              strokeDasharray="4 4"
            />
            <g transform={`rotate(${-imu.pitchDeg * 0.75} 90 66)`}>
              {/* Simplified Foot + Lateral MPU6050 Chip */}
              <rect
                x="35"
                y="58"
                width="108"
                height="22"
                rx="8"
                fill="#1e293b"
                stroke="#3b82f6"
                strokeWidth="2"
              />
              <rect
                x="72"
                y="45"
                width="26"
                height="16"
                rx="3"
                fill="#0891b2"
                stroke="#22d3ee"
                strokeWidth="1.5"
              />
              <text x="85" y="56" textAnchor="middle" fill="#f8fafc" fontSize="7" fontWeight="700">
                MPU
              </text>
            </g>
          </svg>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            Pitch: <strong style={{ color: '#f8fafc' }}>{imu.pitchDeg}°</strong> | Roll:{' '}
            <strong style={{ color: '#f8fafc' }}>{imu.rollDeg}°</strong>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '0.5rem',
            fontSize: '0.82rem',
          }}
        >
          <div className="card" style={{ padding: '0.6rem 0.75rem' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              Acceleration Mag
            </div>
            <strong style={{ fontSize: '1.05rem', color: '#22c55e' }}>
              {imu.accelMag} m/s²
            </strong>
          </div>
          <div className="card" style={{ padding: '0.6rem 0.75rem' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              Angular Movement
            </div>
            <strong style={{ fontSize: '1.05rem', color: '#22d3ee' }}>
              {imu.angularMag} °/s
            </strong>
          </div>
          <div className="card" style={{ padding: '0.6rem 0.75rem' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              Accel (X / Y / Z)
            </div>
            <span style={{ fontWeight: 600 }}>
              {imu.accelX} / {imu.accelY} / {imu.accelZ}
            </span>
          </div>
          <div className="card" style={{ padding: '0.6rem 0.75rem' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              Gyro (X / Y / Z)
            </div>
            <span style={{ fontWeight: 600 }}>
              {imu.gyroX} / {imu.gyroY} / {imu.gyroZ}
            </span>
          </div>
        </div>
      </div>

      {/* Plain-language Physics Clarification */}
      <div
        className="card-subtle"
        style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}
      >
        <strong style={{ color: 'var(--text-primary)' }}>
          Acceleration vs. Angular Velocity:
        </strong>{' '}
        The accelerometer measures linear speed changes and gravity pull (in m/s²),
        such as foot impact at heel strike. The gyroscope measures rotational spin speed
        (in °/s), such as ankle swing or sudden twisting.{' '}
        <span style={{ color: '#fbbf24' }}>
          The MPU6050 reports raw motion kinematics only—it does not directly measure
          balance or detect slips on its own.
        </span>
      </div>
    </div>
  );
};
