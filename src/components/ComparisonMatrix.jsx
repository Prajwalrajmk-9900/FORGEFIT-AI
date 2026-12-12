import React from 'react';
import { Check, X, Minus, Sparkles, ShieldAlert } from 'lucide-react';

export default function ComparisonMatrix() {
  const comparisonData = [
    {
      feature: 'Real-Time Biometric Recalibration',
      forge: 'Sub-second via Neural Engine',
      generic: 'Static PDF / Fixed presets',
      trainer: 'Manual check once a month',
      forgeIcon: true, genericIcon: false, trainerIcon: 'partial'
    },
    {
      feature: '60 FPS Motion & Bar Velocity Tracking',
      forge: 'Sub-millimeter camera AI',
      generic: 'No motion analysis',
      trainer: 'Subjective human eyesight',
      forgeIcon: true, genericIcon: false, trainerIcon: 'partial'
    },
    {
      feature: 'Predictive CNS Burnout Protection',
      forge: '48h Predictive HRV AI',
      generic: 'None (Overtraining common)',
      trainer: 'Relies on verbal feedback',
      forgeIcon: true, genericIcon: false, trainerIcon: 'partial'
    },
    {
      feature: 'Gram-Precision Macro Synthesis',
      forge: 'Calculates live caloric burn',
      generic: 'Fixed MyFitnessPal targets',
      trainer: 'Rough estimations',
      forgeIcon: true, genericIcon: false, trainerIcon: 'partial'
    },
    {
      feature: 'Instant Adaptive Workout Adjustments',
      forge: 'Recalibrates set-by-set',
      generic: 'Fixed sets/reps',
      trainer: 'Manual between sessions',
      forgeIcon: true, genericIcon: false, trainerIcon: 'partial'
    },
    {
      feature: 'Annual Financial Commitment',
      forge: '$29 / month ($348 / yr)',
      generic: '$10 / month ($120 / yr)',
      trainer: '$150 / hr ($7,200+ / yr)',
      isPrice: true
    }
  ];

  return (
    <section id="comparison" className="section-padding" style={{ position: 'relative', background: 'var(--bg-surface)' }}>
      <div className="container">
        
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <div className="badge-pill badge-cyan" style={{ marginBottom: '16px' }}>
            <Sparkles size={14} />
            <span>THE UNFAIR ATHLETIC ADVANTAGE</span>
          </div>
          <h2 className="heading-section">
            FORGEFIT vs <span className="gradient-text-cyan">TRADITIONAL METHODS</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '16px auto 0', fontSize: '1.1rem' }}>
            Why top athletes are replacing expensive personal trainers and static fitness apps with ForgeFit.
          </p>
        </div>

        {/* Comparison Table Card */}
        <div className="glass-panel glass-panel-glow" style={{ borderRadius: '32px', overflow: 'hidden', padding: '0' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '760px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(5, 5, 8, 0.6)' }}>
                  <th style={{ padding: '28px 32px', fontSize: '1.1rem', fontWeight: 800, color: '#FFF', width: '36%' }}>
                    Subsystem Feature
                  </th>
                  <th style={{ padding: '28px 24px', fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-cyan)', background: 'rgba(0, 240, 255, 0.06)', width: '28%' }}>
                    FORGEFIT NEURAL AI
                  </th>
                  <th style={{ padding: '28px 24px', fontSize: '1rem', fontWeight: 700, color: 'var(--text-secondary)', width: '18%' }}>
                    Generic Fit Apps
                  </th>
                  <th style={{ padding: '28px 24px', fontSize: '1rem', fontWeight: 700, color: 'var(--text-secondary)', width: '18%' }}>
                    Personal Trainer
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((row, idx) => (
                  <tr
                    key={idx}
                    style={{
                      borderBottom: idx === comparisonData.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.05)',
                      transition: 'background 0.2s ease'
                    }}
                  >
                    <td style={{ padding: '20px 32px', fontWeight: 700, color: '#FFF', fontSize: '0.95rem' }}>
                      {row.feature}
                    </td>

                    {/* ForgeFit Cell */}
                    <td style={{ padding: '20px 24px', background: 'rgba(0, 240, 255, 0.03)', fontWeight: 700, color: '#FFF', fontSize: '0.95rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {!row.isPrice && <Check size={18} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />}
                        <span>{row.forge}</span>
                      </div>
                    </td>

                    {/* Generic Apps Cell */}
                    <td style={{ padding: '20px 24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {!row.isPrice && <X size={16} style={{ color: 'rgba(255,255,255,0.3)', flexShrink: 0 }} />}
                        <span>{row.generic}</span>
                      </div>
                    </td>

                    {/* Personal Trainer Cell */}
                    <td style={{ padding: '20px 24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {!row.isPrice && <Minus size={16} style={{ color: 'rgba(255,255,255,0.4)', flexShrink: 0 }} />}
                        <span>{row.trainer}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </section>
  );
}
