import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Activity, Sliders, Flame, Cpu, Gauge, RefreshCw, Zap, Shield, Sparkles } from 'lucide-react';

export default function BiometricsTelemetryHUD() {
  const [activeGoal, setActiveGoal] = useState('hypertrophy');
  const [intensityRPE, setIntensityRPE] = useState(8.5);
  const [sleepHours, setSleepHours] = useState(7.5);
  const [isSimulating, setIsSimulating] = useState(true);

  const canvasRef = useRef(null);

  // Canvas heart rate waveform animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let step = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw ECG wave
      ctx.beginPath();
      ctx.strokeStyle = activeGoal === 'hypertrophy' ? '#00F0FF' : activeGoal === 'power' ? '#8A2BE2' : '#00FF66';
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 10;
      ctx.shadowColor = ctx.strokeStyle;

      const baseFreq = intensityRPE * 0.04;
      for (let x = 0; x < canvas.width; x++) {
        const relativeX = (x + step * 4) % canvas.width;
        let y = canvas.height / 2 + Math.sin(relativeX * 0.03) * 12;

        // ECG spike simulation
        const spikePos = (x + step * 3) % 180;
        if (spikePos > 80 && spikePos < 100) {
          y -= Math.sin((spikePos - 80) / 20 * Math.PI) * (40 * (intensityRPE / 5));
        }

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      step += isSimulating ? 1 : 0;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [activeGoal, intensityRPE, isSimulating]);

  // Derived AI Calculated Metrics
  const calculatedOutput = {
    cnsReadiness: Math.min(99, Math.round(sleepHours * 11.2 - (intensityRPE * 1.5))),
    targetVolume: Math.round(18000 * (intensityRPE / 7) * (activeGoal === 'power' ? 0.75 : 1.1)),
    macroProtein: Math.round(185 + (intensityRPE * 4) + (activeGoal === 'hypertrophy' ? 25 : 0)),
    macroCarbs: Math.round(220 + (sleepHours < 6 ? 60 : 20) * (intensityRPE / 5)),
    macroFats: Math.round(65 + (sleepHours > 8 ? 10 : 0)),
    tempoGuidance: activeGoal === 'hypertrophy' ? '3-1-1-0 (Time Under Tension)' : activeGoal === 'power' ? '1-0-X-0 (Explosive Inertia)' : '2-0-1-0 (Aerobic Efficiency)'
  };

  const goalsList = [
    { id: 'hypertrophy', name: 'HYPERTROPHY SHRED', tag: 'Max Muscle Synthesis', color: 'var(--accent-cyan)' },
    { id: 'power', name: 'POWERLIFTING PEAK', tag: 'Central Nervous Velocity', color: 'var(--accent-violet)' },
    { id: 'metabolic', name: 'METABOLIC ENDURANCE', tag: 'VO2 Max Threshold', color: 'var(--accent-lime)' },
  ];

  return (
    <section id="hud" className="section-padding" style={{ position: 'relative', background: 'var(--bg-surface)' }}>
      <div className="container">
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <div className="badge-pill badge-cyan" style={{ marginBottom: '16px' }}>
            <Gauge size={14} />
            <span>INTERACTIVE TELEMETRY HUB</span>
          </div>
          <h2 className="heading-section">
            REAL-TIME <span className="gradient-text-cyan">BIOMETRIC SIMULATOR</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '640px', margin: '16px auto 0', fontSize: '1.1rem' }}>
            Adjust live athletic variables below to experience how ForgeFit’s Neural Engine instantly recalculates volume, CNS load, and nutritional macro splits in sub-seconds.
          </p>
        </div>

        {/* Interactive HUD Console Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
          
          {/* Left Column: Control Panel */}
          <div className="glass-panel" style={{ gridColumn: 'span 5', padding: '32px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Sliders size={20} style={{ color: 'var(--accent-cyan)' }} />
                <span style={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.01em' }}>INPUT BIOMETRIC PARAMETERS</span>
              </div>
              <button 
                onClick={() => setIsSimulating(!isSimulating)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}
              >
                <RefreshCw size={14} className={isSimulating ? 'spin-slow' : ''} />
                <span>{isSimulating ? 'Live Feed' : 'Paused'}</span>
              </button>
            </div>

            {/* Goal Selector Tabs */}
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '12px' }}>
                Primary Athletic Focus
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {goalsList.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setActiveGoal(g.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justify: 'space-between',
                      padding: '14px 18px',
                      borderRadius: '14px',
                      border: activeGoal === g.id ? `1.5px solid ${g.color}` : '1px solid rgba(255,255,255,0.08)',
                      background: activeGoal === g.id ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)',
                      color: activeGoal === g.id ? '#FFF' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      textAlign: 'left'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{g.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{g.tag}</div>
                    </div>
                    {activeGoal === g.id && (
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: g.color, boxShadow: `0 0 10px ${g.color}` }} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Intensity RPE Slider */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Target Strain (RPE)</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>{intensityRPE} / 10</span>
              </div>
              <input
                type="range"
                min="5"
                max="10"
                step="0.5"
                value={intensityRPE}
                onChange={(e) => setIntensityRPE(parseFloat(e.target.value))}
                style={{
                  width: '100%',
                  accentColor: 'var(--accent-cyan)',
                  cursor: 'pointer',
                  height: '6px',
                  borderRadius: '3px'
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                <span>RPE 5 (Moderate)</span>
                <span>RPE 10 (Failure Threshold)</span>
              </div>
            </div>

            {/* Sleep Quality Slider */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Rest Duration</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--accent-lime)', fontFamily: 'var(--font-mono)' }}>{sleepHours} Hours</span>
              </div>
              <input
                type="range"
                min="4"
                max="10"
                step="0.5"
                value={sleepHours}
                onChange={(e) => setSleepHours(parseFloat(e.target.value))}
                style={{
                  width: '100%',
                  accentColor: 'var(--accent-lime)',
                  cursor: 'pointer',
                  height: '6px',
                  borderRadius: '3px'
                }}
              />
            </div>
          </div>

          {/* Right Column: Live Telemetry Output Screen */}
          <div className="glass-panel glass-panel-glow" style={{ gridColumn: 'span 7', padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Header Telemetry Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Activity size={20} style={{ color: 'var(--accent-lime)' }} />
                <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>NEURAL ENGINE READOUT</span>
              </div>
              <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', background: 'rgba(0,240,255,0.1)', padding: '4px 10px', borderRadius: '6px' }}>
                CALCULATED IN 0.004s
              </div>
            </div>

            {/* ECG Waveform Canvas */}
            <div style={{ background: '#030406', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)', padding: '16px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>LIVE ECG SYNTHESIS</span>
                <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-lime)' }}>● REALTIME FEED</span>
              </div>
              <canvas
                ref={canvasRef}
                width={500}
                height={120}
                style={{ width: '100%', height: '120px', borderRadius: '8px' }}
              />
            </div>

            {/* AI Synthesized Output Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>CNS Readiness</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: calculatedOutput.cnsReadiness > 80 ? 'var(--accent-lime)' : 'var(--accent-cyan)', fontFamily: 'var(--font-heading)' }}>
                  {calculatedOutput.cnsReadiness}%
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  {calculatedOutput.cnsReadiness > 80 ? 'Optimal Load Capacity' : 'Moderate CNS Fatigue'}
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Target Work Volume</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#FFF', fontFamily: 'var(--font-heading)' }}>
                  {(calculatedOutput.targetVolume / 1000).toFixed(1)}k <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>kg</span>
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Across 18 total sets
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>AI Micro Tempo</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--accent-cyan)', marginTop: '6px', fontFamily: 'var(--font-mono)' }}>
                  {calculatedOutput.tempoGuidance.split(' ')[0]}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {calculatedOutput.tempoGuidance.split(' ').slice(1).join(' ')}
                </div>
              </div>
            </div>

            {/* Macro Synthesis Bar */}
            <div style={{ background: 'rgba(0, 240, 255, 0.04)', borderRadius: '16px', padding: '18px 20px', border: '1px solid rgba(0, 240, 255, 0.15)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 700, color: '#FFF' }}>
                  <Flame size={16} style={{ color: 'var(--accent-cyan)' }} />
                  <span>OPTIMAL MACRONUTRIENT RECOVERY SPLIT</span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  2,850 KCAL TARGET
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div style={{ background: 'rgba(10,12,18,0.8)', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>PROTEIN</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>{calculatedOutput.macroProtein}g</div>
                </div>
                <div style={{ background: 'rgba(10,12,18,0.8)', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--accent-lime)', fontWeight: 700 }}>CARBOHYDRATES</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>{calculatedOutput.macroCarbs}g</div>
                </div>
                <div style={{ background: 'rgba(10,12,18,0.8)', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--accent-violet)', fontWeight: 700 }}>ESSENTIAL FATS</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>{calculatedOutput.macroFats}g</div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
