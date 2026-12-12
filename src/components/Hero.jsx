import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Activity, Flame, Moon, Zap } from 'lucide-react';
import heroAthleteImg from '../assets/hero-athlete.jpg';
import workoutStrengthImg from '../assets/workout-strength.jpg';
import mealProteinImg from '../assets/meal-protein.jpg';
import { TripleMetricRings } from './dashboard/MetricRings';

const bentoReveal = {
  hidden: { opacity: 0, y: 28 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      delay: i * 0.1,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

const LIVE_TELEMETRY_PILLS = [
  'ADAPTIVE MACROS • REAL-TIME',
  'PROGRESSIVE OVERLOAD • AI CALIBRATED',
  'RECOVERY SCORE • 94%',
];

export default function Hero({ theme = 'dark', onStartAssessment, onOpenDashboard }) {
  const heroRef = useRef(null);
  const trainingCardRef = useRef(null);
  const nutritionCardRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const { scrollYProgress: trainingScroll } = useScroll({
    target: trainingCardRef,
    offset: ['start end', 'end start'],
  });

  const { scrollYProgress: nutritionScroll } = useScroll({
    target: nutritionCardRef,
    offset: ['start end', 'end start'],
  });

  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const heroImageY = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const telemetryY = useTransform(scrollYProgress, [0, 1], [0, -32]);
  const telemetryOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);

  const trainingImageScale = useTransform(trainingScroll, [0, 1], [1.08, 1]);
  const trainingImageY = useTransform(trainingScroll, [0, 1], [-16, 16]);
  const nutritionImageScale = useTransform(nutritionScroll, [0, 1], [1.08, 1]);
  const nutritionImageY = useTransform(nutritionScroll, [0, 1], [-16, 16]);

  const isDark = theme === 'dark';

  return (
    <div style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Full-Bleed Split Editorial Hero (min-h-screen) */}
      <section
        ref={heroRef}
        style={{
          position: 'relative',
          width: '100%',
          minHeight: 'calc(100vh - 72px)',
          display: 'flex',
          alignItems: 'center',
          background: 'var(--bg-primary)',
          overflow: 'hidden',
          borderBottom: '1px solid var(--border-subtle)',
          paddingTop: '48px',
          paddingBottom: '108px',
          transition: 'background-color 0.25s ease',
        }}
      >
        {/* Right 50% Edge-to-Edge Studio Athlete Photography */}
        <div className="hero-right-media">
          <motion.img
            src={heroAthleteImg}
            alt="Athlete training in high-contrast studio"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 20%',
              filter: isDark ? 'contrast(1.25) brightness(1.04)' : 'contrast(1.08) brightness(1.02)',
              scale: heroImageScale,
              y: heroImageY,
              willChange: 'transform',
            }}
          />
          {/* Left-edge blend into canvas */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: isDark
                ? 'linear-gradient(to right, #000000 0%, rgba(0, 0, 0, 0.4) 38%, rgba(0, 0, 0, 0) 100%)'
                : 'linear-gradient(to right, #FFFFFF 0%, rgba(255, 255, 255, 0.72) 40%, rgba(255, 255, 255, 0.08) 100%)',
            }}
          />
        </div>

        {/* Left 55% Display Headline Block (Full-Bleed Padding) */}
        <div className="full-bleed-pad" style={{ position: 'relative', zIndex: 3 }}>
          <motion.div
            className="hero-left-col"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className="label-kicker"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 14px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '9999px',
                marginBottom: '28px',
                color: 'var(--accent-emerald-text)',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#00E676',
                }}
              />
              <span>ADAPTIVE BIOMETRIC TRAINING</span>
            </div>

            <h1
              style={{
                fontSize: 'clamp(3.25rem, 6.4vw, 6rem)',
                fontWeight: 900,
                lineHeight: 0.95,
                letterSpacing: '-0.045em',
                color: 'var(--text-primary)',
                marginBottom: '24px',
              }}
            >
              TRAIN WITH
              <br />
              SURGICAL
              <br />
              PRECISION.
            </h1>

            <p
              style={{
                fontSize: 'clamp(1rem, 1.25vw, 1.18rem)',
                color: 'var(--text-secondary)',
                maxWidth: '540px',
                marginBottom: '38px',
                lineHeight: 1.6,
              }}
            >
              Daily recovery calibration, progressive strength blocks, and macro-timed
              ForgeFuel nutrition—synthesized into one distraction-free performance OS.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <button
                onClick={onStartAssessment}
                className="btn btn-emerald"
                style={{ padding: '16px 30px', fontSize: '0.96rem' }}
              >
                <span>Start 3-Step Assessment</span>
                <ArrowRight size={17} />
              </button>

              <button
                onClick={onOpenDashboard}
                className="btn btn-outline"
                style={{
                  padding: '16px 28px',
                  fontSize: '0.96rem',
                }}
              >
                <span>Preview Dashboard</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Floating Live Telemetry Strip (bottom-8) */}
        <motion.div
          className="full-bleed-pad"
          style={{
            position: 'absolute',
            bottom: '32px',
            left: 0,
            right: 0,
            zIndex: 4,
            y: telemetryY,
            opacity: telemetryOpacity,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            {LIVE_TELEMETRY_PILLS.map((pill, idx) => (
              <div
                key={pill}
                className="font-mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 14px',
                  borderRadius: '9999px',
                  background: isDark ? 'rgba(18, 18, 18, 0.88)' : 'rgba(245, 245, 247, 0.92)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  color: idx === 2 ? 'var(--accent-emerald-text)' : 'var(--text-primary)',
                }}
              >
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#00E676',
                  }}
                />
                <span>{pill}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Bento Architecture Showcase with Staggered whileInView Reveals */}
      <section id="overview" style={{ padding: '96px 0' }}>
        <div className="full-bleed-pad">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '20px',
              marginBottom: '36px',
            }}
          >
            <div>
              <div className="label-kicker" style={{ marginBottom: '10px' }}>
                PERFORMANCE ARCHITECTURE
              </div>
              <h2 className="heading-section">Built for signal. Zero clutter.</h2>
            </div>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '420px', fontSize: '0.95rem' }}>
              Every metric, set, and meal lives in a high-contrast Bento system designed for
              instant legibility before, during, and after training.
            </p>
          </motion.div>

          <div className="bento-grid-12">
            {/* Bento 1: WHOOP-style SVG Rings */}
            <motion.div
              custom={0}
              variants={bentoReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="bento-card bento-span-5-md-12"
              style={{
                gridColumn: 'span 5',
                padding: '32px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '28px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span className="label-kicker">READINESS OVERVIEW</span>
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: '6px' }}>
                    Daily Biometric Rings
                  </h3>
                </div>
                <Activity size={20} style={{ color: 'var(--accent-emerald-text)' }} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '28px', flexWrap: 'wrap' }}>
                <TripleMetricRings recovery={92} strain={14.8} sleep={88} size={156} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Zap size={14} style={{ color: 'var(--accent-emerald-text)' }} /> Recovery
                    </span>
                    <span className="font-mono" style={{ color: 'var(--accent-emerald-text)', fontWeight: 700 }}>92%</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Flame size={14} style={{ color: 'var(--text-primary)' }} /> Day Strain
                    </span>
                    <span className="font-mono" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>14.8</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Moon size={14} style={{ color: 'var(--text-muted)' }} /> Sleep Perf
                    </span>
                    <span className="font-mono" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>88%</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Bento 2: Workout Photography Card with Scroll-Linked Parallax */}
            <motion.div
              ref={trainingCardRef}
              id="training"
              custom={1}
              variants={bentoReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="bento-card bento-span-7-md-12"
              style={{
                gridColumn: 'span 7',
                position: 'relative',
                overflow: 'hidden',
                minHeight: '300px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: '32px',
              }}
            >
              <motion.img
                src={workoutStrengthImg}
                alt="Minimalist matte black strength equipment"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: 'contrast(1.1) brightness(0.65)',
                  scale: trainingImageScale,
                  y: trainingImageY,
                  willChange: 'transform',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(18,18,18,0.15) 0%, rgba(18,18,18,0.92) 100%)',
                }}
              />
              <div style={{ position: 'relative', zIndex: 2, color: '#FFFFFF' }}>
                <span className="label-kicker" style={{ color: '#00E676' }}>HYPERTROPHY & STRENGTH</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '6px', marginBottom: '8px' }}>
                  Auto-Regulated Training Splits
                </h3>
                <p style={{ color: '#D4D4D8', fontSize: '0.92rem', maxWidth: '460px' }}>
                  Sets, reps, and RPE targets adapt automatically to your morning HRV and
                  sleep debt.
                </p>
              </div>
            </motion.div>

            {/* Bento 3: Meal Photography Card with Scroll-Linked Parallax */}
            <motion.div
              ref={nutritionCardRef}
              id="nutrition"
              custom={2}
              variants={bentoReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="bento-card bento-span-7-md-12"
              style={{
                gridColumn: 'span 7',
                position: 'relative',
                overflow: 'hidden',
                minHeight: '280px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: '32px',
              }}
            >
              <motion.img
                src={mealProteinImg}
                alt="High-protein athletic recovery meal"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: 'contrast(1.1) brightness(0.65)',
                  scale: nutritionImageScale,
                  y: nutritionImageY,
                  willChange: 'transform',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(18,18,18,0.15) 0%, rgba(18,18,18,0.92) 100%)',
                }}
              />
              <div style={{ position: 'relative', zIndex: 2, color: '#FFFFFF' }}>
                <span className="label-kicker" style={{ color: '#00E676' }}>FORGEFUEL • MACRO ENGINE</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '6px', marginBottom: '8px' }}>
                  Precision Daily Fueling
                </h3>
                <p style={{ color: '#D4D4D8', fontSize: '0.92rem', maxWidth: '460px' }}>
                  Oats, eggs, grilled chicken, rice, lentils, tofu, and yogurt—calibrated to
                  your dietary preference and protein targets.
                </p>
              </div>
            </motion.div>

            {/* Bento 4: CTA Card */}
            <motion.div
              custom={3}
              variants={bentoReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="bento-card bento-span-5-md-12"
              style={{
                gridColumn: 'span 5',
                padding: '32px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '24px',
              }}
            >
              <div>
                <span className="label-kicker">60-SECOND CALIBRATION</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '8px', marginBottom: '12px' }}>
                  Build your personalized protocol.
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                  Complete the 3-step assessment to calibrate your readiness targets, weekly
                  split, and ForgeFuel nutrition blueprint.
                </p>
              </div>

              <button
                onClick={onStartAssessment}
                className="btn btn-white"
                style={{ width: '100%', justifyContent: 'space-between', padding: '15px 22px' }}
              >
                <span>Launch 3-Step Assessment</span>
                <ArrowRight size={17} />
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <motion.footer
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        style={{
          borderTop: '1px solid var(--border-subtle)',
          padding: '32px 0',
        }}
      >
        <div
          className="full-bleed-pad"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            color: 'var(--text-muted)',
            fontSize: '0.82rem',
          }}
        >
          <span>FORGEFIT AI — PERFORMANCE OS</span>
          <span className="font-mono">APPLE • NIKE • WHOOP INSPIRED TELEMETRY</span>
        </div>
      </motion.footer>
    </div>
  );
}
