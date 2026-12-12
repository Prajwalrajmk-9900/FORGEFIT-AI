import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles, Zap, ArrowRight, ShieldCheck } from 'lucide-react';

export default function Pricing({ onOpenTrialModal }) {
  const [isAnnual, setIsAnnual] = useState(true);

  const plans = [
    {
      name: 'PIONEER',
      tagline: 'Essential AI workout builder & form check',
      priceMonthly: 0,
      priceAnnual: 0,
      badge: '14-DAY FREE TRIAL',
      features: [
        'Basic AI Workout Generator',
        '3D Motion Form Check (10 sets / wk)',
        'Standard Macro Caloric Calculator',
        'Apple Health & Google Fit Sync',
        'Community Leaderboard Access'
      ],
      isPopular: false,
      btnText: 'Start 14-Day Trial',
      btnStyle: 'btn-glass'
    },
    {
      name: 'FORGE PRO',
      tagline: 'Full Neural Engine + Real-time Biometrics',
      priceMonthly: 29,
      priceAnnual: 23,
      badge: 'MOST POPULAR',
      features: [
        'Unlimited Neural Engine AI Workouts',
        '60 FPS Computer Vision Motion Tracking',
        'Metabolic HRV Load Balancer (Real-Time)',
        'Predictive CNS Burnout Protection',
        'Sub-Second Voice Coach Audio Cues',
        'Gram-Precision Micro & Macro Matrix',
        'Garmin, WHOOP & Oura Hardware Sync'
      ],
      isPopular: true,
      btnText: 'Claim 14-Day Free Access',
      btnStyle: 'btn-cyan'
    },
    {
      name: 'APEX FOUNDER',
      tagline: 'Dedicated AI Twin & Biomarker Ingestion',
      priceMonthly: 79,
      priceAnnual: 63,
      badge: 'ELITE ATHLETE TIER',
      features: [
        'Everything in Forge Pro',
        'Dedicated Custom AI Twin Model',
        'Blood Panel & DNA Biomarker Sync',
        '1-on-1 Human Master Coach Oversight',
        'Priority Sub-Millisecond Neural Latency',
        'Exclusive Beta Hardware Access'
      ],
      isPopular: false,
      btnText: 'Apply For Apex Access',
      btnStyle: 'btn-primary'
    }
  ];

  return (
    <section id="pricing" className="section-padding" style={{ position: 'relative' }}>
      <div className="container">
        
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div className="badge-pill badge-cyan" style={{ marginBottom: '16px' }}>
            <Zap size={14} />
            <span>TRANSPARENT VALUE ARCHITECTURE</span>
          </div>
          <h2 className="heading-section">
            INVEST IN YOUR <span className="gradient-text-cyan">HUMAN EVOLUTION</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '16px auto 0', fontSize: '1.1rem' }}>
            Cancel anytime. No lock-in contracts. 14 days 100% free on all plans.
          </p>

          {/* Billing Toggle */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            background: 'rgba(15, 17, 24, 0.8)',
            backdropFilter: 'blur(16px)',
            padding: '6px',
            borderRadius: '999px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            marginTop: '32px'
          }}>
            <button
              onClick={() => setIsAnnual(false)}
              style={{
                padding: '10px 24px',
                borderRadius: '999px',
                border: 'none',
                background: !isAnnual ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                color: !isAnnual ? '#FFF' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              style={{
                padding: '10px 24px',
                borderRadius: '999px',
                border: 'none',
                background: isAnnual ? 'var(--accent-cyan)' : 'transparent',
                color: isAnnual ? '#050508' : 'var(--text-secondary)',
                fontWeight: 800,
                fontSize: '0.88rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>Annual (Save 20%)</span>
              <Sparkles size={14} />
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', alignItems: 'stretch' }}>
          {plans.map((p, idx) => {
            const price = isAnnual ? p.priceAnnual : p.priceMonthly;
            return (
              <div
                key={idx}
                className={`glass-panel ${p.isPopular ? 'glass-panel-glow' : ''}`}
                style={{
                  padding: '40px 32px',
                  borderRadius: '28px',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  position: 'relative',
                  background: p.isPopular ? 'rgba(20, 24, 36, 0.85)' : 'var(--bg-card)',
                  transform: p.isPopular ? 'scale(1.03)' : 'none',
                  zIndex: p.isPopular ? 2 : 1
                }}
              >
                <div>
                  {/* Top Badge */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 800, color: p.isPopular ? 'var(--accent-cyan)' : 'var(--text-muted)', letterSpacing: '0.08em' }}>
                      {p.name}
                    </span>
                    {p.badge && (
                      <span className={`badge-pill ${p.isPopular ? 'badge-cyan' : ''}`} style={{ fontSize: '0.7rem' }}>
                        {p.badge}
                      </span>
                    )}
                  </div>

                  {/* Price */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                      <span style={{ fontSize: '3.2rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: '#FFF' }}>
                        ${price}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                        / month
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      {p.tagline}
                    </div>
                  </div>

                  <hr style={{ borderColor: 'rgba(255,255,255,0.08)', margin: '24px 0' }} />

                  {/* Features List */}
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '36px' }}>
                    {p.features.map((feat, fIdx) => (
                      <li key={fIdx} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: '#E2E8F0' }}>
                        <Check size={16} style={{ color: p.isPopular ? 'var(--accent-cyan)' : 'var(--accent-lime)', flexShrink: 0 }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA Button */}
                <button
                  className={`btn ${p.btnStyle}`}
                  onClick={onOpenTrialModal}
                  style={{ width: '100%', padding: '16px', fontSize: '1rem' }}
                >
                  <span>{p.btnText}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
