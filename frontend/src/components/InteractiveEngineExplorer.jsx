import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Terminal, Volume2, Dna, Activity, Check, ArrowRight, Play, Mic, RefreshCw } from 'lucide-react';

export default function InteractiveEngineExplorer() {
  const [activeTab, setActiveTab] = useState('generator');
  
  // AI Generator Prompt State
  const [selectedPrompt, setSelectedPrompt] = useState('posterior');
  const [customInput, setCustomInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState({
    title: '45-Min Posterior Chain & Deltoid Hypertrophy Protocol',
    cnsTarget: '88% CNS Readiness',
    exercises: [
      { name: 'Barbell Romanian Deadlift', sets: '4 Sets × 8 Reps', weight: '120 kg (78% 1RM)', tempo: '3-1-1-0', target: 'Hamstrings & Glutes' },
      { name: 'Seated Cable Row (Neutral Grip)', sets: '4 Sets × 12 Reps', weight: '85 kg', tempo: '2-1-2-0', target: 'Lats & Rhomboids' },
      { name: 'Standing DB Lateral Raises', sets: '3 Sets × 15 Reps', weight: '16 kg', tempo: '1-0-2-1 (Pause at Peak)', target: 'Lateral Deltoids' }
    ]
  });

  const promptOptions = [
    { id: 'posterior', label: 'Posterior Chain Hypertrophy (45m)', title: '45-Min Posterior Chain & Deltoid Hypertrophy Protocol' },
    { id: 'power', label: 'Max Explosive Bar Velocity (60m)', title: '60-Min Athletic Inertia & Squat Power Peak' },
    { id: 'metabolic', label: 'Fat Loss & High Density HIIT (30m)', title: '30-Min High Metabolic Density Shred' }
  ];

  const handlePromptSelect = (opt) => {
    setSelectedPrompt(opt.id);
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      if (opt.id === 'power') {
        setGeneratedResult({
          title: opt.title,
          cnsTarget: '94% CNS Readiness',
          exercises: [
            { name: 'Low-Bar Back Squat', sets: '5 Sets × 3 Reps', weight: '165 kg (87% 1RM)', tempo: '1-0-X-0 (Explosive)', target: 'Quads & Glutes' },
            { name: 'Barbell Push Press', sets: '4 Sets × 4 Reps', weight: '95 kg', tempo: '1-0-X-0', target: 'Delts & Triceps' },
            { name: 'Weighted Plyometric Broad Jumps', sets: '3 Sets × 5 Reps', weight: '10 kg Vest', tempo: 'Explosive Inertia', target: 'CNS Velocity' }
          ]
        });
      } else if (opt.id === 'metabolic') {
        setGeneratedResult({
          title: opt.title,
          cnsTarget: '75% Endurance Recovery',
          exercises: [
            { name: 'Kettlebell Snatch Intervals', sets: '6 Rounds × 45s Work', weight: '24 kg', tempo: 'Continuous Flow', target: 'Cardiovascular VO2' },
            { name: 'Dumbbell Renegade Rows', sets: '4 Sets × 12 Reps', weight: '22 kg', tempo: '2-0-1-0', target: 'Core & Upper Back' },
            { name: 'Assault Bike Sprint Intervals', sets: '5 Sprints × 30s Max Watt', weight: '500+ Watts Target', tempo: 'Max Output', target: 'Metabolic Shred' }
          ]
        });
      } else {
        setGeneratedResult({
          title: opt.title,
          cnsTarget: '88% CNS Readiness',
          exercises: [
            { name: 'Barbell Romanian Deadlift', sets: '4 Sets × 8 Reps', weight: '120 kg (78% 1RM)', tempo: '3-1-1-0', target: 'Hamstrings & Glutes' },
            { name: 'Seated Cable Row (Neutral Grip)', sets: '4 Sets × 12 Reps', weight: '85 kg', tempo: '2-1-2-0', target: 'Lats & Rhomboids' },
            { name: 'Standing DB Lateral Raises', sets: '3 Sets × 15 Reps', weight: '16 kg', tempo: '1-0-2-1 (Pause at Peak)', target: 'Lateral Deltoids' }
          ]
        });
      }
    }, 400);
  };

  const tabs = [
    { id: 'generator', label: 'AI WORKOUT GENERATOR', icon: Terminal },
    { id: 'voice', label: 'REAL-TIME AUDIO COACH', icon: Volume2 },
    { id: 'biomarker', label: 'GENETIC & DNA SYNC', icon: Dna },
    { id: 'telemetry', label: 'CONTINUOUS STREAMING', icon: Activity },
  ];

  return (
    <section id="neural-engine" className="section-padding" style={{ position: 'relative' }}>
      <div className="container">

        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <div className="badge-pill badge-cyan" style={{ marginBottom: '16px' }}>
            <Sparkles size={14} />
            <span>LINEAR & APPLE INSPIRED WORKFLOW</span>
          </div>
          <h2 className="heading-section">
            EXPLORE THE <span className="gradient-text-cyan">NEURAL ENGINE EXPLORER</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '620px', margin: '16px auto 0', fontSize: '1.1rem' }}>
            Experience how ForgeFit transforms natural language prompts into high-performance workout protocols.
          </p>
        </div>

        {/* Tab Buttons */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justify: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '40px'
        }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 24px',
                  borderRadius: '999px',
                  border: isActive ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
                  background: isActive ? 'rgba(0, 240, 255, 0.1)' : 'rgba(15, 17, 24, 0.6)',
                  color: isActive ? '#FFF' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  letterSpacing: '0.04em',
                  transition: 'all 0.25s ease'
                }}
              >
                <Icon size={16} style={{ color: isActive ? 'var(--accent-cyan)' : 'var(--text-muted)' }} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Display Container */}
        <div className="glass-panel glass-panel-glow" style={{ padding: '40px', borderRadius: '32px', minHeight: '440px' }}>
          <AnimatePresence mode="wait">
            
            {activeTab === 'generator' && (
              <motion.div
                key="generator"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                {/* Prompt Bar */}
                <div style={{ marginBottom: '28px' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '12px' }}>
                    Select Preset Prompt or Input Natural Directive
                  </label>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
                    {promptOptions.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handlePromptSelect(opt)}
                        style={{
                          padding: '10px 18px',
                          borderRadius: '12px',
                          border: selectedPrompt === opt.id ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
                          background: selectedPrompt === opt.id ? 'rgba(0, 240, 255, 0.12)' : 'rgba(255,255,255,0.03)',
                          color: selectedPrompt === opt.id ? '#FFF' : 'var(--text-secondary)',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <Sparkles size={14} style={{ color: selectedPrompt === opt.id ? 'var(--accent-cyan)' : 'var(--text-muted)' }} />
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generated Result Container */}
                <div style={{ background: '#040508', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)', padding: '28px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '16px' }}>
                    <div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFF' }}>
                        {isGenerating ? 'Synthesizing Neural Workout...' : generatedResult.title}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--accent-lime)', marginTop: '2px', fontWeight: 600 }}>
                        ● {generatedResult.cnsTarget}
                      </div>
                    </div>
                    {isGenerating && <RefreshCw size={20} className="spin-slow text-cyan" />}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {generatedResult.exercises.map((ex, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justify: 'space-between',
                          padding: '16px 20px',
                          background: 'rgba(15, 17, 24, 0.8)',
                          borderRadius: '14px',
                          border: '1px solid rgba(255,255,255,0.06)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(0,240,255,0.1)', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                            0{idx + 1}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#FFF' }}>{ex.name}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Target: {ex.target}</div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 700, color: '#FFF', fontSize: '0.9rem' }}>{ex.sets}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>{ex.weight}</div>
                          </div>
                          <div style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                            Tempo: {ex.tempo}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'voice' && (
              <motion.div
                key="voice"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                style={{ textAlign: 'center', padding: '20px 0' }}
              >
                <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(0, 240, 255, 0.12)', border: '1px solid var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: 'var(--accent-cyan)' }}>
                  <Mic size={32} />
                </div>
                <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FFF', marginBottom: '12px' }}>
                  Sub-Second Audio Coaching Engine
                </h3>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '560px', margin: '0 auto 32px' }}>
                  ForgeFit speaks directly into your AirPods during set execution. "Decelerate eccentric phase by 1 second. Bar path drifting 2cm forward."
                </p>

                <div style={{ background: '#040508', padding: '24px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)', maxWidth: '640px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-lime)', boxShadow: '0 0 10px var(--accent-lime)' }} />
                  <div style={{ textAlign: 'left', flex: 1 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Live Audio Cue Transcribed</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#FFF', marginTop: '4px' }}>
                      "Drive hard off the floor! Maintain lumbar lock. Great speed — 0.92 m/s."
                    </div>
                  </div>
                  <Volume2 size={24} style={{ color: 'var(--accent-cyan)' }} />
                </div>
              </motion.div>
            )}

            {activeTab === 'biomarker' && (
              <motion.div
                key="biomarker"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '28px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-violet)', marginBottom: '16px' }}>
                      <Dna size={24} />
                      <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#FFF' }}>ACTN3 Fast-Twitch Muscle Sync</span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                      Your genetic profile indicates RR genotype (Explosive Fast-Twitch Predominance). The Neural Engine increases explosive plyometrics and decreases high-volume endurance reps.
                    </p>
                  </div>

                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '28px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-cyan)', marginBottom: '16px' }}>
                      <Activity size={24} />
                      <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#FFF' }}>Blood Lactate & Cortisol Ingestion</span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                      Sync your blood panel data via Apple Health or Quest Diagnostics. Automatically recalibrates zinc, magnesium, and vitamin D3 micro-dosing.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'telemetry' && (
              <motion.div
                key="telemetry"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                style={{ textAlign: 'center', padding: '20px 0' }}
              >
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFF', marginBottom: '16px' }}>
                  Continuous Biometric Telemetry Sync
                </h3>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '580px', margin: '0 auto 32px' }}>
                  Supports native continuous synchronization with all leading athletic hardware:
                </p>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
                  {['Apple Watch Ultra 2', 'Garmin Fenix 8', 'WHOOP 4.0', 'Oura Ring Gen3', 'Polar H10 Chest Strap'].map((device, i) => (
                    <div key={i} style={{ padding: '14px 24px', background: 'rgba(255,255,255,0.04)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', fontWeight: 700, color: '#FFF', fontSize: '0.9rem' }}>
                      {device}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
