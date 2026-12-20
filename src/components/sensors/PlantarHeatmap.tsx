import React from 'react';
import { FootPressure, MonitoringMode } from '../../types/simulation';

export function intensityColor(val: number): string {
  if (val >= 72) return '#ef4444';
  if (val >= 48) return '#f59e0b';
  if (val >= 22) return '#22d3ee';
  return '#1e3a5f';
}

const SingleFootSvg: React.FC<{
  side: 'left' | 'right';
  pressure: FootPressure;
}> = ({ side, pressure }) => {
  const isRight = side === 'right';

  return (
    <div
      className="card-subtle"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.6rem',
      }}
    >
      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.82rem',
          fontWeight: 600,
        }}
      >
        <span>{side === 'left' ? 'Left Foot (Primary)' : 'Right Foot'}</span>
        <span style={{ color: 'var(--accent-cyan)' }}>
          Load Index: {pressure.total}%
        </span>
      </div>

      <svg
        viewBox="0 0 140 260"
        style={{ width: '130px', height: '220px' }}
        role="img"
        aria-label={`${side} foot plantar pressure heatmap`}
      >
        <g transform={isRight ? 'translate(140,0) scale(-1,1)' : undefined}>
          {/* Anatomical Foot Silhouette */}
          <path
            d="M 52 24 C 34 26, 26 52, 28 84 C 30 118, 36 146, 36 178 C 35 210, 42 238, 66 240 C 88 242, 98 218, 96 184 C 95 148, 106 112, 108 78 C 110 46, 94 22, 72 22 Z"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="2.5"
          />

          {/* Toe FSR Zone */}
          <ellipse
            cx="68"
            cy="64"
            rx="26"
            ry="24"
            fill={intensityColor(pressure.toe)}
            fillOpacity={0.25 + (pressure.toe / 100) * 0.65}
            stroke={intensityColor(pressure.toe)}
            strokeWidth="2"
          />
          <text
            x="68"
            y="67"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="12"
            fontWeight="700"
            transform={isRight ? 'translate(136,0) scale(-1,1)' : undefined}
          >
            {pressure.toe}%
          </text>

          {/* Mid-Foot FSR Zone */}
          <rect
            x="44"
            y="112"
            width="46"
            height="46"
            rx="12"
            fill={intensityColor(pressure.midfoot)}
            fillOpacity={0.22 + (pressure.midfoot / 100) * 0.65}
            stroke={intensityColor(pressure.midfoot)}
            strokeWidth="2"
          />
          <text
            x="67"
            y="139"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="12"
            fontWeight="700"
            transform={isRight ? 'translate(134,0) scale(-1,1)' : undefined}
          >
            {pressure.midfoot}%
          </text>

          {/* Heel FSR Zone */}
          <ellipse
            cx="66"
            cy="202"
            rx="22"
            ry="25"
            fill={intensityColor(pressure.heel)}
            fillOpacity={0.25 + (pressure.heel / 100) * 0.65}
            stroke={intensityColor(pressure.heel)}
            strokeWidth="2"
          />
          <text
            x="66"
            y="206"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="12"
            fontWeight="700"
            transform={isRight ? 'translate(132,0) scale(-1,1)' : undefined}
          >
            {pressure.heel}%
          </text>
        </g>
      </svg>

      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.35rem',
          fontSize: '0.75rem',
          textAlign: 'center',
        }}
      >
        <div>
          <div style={{ color: 'var(--text-secondary)' }}>Heel</div>
          <strong>{pressure.heel}</strong>
        </div>
        <div>
          <div style={{ color: 'var(--text-secondary)' }}>Mid</div>
          <strong>{pressure.midfoot}</strong>
        </div>
        <div>
          <div style={{ color: 'var(--text-secondary)' }}>Toe</div>
          <strong>{pressure.toe}</strong>
        </div>
      </div>
    </div>
  );
};

interface PlantarHeatmapProps {
  leftPressure: FootPressure;
  rightPressure: FootPressure;
  monitoringMode: MonitoringMode;
}

export const PlantarHeatmap: React.FC<PlantarHeatmapProps> = ({
  leftPressure,
  rightPressure,
  monitoringMode,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            monitoringMode === 'bilateral'
              ? 'repeat(auto-fit, minmax(170px, 1fr))'
              : '1fr',
          gap: '0.9rem',
        }}
      >
        {(monitoringMode === 'left' || monitoringMode === 'bilateral') && (
          <SingleFootSvg side="left" pressure={leftPressure} />
        )}
        {(monitoringMode === 'right' || monitoringMode === 'bilateral') && (
          <SingleFootSvg side="right" pressure={rightPressure} />
        )}
      </div>

      {/* Color Scale Legend */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          fontSize: '0.74rem',
          color: 'var(--text-secondary)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span>
            <span style={{ color: '#22d3ee' }}>●</span> Low/Moderate (22–47)
          </span>
          <span>
            <span style={{ color: '#f59e0b' }}>●</span> Elevated (48–71)
          </span>
          <span>
            <span style={{ color: '#ef4444' }}>●</span> Peak Load (72+)
          </span>
        </div>
        <span>Simulated relative index (0–100), not clinically calibrated kPa</span>
      </div>
    </div>
  );
};
