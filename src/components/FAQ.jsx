import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, HelpCircle } from 'lucide-react';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: 'How does the 60 FPS Computer Vision form tracking work without camera lag?',
      a: 'ForgeFit utilizes local WebGL / WebGPU neural inference directly on your smartphone or browser. Your camera video feed is processed 100% locally on your device hardware at 60 frames per second. Zero video frames are ever uploaded to cloud servers, ensuring 100% data privacy and sub-millisecond motion analysis.'
    },
    {
      q: 'What smartwatches and biometrics hardware are supported natively?',
      a: 'ForgeFit seamlessly syncs via HealthKit and Health Connect with Apple Watch (Series 4+, Ultra), Garmin (Fenix, Forerunner, Venu), WHOOP 4.0, Oura Ring Gen3, and all Bluetooth Smart (BLE) chest straps including Polar H10 and Wahoo TICKR.'
    },
    {
      q: 'How does the 14-Day Free Trial work?',
      a: 'You get full, unrestricted access to the Forge Pro Neural Engine for 14 days with zero commitment. You can cancel at any time with a single click in your dashboard before the trial ends.'
    },
    {
      q: 'Can ForgeFit accommodate powerlifting, body building, and athletic hybrid goals?',
      a: 'Yes. ForgeFit’s Neural Engine allows you to select or blend multiple athletic focus vectors (e.g. 70% Hypertrophy + 30% Explosive Velocity) and automatically recalibrates bar speed targets, sets, reps, and tempo accordingly.'
    },
    {
      q: 'How does ForgeFit calculate macronutrient timing?',
      a: 'Instead of static total daily calorie calculators, ForgeFit measures actual mechanical energy expenditure (kilojoules) during your training session and combines it with resting metabolic rate (RMR) and sleep quality metrics to deliver real-time post-workout macro target guidance.'
    }
  ];

  return (
    <section className="section-padding" style={{ position: 'relative', background: 'var(--bg-surface)' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <div className="badge-pill badge-cyan" style={{ marginBottom: '16px' }}>
            <HelpCircle size={14} />
            <span>FREQUENTLY ASKED QUESTIONS</span>
          </div>
          <h2 className="heading-section">
            CLEAR ANSWERS FOR <span className="gradient-text-cyan">HIGH-PERFORMANCE ATHLETES</span>
          </h2>
        </div>

        {/* Accordion List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="glass-panel"
                style={{
                  borderRadius: '20px',
                  border: isOpen ? '1px solid var(--border-glow)' : '1px solid rgba(255,255,255,0.06)',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease'
                }}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  style={{
                    width: '100%',
                    padding: '24px 28px',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'space-between',
                    background: 'transparent',
                    border: 'none',
                    color: '#FFF',
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  <span>{faq.q}</span>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: isOpen ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255,255,255,0.05)',
                    color: isOpen ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'center',
                    flexShrink: 0
                  }}>
                    {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div style={{ padding: '0 28px 28px 28px', color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.65 }}>
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
