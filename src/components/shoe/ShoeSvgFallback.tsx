import React from 'react';
import { ComponentId } from '../../types/simulation';
import { HARDWARE_COMPONENTS } from '../../data/hardwareComponents';

interface ShoeSvgFallbackProps {
  exploded: boolean;
  selectedId: ComponentId | null;
  onSelect: (id: ComponentId) => void;
  motorActive?: boolean;
  note?: string;
}

export const ShoeSvgFallback: React.FC<ShoeSvgFallbackProps> = ({
  exploded,
  selectedId,
  onSelect,
  motorActive = false,
  note = 'Interactive 2D Technical Cutaway View (WebGL Fallback Ready)',
}) => {
  const markerCoords: Record<ComponentId, { x: number; y: number }> = {
    'heel-fsr': { x: 155, y: exploded ? 245 : 262 },
    'midfoot-fsr': { x: 285, y: exploded ? 242 : 262 },
    'toe-fsr': { x: 420, y: exploded ? 245 : 262 },
    'flexible-insole': { x: 345, y: exploded ? 215 : 244 },
    'wiring-harness': { x: 230, y: exploded ? 205 : 235 },
    mpu6050: { x: 295, y: exploded ? 135 : 185 },
    esp32: { x: 215, y: exploded ? 95 : 160 },
    'motor-driver': { x: 165, y: exploded ? 135 : 185 },
    'battery-bms': { x: 115, y: exploded ? 90 : 155 },
    'vibration-motor': { x: 120, y: exploded ? 150 : 195 },
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '1rem',
        background:
          'radial-gradient(circle at 50% 40%, rgba(59,130,246,0.12), #080b12 80%)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.78rem',
          color: 'var(--text-secondary)',
        }}
      >
        <span>{note}</span>
        <span>{exploded ? 'EXPLODED VIEW' : 'NORMAL VIEW'}</span>
      </div>

      <svg
        viewBox="0 0 560 330"
        style={{ width: '100%', maxHeight: '360px', margin: 'auto' }}
        role="img"
        aria-label="SafeStep AI Smart Shoe Technical Schematic"
      >
        {/* Outer Sole */}
        <path
          d="M 85 275 Q 280 288 485 272 Q 505 266 495 252 Q 445 245 310 250 Q 170 255 95 248 Q 75 255 85 275 Z"
          fill="#1f2937"
          stroke="#475569"
          strokeWidth="2"
        />

        {/* Flexible Insole */}
        <path
          d={
            exploded
              ? 'M 98 228 Q 280 238 472 225 Q 480 215 462 210 Q 285 220 105 212 Z'
              : 'M 98 250 Q 280 260 472 248 Q 480 238 462 234 Q 285 244 105 236 Z'
          }
          fill="rgba(56, 189, 248, 0.22)"
          stroke="#38bdf8"
          strokeWidth="1.5"
        />

        {/* Shoe Upper Shell */}
        <path
          d={
            exploded
              ? 'M 100 185 Q 92 105 148 92 Q 195 100 225 142 Q 335 162 465 188 Q 495 200 476 212 Q 290 218 100 205 Z'
              : 'M 100 235 Q 92 135 148 122 Q 195 130 225 172 Q 335 192 465 218 Q 495 230 476 242 Q 290 248 100 235 Z'
          }
          fill="rgba(59, 130, 246, 0.14)"
          stroke="rgba(148, 163, 184, 0.55)"
          strokeWidth="2"
          strokeDasharray={exploded ? '6 4' : undefined}
        />

        {/* Vibration rings if active */}
        {motorActive && (
          <g>
            <circle
              cx={markerCoords['vibration-motor'].x}
              cy={markerCoords['vibration-motor'].y}
              r="24"
              fill="none"
              stroke="#ef4444"
              strokeWidth="2"
              opacity="0.75"
            />
            <circle
              cx={markerCoords['vibration-motor'].x}
              cy={markerCoords['vibration-motor'].y}
              r="36"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="1.5"
              opacity="0.5"
            />
          </g>
        )}

        {/* Clickable Component Markers */}
        {HARDWARE_COMPONENTS.map((comp) => {
          const pos = markerCoords[comp.id];
          const isSelected = selectedId === comp.id;
          return (
            <g
              key={comp.id}
              onClick={() => onSelect(comp.id)}
              style={{ cursor: 'pointer' }}
            >
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isSelected ? 14 : 10}
                fill={comp.accentColor}
                fillOpacity={isSelected ? 0.95 : 0.72}
                stroke="#f8fafc"
                strokeWidth={isSelected ? 2.5 : 1.2}
              />
              <text
                x={pos.x}
                y={pos.y - 16}
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="10"
                fontWeight={isSelected ? '700' : '500'}
              >
                {comp.shortName}
              </text>
            </g>
          );
        })}
      </svg>

      <div
        style={{
          fontSize: '0.78rem',
          color: 'var(--text-secondary)',
          textAlign: 'center',
        }}
      >
        Click any component marker to inspect placement, signal flow, and electrical role.
      </div>
    </div>
  );
};
