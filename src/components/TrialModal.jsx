import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, CheckCircle2, ArrowRight, Zap, Cpu, ShieldCheck } from 'lucide-react';

export default function TrialModal({ isOpen, onClose }) {
  const [step, setStep] = useState('input'); // 'input' | 'success'
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('hypertrophy');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    setStep('success');
  };

  const handleReset = () => {
    setStep('input');
    setEmail('');
    setName('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justify: 'center',
        padding: '24px',
        background: 'rgba(5, 5, 8, 0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)'
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="glass-panel glass-panel-glow"
          style={{
            width: '100%',
            maxWidth: '540px',
            borderRadius: '28px',
            padding: '36px',
            position: 'relative',
            background: 'var(--bg-surface)'
          }}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'var(--text-secondary)',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justify: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>

          {step === 'input' ? (
            <div>
              <div className="badge-pill badge-cyan" style={{ marginBottom: '16px' }}>
                <Sparkles size={14} />
                <span>INSTANT 14-DAY PRO ACCESS</span>
              </div>

              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#FFF', marginBottom: '8px', textTransform: 'uppercase' }}>
                IGNITE YOUR <span className="gradient-text-cyan">NEURAL TRIAL</span>
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '28px' }}>
                No credit card required. Gain instant access to 60 FPS motion tracking & real-time HRV load balancing.
              </p>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex Mercer"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#FFF',
                      fontSize: '0.95rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                    Work / Personal Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="alex@athlete.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#FFF',
                      fontSize: '0.95rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                    Primary Training Focus
                  </label>
                  <select
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      borderRadius: '12px',
                      background: 'rgba(15, 17, 24, 0.95)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#FFF',
                      fontSize: '0.95rem',
                      outline: 'none'
                    }}
                  >
                    <option value="hypertrophy">Maximum Muscle Hypertrophy</option>
                    <option value="power">Powerlifting & Explosive Velocity</option>
                    <option value="hybrid">Hybrid Athlete & VO2 Max</option>
                    <option value="shred">Metabolic Density & Fat Loss</option>
                  </select>
                </div>

                <button className="btn btn-cyan" type="submit" style={{ marginTop: '12px', padding: '16px', fontSize: '1rem' }}>
                  <span>Launch Free Trial</span>
                  <ArrowRight size={18} />
                </button>
              </form>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(0, 255, 102, 0.15)', border: '1.5px solid var(--accent-lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: 'var(--accent-lime)' }}>
                <CheckCircle2 size={36} />
              </div>

              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#FFF', marginBottom: '8px' }}>
                NEURAL CORE <span className="gradient-text-lime">ACTIVATED</span>
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '24px' }}>
                Welcome aboard, <strong>{name || 'Athlete'}</strong>! We’ve sent your secret access key to <strong>{email}</strong>.
              </p>

              <div style={{ background: '#040508', padding: '18px', borderRadius: '14px', border: '1px solid rgba(0, 240, 255, 0.3)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--accent-cyan)', marginBottom: '28px' }}>
                ACCESS KEY: FORGE-PRO-9948-KEY-PASS
              </div>

              <button className="btn btn-primary" onClick={handleReset} style={{ width: '100%', padding: '14px' }}>
                Close & Explore Platform
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
