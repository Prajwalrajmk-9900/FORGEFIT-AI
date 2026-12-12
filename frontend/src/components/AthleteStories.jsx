import React from 'react';
import { motion } from 'framer-motion';
import { Star, ShieldCheck, TrendingUp, Trophy } from 'lucide-react';

export default function AthleteStories() {
  const testimonials = [
    {
      name: 'Marcus Vance',
      role: 'IFBB Pro & Strength Coach',
      metricGain: '+32.5 kg Squat PR in 8 Weeks',
      quote: 'ForgeFit’s 60fps computer vision form tracking caught a 3-degree hip shift on my heavy sets that 4 human coaches missed. My squat jumped instantly while knee pain went to zero.',
      rating: 5,
      tag: 'POWERLIFTING PEAK'
    },
    {
      name: 'Elena Rostova',
      role: 'Hybrid Athlete & Ironman Finisher',
      metricGain: 'VO2 Max 54 → 62',
      quote: 'The metabolic HRV load balancer is pure magic. On mornings when my autonomic nervous system is trashed, it automatically pivots my session to active aerobic recovery.',
      rating: 5,
      tag: 'HYBRID ENDURANCE'
    },
    {
      name: 'Dr. Julian Thorne',
      role: 'Neurologist & Master Powerlifter',
      metricGain: '-5.4% Bodyfat, +12% Lean Mass',
      quote: 'As a neuroscientist, the CNS readiness scoring algorithm is mathematically flawless. It accurately predicts central nervous fatigue before you even walk into the squat rack.',
      rating: 5,
      tag: 'METABOLIC SHRED'
    }
  ];

  return (
    <section className="section-padding" style={{ position: 'relative', background: 'var(--bg-surface)' }}>
      <div className="container">
        
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <div className="badge-pill badge-cyan" style={{ marginBottom: '16px' }}>
            <Trophy size={14} />
            <span>VERIFIED ATHLETIC DATA</span>
          </div>
          <h2 className="heading-section">
            ENDORSED BY <span className="gradient-text-cyan">ELITE PERFORMERS</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '16px auto 0', fontSize: '1.1rem' }}>
            Real performance metrics achieved by high-output athletes using ForgeFit’s Neural Engine.
          </p>
        </div>

        {/* Testimonials Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px' }}>
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="glass-panel glow-effect-card"
              style={{
                padding: '36px',
                borderRadius: '24px',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                position: 'relative'
              }}
            >
              <div>
                {/* Metric Badge */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  background: 'rgba(0, 255, 102, 0.1)',
                  border: '1px solid rgba(0, 255, 102, 0.25)',
                  color: 'var(--accent-lime)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  marginBottom: '20px'
                }}>
                  <TrendingUp size={14} />
                  <span>{t.metricGain}</span>
                </div>

                {/* Quote */}
                <p style={{ fontSize: '1.02rem', color: '#E2E8F0', lineHeight: 1.65, fontStyle: 'italic', marginBottom: '28px' }}>
                  "{t.quote}"
                </p>
              </div>

              {/* Author Footer */}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 800, color: '#FFF', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>{t.name}</span>
                    <ShieldCheck size={16} style={{ color: 'var(--accent-cyan)' }} />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t.role}</div>
                </div>

                {/* Stars */}
                <div style={{ display: 'flex', gap: '2px', color: '#FFB800' }}>
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill="#FFB800" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
