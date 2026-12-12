import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Activity, ShieldCheck, Cpu, ArrowUpRight, CheckCircle2, Zap, ZapOff } from 'lucide-react';

export default function NeuralEngineFeatures() {
  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }
    })
  };

  return (
    <section id="vision" className="section-padding" style={{ position: 'relative' }}>
      <div className="container">
        
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <div className="badge-pill badge-cyan" style={{ marginBottom: '16px' }}>
            <Cpu size={14} />
            <span>ATHER & ULTRAVIOLETTE INSPIRED ARCHITECTURE</span>
          </div>
          <h2 className="heading-section">
            ENGINEERED LIKE AN <span className="gradient-text-cyan">ELECTRIC HYPERCAR</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '660px', margin: '16px auto 0', fontSize: '1.15rem' }}>
            Four neural subsystems working in parallel to deliver sub-millimeter precision, zero lag, and instant bio-recalibration.
          </p>
        </div>

        {/* Feature Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '28px' }}>
          
          {/* Card 1: 60 FPS Computer Vision Motion Tracking (Large Feature Card with 3D Telemetry Render) */}
          <motion.div
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={cardVariants}
            className="glass-panel glass-panel-glow"
            style={{ gridColumn: 'span 7', padding: '0', overflow: 'hidden', borderRadius: '28px', display: 'flex', flexDirection: 'column' }}
          >
            <div style={{ padding: '36px 36px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-cyan)', marginBottom: '12px' }}>
                <Eye size={22} />
                <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>NEURAL COMPUTER VISION</span>
              </div>
              <h3 className="heading-card" style={{ fontSize: '1.8rem', color: '#FFF', marginBottom: '12px' }}>
                60 FPS Kinematic Form Analysis
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6, maxWidth: '540px' }}>
                No external wearable sensors required. Using onboard neural processing, ForgeFit maps 34 skeletal landmarks to calculate bar speed, joint angles, and mechanical momentum in real-time.
              </p>
            </div>

            {/* Interactive Image Frame */}
            <div style={{ position: 'relative', marginTop: 'auto', height: '280px', width: '100%', overflow: 'hidden' }}>
              <img
                src="/assets/telemetry_3d.jpg"
                alt="ForgeFit 3D Kinematic Telemetry"
                style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.9) contrast(1.1)' }}
              />
              <div style={{
                position: 'absolute',
                bottom: '20px',
                left: '20px',
                right: '20px',
                background: 'rgba(10, 11, 16, 0.85)',
                backdropFilter: 'blur(16px)',
                padding: '14px 20px',
                borderRadius: '16px',
                border: '1px solid rgba(0, 240, 255, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justify: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="status-dot-pulse" />
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#FFF' }}>34 JOINT NODES LOCKED • 0.84m/s BAR VELOCITY</span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent-lime)', fontWeight: 700 }}>100% FORM ACCURACY</span>
              </div>
            </div>
          </motion.div>

          {/* Card 2: Metabolic HRV Load Balancer */}
          <motion.div
            custom={1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={cardVariants}
            className="glass-panel glow-effect-card"
            style={{ gridColumn: 'span 5', padding: '36px', borderRadius: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-lime)', marginBottom: '12px' }}>
                <Activity size={22} />
                <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>AUTONOMIC FEEDBACK</span>
              </div>
              <h3 className="heading-card" style={{ fontSize: '1.6rem', color: '#FFF', marginBottom: '12px' }}>
                Metabolic HRV Load Balancer
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem', lineHeight: 1.6 }}>
                Ingests live Heart Rate Variability (HRV) from your Apple Watch, Garmin, or WHOOP. If your autonomic nervous system shows fatigue mid-workout, ForgeFit dynamically drops set intensity to prevent injury.
              </p>
            </div>

            <div style={{ marginTop: '32px', background: 'rgba(0, 255, 102, 0.04)', padding: '20px', borderRadius: '18px', border: '1px solid rgba(0, 255, 102, 0.15)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--accent-lime)', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '8px' }}>
                LIVE HRV TELEMETRY LOOP
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#FFF' }}>68 ms <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>HRV Score</span></div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Parasympathetic Dominance</div>
                </div>
                <div style={{ padding: '6px 12px', background: 'rgba(0, 255, 102, 0.15)', borderRadius: '8px', color: 'var(--accent-lime)', fontSize: '0.75rem', fontWeight: 700 }}>
                  +5% Weight Lift Granted
                </div>
              </div>
            </div>
          </motion.div>

          {/* Card 3: Neural CNS Recovery Engine */}
          <motion.div
            custom={2}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={cardVariants}
            className="glass-panel glow-effect-card"
            style={{ gridColumn: 'span 5', padding: '36px', borderRadius: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-violet)', marginBottom: '12px' }}>
                <ShieldCheck size={22} />
                <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>PREDICTIVE INJURY PROTECTION</span>
              </div>
              <h3 className="heading-card" style={{ fontSize: '1.6rem', color: '#FFF', marginBottom: '12px' }}>
                Neural CNS Fatigue Predictor
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem', lineHeight: 1.6 }}>
                Analyzes cumulative systemic strain across 14-day rolling windows. Predicts central nervous system burnout 48 hours before it happens.
              </p>
            </div>

            <div style={{ marginTop: '32px', display: 'flex', gap: '12px' }}>
              <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Overtraining Risk</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-lime)' }}>1.2% Low</div>
              </div>
              <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Deload Recommendation</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#FFF' }}>In 18 Days</div>
              </div>
            </div>
          </motion.div>

          {/* Card 4: Micro-Precision AI Macro Matrix (Large Card) */}
          <motion.div
            custom={3}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={cardVariants}
            className="glass-panel glow-effect-card"
            style={{ gridColumn: 'span 7', padding: '36px', borderRadius: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-cyan)', marginBottom: '12px' }}>
                <Zap size={22} />
                <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>DYNAMIC METABOLISM</span>
              </div>
              <h3 className="heading-card" style={{ fontSize: '1.8rem', color: '#FFF', marginBottom: '12px' }}>
                Gram-Precision Macro Synthesis
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6, maxWidth: '580px' }}>
                Static calorie counters fail because your daily burn changes every minute. ForgeFit recalculates target glycogen replenishment based on total mechanical energy expended during your session.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '32px' }}>
              <div style={{ background: 'rgba(0, 240, 255, 0.05)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(0, 240, 255, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>POST-WORKOUT GLYCOGEN</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFF', marginTop: '4px' }}>+48g <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Fast Carbs</span></div>
              </div>
              <div style={{ background: 'rgba(138, 43, 226, 0.05)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(138, 43, 226, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-violet)' }}>LEUCINE SYNTHESIS TRIGGER</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFF', marginTop: '4px' }}>3.8g <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Target</span></div>
              </div>
              <div style={{ background: 'rgba(0, 255, 102, 0.05)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(0, 255, 102, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-lime)' }}>HYDRATION ELECTROMAGNETIC</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFF', marginTop: '4px' }}>850 ml <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>+ Electrolytes</span></div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
