import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Dumbbell, Shield, Flame, Activity, ChevronRight, CheckCircle2, Zap } from 'lucide-react';

export default function WorkoutPlannerPreview() {
  const [selectedRoutine, setSelectedRoutine] = useState('alpha');

  const routines = [
    {
      id: 'alpha',
      name: 'ALPHA STRENGTH 5×5',
      category: 'Hypertrophy & Max Mechanical Tension',
      intensity: 'RPE 9.0 Peak',
      hypertrophyYield: '98%',
      cnsStrain: 'High (180s Rest)',
      muscles: ['Chest (Pectoralis Major)', 'Lats & Rhomboids', 'Quads & Gluteus Max', 'Deltoids'],
      schedule: '4 Days / Week • 55 Mins'
    },
    {
      id: 'hybrid',
      name: 'HYBRID ATHLETE PROTOCOL',
      category: 'Metabolic VO2 + Explosive Power',
      intensity: 'RPE 8.5 Velocity',
      hypertrophyYield: '88%',
      cnsStrain: 'Moderate (90s Rest)',
      muscles: ['Posterior Chain', 'Cardiovascular System', 'Core Stabilizers', 'Hamstrings'],
      schedule: '5 Days / Week • 45 Mins'
    },
    {
      id: 'shred',
      name: 'METABOLIC VASCULAR SHRED',
      category: 'Glycogen Depletion & Muscle Density',
      intensity: 'RPE 8.0 High Volume',
      hypertrophyYield: '92%',
      cnsStrain: 'Low-Moderate (45s Rest)',
      muscles: ['Full Body Compound', 'Delts & Arms', 'Calves & Core'],
      schedule: '6 Days / Week • 40 Mins'
    }
  ];

  const current = routines.find(r => r.id === selectedRoutine);

  return (
    <section className="section-padding" style={{ position: 'relative' }}>
      <div className="container">
        
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <div className="badge-pill badge-cyan" style={{ marginBottom: '16px' }}>
            <Dumbbell size={14} />
            <span>NEURAL ROUTINE ARCHITECTURE</span>
          </div>
          <h2 className="heading-section">
            PREVIEW AI <span className="gradient-text-cyan">WORKOUT PROTOCOLS</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '620px', margin: '16px auto 0', fontSize: '1.1rem' }}>
            Every routine is dynamically compiled based on your unique biometric baseline and skeletal leverage.
          </p>
        </div>

        {/* Interactive Routine Selector & Details Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '28px' }}>
          
          {/* Left: Routine List Buttons */}
          <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {routines.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedRoutine(r.id)}
                className="glass-panel"
                style={{
                  padding: '24px',
                  borderRadius: '20px',
                  border: selectedRoutine === r.id ? '1.5px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
                  background: selectedRoutine === r.id ? 'rgba(0, 240, 255, 0.08)' : 'rgba(15, 17, 24, 0.6)',
                  color: '#FFF',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.25s ease'
                }}
              >
                <div style={{ fontSize: '0.75rem', color: selectedRoutine === r.id ? 'var(--accent-cyan)' : 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.05em' }}>
                  {r.schedule}
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '4px' }}>
                  {r.name}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {r.category}
                </div>
              </button>
            ))}
          </div>

          {/* Right: Detailed Protocol Readout */}
          <div className="glass-panel glass-panel-glow" style={{ gridColumn: 'span 8', padding: '36px', borderRadius: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '16px' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 700, letterSpacing: '0.05em' }}>
                    PROTOCOL INSIGHTS
                  </span>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#FFF', marginTop: '2px' }}>
                    {current.name}
                  </h3>
                </div>
                <div className="badge-pill badge-cyan" style={{ fontSize: '0.8rem' }}>
                  {current.intensity}
                </div>
              </div>

              {/* Protocol Spec Indicators */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '28px' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px 20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Expected Hypertrophic Index</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-lime)', marginTop: '4px' }}>
                    {current.hypertrophyYield}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Versus 62% on standard split</div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px 20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>CNS Load Profile</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FFF', marginTop: '4px' }}>
                    {current.cnsStrain}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Auto-regulated by HRV feedback</div>
                </div>
              </div>

              {/* Target Muscle Groups */}
              <div>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
                  Targeted Anatomical Muscle Groups
                </h4>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {current.muscles.map((m, idx) => (
                    <div key={idx} style={{ padding: '8px 16px', background: 'rgba(0, 240, 255, 0.08)', borderRadius: '10px', border: '1px solid rgba(0, 240, 255, 0.2)', color: 'var(--accent-cyan)', fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle2 size={14} />
                      <span>{m}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Note */}
            <div style={{ marginTop: '32px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                ⚡ Auto-adjusts set weights every 7 days based on bar velocity trends.
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                Load Protocol in App <ChevronRight size={14} />
              </span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
