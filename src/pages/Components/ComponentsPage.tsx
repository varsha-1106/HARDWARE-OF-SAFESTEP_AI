import React, { useState } from 'react';
import { BatteryCharging, Cpu, ShieldAlert, Zap } from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../../data/hardwareComponents';

export const ComponentsPage: React.FC = () => {
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const categories = ['ALL', 'Sensing', 'Compute', 'Actuation', 'Power', 'Structure'];
  const visible =
    categoryFilter === 'ALL'
      ? HARDWARE_COMPONENTS
      : HARDWARE_COMPONENTS.filter((c) => c.category === categoryFilter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <div>
        <h1 className="section-heading">Hardware Component Explorer</h1>
        <p className="section-subtext">
          Detailed engineering breakdown of every sensing, compute, switching, power, and
          structural element inside the SafeStep AI smart shoe.
        </p>
      </div>

      {/* Conceptual vs Verified Circuit Disclaimer */}
      <div
        className="card-subtle"
        style={{
          borderLeft: '3px solid var(--status-warning)',
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'center',
        }}
      >
        <ShieldAlert size={20} color="#fbbf24" style={{ flexShrink: 0 }} />
        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>
            Conceptual Architecture vs. Verified PCB Schematics:
          </strong>{' '}
          Illustrations on this page explain functional signal paths and safe hardware
          partitioning. Before soldering physical prototypes, verify exact resistor
          divider values, MOSFET gate threshold ratings, flyback diode polarity, and
          Li-ion BMS datasheets.
        </div>
      </div>

      {/* Category Filter */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`btn ${categoryFilter === cat ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.42rem 0.85rem', fontSize: '0.82rem' }}
            onClick={() => setCategoryFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Component Cards */}
      <div className="grid-2">
        {visible.map((comp) => (
          <article
            key={comp.id}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                className="badge"
                style={{
                  color: comp.accentColor,
                  border: `1px solid ${comp.accentColor}`,
                  background: 'rgba(15,23,42,0.7)',
                }}
              >
                {comp.category}
              </span>
              <Cpu size={18} color={comp.accentColor} />
            </div>

            <h2 style={{ margin: 0, fontSize: '1.12rem' }}>{comp.name}</h2>

            <div style={{ fontSize: '0.86rem' }}>
              <strong>Purpose:</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>{comp.purpose}</span>
            </div>
            <div style={{ fontSize: '0.86rem' }}>
              <strong>Working Principle:</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>{comp.workingPrinciple}</span>
            </div>
            <div style={{ fontSize: '0.86rem' }}>
              <strong>Placement:</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>{comp.location}</span>
            </div>
            <div style={{ fontSize: '0.86rem' }}>
              <strong>During Walking:</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>{comp.walkingBehavior}</span>
            </div>
            <div className="card-subtle" style={{ fontSize: '0.83rem' }}>
              <strong style={{ color: '#4ade80' }}>Connection to Next Component:</strong>{' '}
              {comp.connectionToNext}
            </div>
          </article>
        ))}
      </div>

      {/* Dedicated Motor Driver & Power Distribution Explanations */}
      <div className="grid-2">
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Zap size={20} color="#f59e0b" />
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              Why a Separate Motor Driver Is Mandatory
            </h2>
          </div>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            The vibration motor must <strong>never</strong> be wired directly to an ESP32
            GPIO pin:
          </p>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            <li>
              <strong>Current Limits:</strong> ESP32 GPIO pins safely source/sink only
              ~12–20 mA (40 mA absolute peak), whereas an ERM coin motor draws ~80–150 mA
              at startup.
            </li>
            <li>
              <strong>Inductive Flyback Spikes:</strong> Switching a motor coil generates
              reverse voltage spikes that can permanently damage ESP32 silicon without a
              flyback diode across the motor.
            </li>
            <li>
              <strong>Isolated Switching Stage:</strong> A logic-level N-channel MOSFET (or
              NPN transistor with base resistor) lets a tiny 3.3 V GPIO signal safely
              switch battery current to the motor.
            </li>
          </ul>
          <div className="card-subtle" style={{ fontSize: '0.82rem', color: '#fbbf24' }}>
            Conceptual Path: ESP32 GPIO → Gate Resistor → Logic-Level MOSFET → Vibration
            Motor (+ Flyback Diode across motor terminals)
          </div>
        </section>

        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BatteryCharging size={20} color="#22c55e" />
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              Battery &amp; Power Distribution Concept
            </h2>
          </div>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            A 3.7 V Li-ion/Li-Po cell sits inside a cushioned rear-collar compartment away
            from plantar impact:
          </p>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            <li>
              <strong>BMS Protection Board:</strong> Guards against over-charging, deep
              discharge, and short circuits.
            </li>
            <li>
              <strong>Clean 3.3 V Logic Rail:</strong> Low-dropout/buck regulator powers the
              ESP32, FSR voltage dividers, and MPU6050 I2C sensor cleanly.
            </li>
            <li>
              <strong>Separated Actuator Rail:</strong> Haptic motor current is drawn via
              the MOSFET driver with decoupling capacitors so motor bursts do not cause
              ESP32 brownout resets.
            </li>
          </ul>
        </section>
      </div>

      {/* Hardware Specification Table */}
      <section className="card" style={{ overflowX: 'auto' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>
          Complete Hardware Specification Summary
        </h2>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.85rem',
            minWidth: '640px',
          }}
        >
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)', textAlign: 'left' }}>
              <th style={{ padding: '0.65rem 0.5rem' }}>Component</th>
              <th style={{ padding: '0.65rem 0.5rem' }}>Category</th>
              <th style={{ padding: '0.65rem 0.5rem' }}>Voltage</th>
              <th style={{ padding: '0.65rem 0.5rem' }}>Interface</th>
              <th style={{ padding: '0.65rem 0.5rem' }}>Placement Note</th>
            </tr>
          </thead>
          <tbody>
            {HARDWARE_COMPONENTS.map((c) => (
              <tr
                key={c.id}
                style={{ borderBottom: '1px solid rgba(148,163,184,0.08)' }}
              >
                <td style={{ padding: '0.6rem 0.5rem', fontWeight: 600 }}>{c.name}</td>
                <td style={{ padding: '0.6rem 0.5rem', color: c.accentColor }}>{c.category}</td>
                <td style={{ padding: '0.6rem 0.5rem', color: 'var(--text-secondary)' }}>
                  {c.specs.operatingVoltage}
                </td>
                <td style={{ padding: '0.6rem 0.5rem', color: 'var(--text-secondary)' }}>
                  {c.specs.interfaceType}
                </td>
                <td style={{ padding: '0.6rem 0.5rem', color: 'var(--text-secondary)' }}>
                  {c.specs.placementNote}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
