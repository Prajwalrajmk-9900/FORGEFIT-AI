import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, CheckCircle2, ShieldCheck, Heart } from 'lucide-react';

export default function Footer({ onOpenTrialModal }) {
  const [subscribed, setSubscribed] = useState(false);
  const [newsEmail, setNewsEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsEmail) return;
    setSubscribed(true);
  };

  return (
    <footer style={{ position: 'relative', background: '#030406', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '100px', paddingBottom: '48px', overflow: 'hidden' }}>
      
      {/* Background Glow */}
      <div className="ambient-blur-container">
        <div className="ambient-orb ambient-orb-1" style={{ top: 'auto', bottom: '-200px', left: '30%', opacity: 0.2 }} />
      </div>

      <div className="container">
        
        {/* Top High-Impact Callout Banner */}
        <div className="glass-panel glass-panel-glow" style={{ padding: '60px 48px', borderRadius: '32px', textAlign: 'center', marginBottom: '80px', background: 'linear-gradient(135deg, rgba(15,17,24,0.9), rgba(5,5,8,0.95))' }}>
          <div className="badge-pill badge-cyan" style={{ marginBottom: '20px' }}>
            <Zap size={14} />
            <span>NO BASELINE. ZERO COMPROMISE.</span>
          </div>

          <h2 className="heading-section" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.8rem)', marginBottom: '20px' }}>
            FORGE YOUR ULTIMATE <br />
            <span className="gradient-text-cyan">HUMAN POTENTIAL</span>
          </h2>

          <p style={{ color: 'var(--text-secondary)', maxWidth: '580px', margin: '0 auto 36px', fontSize: '1.1rem' }}>
            Join 150,000+ high-output athletes leveraging sub-second neural biometrics to reach peak strength and endurance.
          </p>

          <button className="btn btn-cyan" onClick={onOpenTrialModal} style={{ padding: '16px 40px', fontSize: '1.1rem' }}>
            <span>Ignite Your 14-Day Free Trial</span>
            <ArrowRight size={18} />
          </button>
        </div>

        {/* Links Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '40px', marginBottom: '64px' }}>
          
          {/* Brand Info Column */}
          <div style={{ gridColumn: 'span 4' }}>
            <a href="#" className="nav-brand" style={{ marginBottom: '20px' }}>
              <div className="nav-logo-icon">
                <Zap size={20} className="text-cyan" />
              </div>
              <span className="nav-brand-text" style={{ fontSize: '1.4rem' }}>
                FORGE<span style={{ color: 'var(--accent-cyan)' }}>FIT</span>
              </span>
            </a>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '24px' }}>
              The AI-powered personal fitness platform engineered for high-performance athletes. Combining computer vision, HRV load balancing, and neural workout synthesis.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: 'var(--accent-lime)' }}>
              <div className="status-dot-pulse" />
              <span>FORGE NEURAL NODES 100% OPERATIONAL (12ms)</span>
            </div>
          </div>

          {/* Nav Column 1: Platform */}
          <div style={{ gridColumn: 'span 2' }}>
            <h4 style={{ color: '#FFF', fontSize: '0.9rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '18px' }}>
              Platform
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
              <li><a href="#hud" className="nav-link">Telemetry HUD</a></li>
              <li><a href="#vision" className="nav-link">Computer Vision</a></li>
              <li><a href="#neural-engine" className="nav-link">Neural Engine</a></li>
              <li><a href="#pricing" className="nav-link">Pro Pricing</a></li>
            </ul>
          </div>

          {/* Nav Column 2: Science */}
          <div style={{ gridColumn: 'span 2' }}>
            <h4 style={{ color: '#FFF', fontSize: '0.9rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '18px' }}>
              Architecture
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
              <li><a href="#" className="nav-link">Biometric Papers</a></li>
              <li><a href="#" className="nav-link">HRV Algorithm</a></li>
              <li><a href="#" className="nav-link">WebGPU Neural Net</a></li>
              <li><a href="#" className="nav-link">Security & Privacy</a></li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div style={{ gridColumn: 'span 4' }}>
            <h4 style={{ color: '#FFF', fontSize: '0.9rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '18px' }}>
              Subscribe to Neural Research
            </h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '16px' }}>
              Get weekly breakdowns on human athletic performance, CNS load balancing, and AI bio-hacks.
            </p>

            {subscribed ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-lime)', fontSize: '0.85rem', fontWeight: 700 }}>
                <CheckCircle2 size={16} />
                <span>Subscribed! You’re on the VIP bio-feed.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="email"
                  required
                  placeholder="athlete@domain.com"
                  value={newsEmail}
                  onChange={(e) => setNewsEmail(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '12px 16px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#FFF',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                />
                <button className="btn btn-cyan" type="submit" style={{ padding: '12px 18px', fontSize: '0.85rem' }}>
                  <span>Join</span>
                </button>
              </form>
            )}
          </div>

        </div>

        {/* Bottom Copyright Bar */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <div>
            © {new Date().getFullYear()} ForgeFit AI Inc. Inspired by Apple, Nike, Ather Energy & Ultraviolette design standards.
          </div>

          <div style={{ display: 'flex', gap: '20px' }}>
            <a href="#" className="nav-link" style={{ fontSize: '0.8rem' }}>Privacy Policy</a>
            <a href="#" className="nav-link" style={{ fontSize: '0.8rem' }}>Terms of Service</a>
            <a href="#" className="nav-link" style={{ fontSize: '0.8rem' }}>Security Protocol</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
