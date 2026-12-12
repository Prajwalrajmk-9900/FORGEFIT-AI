import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Plus, Minus, Clock, Flame, ShieldCheck } from 'lucide-react';

/**
 * 3D-styled SVG Anatomical Muscle Target Diagram
 * Highlights primary muscles in #00E676 emerald and secondary muscles in crisp white/silver.
 */
function MuscleTargetDiagram({ muscleZones }) {
  const view = muscleZones?.view || 'front';
  const primary = muscleZones?.primary || [];
  const secondary = muscleZones?.secondary || [];

  const getFill = (zoneId) => {
    if (primary.includes(zoneId)) return '#00E676';
    if (secondary.includes(zoneId)) return 'rgba(255, 255, 255, 0.42)';
    return 'rgba(255, 255, 255, 0.08)';
  };

  const getStroke = (zoneId) => {
    if (primary.includes(zoneId)) return '#00E676';
    if (secondary.includes(zoneId)) return 'rgba(255, 255, 255, 0.65)';
    return 'rgba(255, 255, 255, 0.14)';
  };

  return (
    <div
      style={{
        position: 'relative',
        background: '#0A0A0A',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '18px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: '320px',
        perspective: '700px',
      }}
    >
      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px',
        }}
      >
        <span className="label-kicker" style={{ color: '#00E676' }}>
          3D TARGET MAP • {view.toUpperCase()}
        </span>
        <div style={{ display: 'flex', gap: '12px', fontSize: '0.7rem', color: '#A1A1AA' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#00E676' }} />
            Primary
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'rgba(255,255,255,0.5)' }} />
            Secondary
          </span>
        </div>
      </div>

      {/* 3D Tilted Anatomical SVG */}
      <motion.div
        initial={{ rotateY: -18, rotateX: 8, opacity: 0.6 }}
        animate={{ rotateY: 0, rotateX: 4, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        style={{
          transformStyle: 'preserve-3d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '8px 0',
        }}
      >
        <svg
          width="176"
          height="248"
          viewBox="0 0 180 260"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.65))' }}
        >
          {/* Head */}
          <ellipse cx="90" cy="24" rx="14" ry="17" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
          {/* Neck */}
          <rect x="83" y="40" width="14" height="10" rx="4" fill="rgba(255,255,255,0.08)" />

          {view === 'front' ? (
            <>
              {/* Shoulders (Deltoids) */}
              <path d="M46 56 C40 56 36 66 38 78 L48 76 L54 58 Z" fill={getFill('shoulders')} stroke={getStroke('shoulders')} strokeWidth="1.2" />
              <path d="M134 56 C140 56 144 66 142 78 L132 76 L126 58 Z" fill={getFill('shoulders')} stroke={getStroke('shoulders')} strokeWidth="1.2" />

              {/* Chest (Pectorals) */}
              <path d="M55 56 L89 58 L88 84 C74 86 58 82 54 74 Z" fill={getFill('chest')} stroke={getStroke('chest')} strokeWidth="1.3" />
              <path d="M125 56 L91 58 L92 84 C106 86 122 82 126 74 Z" fill={getFill('chest')} stroke={getStroke('chest')} strokeWidth="1.3" />

              {/* Biceps / Arms */}
              <path d="M38 80 L48 79 L45 112 L34 110 Z" fill={getFill('biceps')} stroke={getStroke('biceps')} strokeWidth="1.2" />
              <path d="M142 80 L132 79 L135 112 L146 110 Z" fill={getFill('biceps')} stroke={getStroke('biceps')} strokeWidth="1.2" />
              {/* Forearms */}
              <path d="M34 114 L44 115 L40 144 L31 142 Z" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
              <path d="M146 114 L136 115 L140 144 L149 142 Z" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />

              {/* Core / Abs */}
              <rect x="72" y="88" width="16" height="16" rx="4" fill={getFill('abs')} stroke={getStroke('abs')} strokeWidth="1.1" />
              <rect x="92" y="88" width="16" height="16" rx="4" fill={getFill('abs')} stroke={getStroke('abs')} strokeWidth="1.1" />
              <rect x="73" y="107" width="15" height="16" rx="4" fill={getFill('abs')} stroke={getStroke('abs')} strokeWidth="1.1" />
              <rect x="92" y="107" width="15" height="16" rx="4" fill={getFill('abs')} stroke={getStroke('abs')} strokeWidth="1.1" />
              <rect x="75" y="126" width="13" height="15" rx="4" fill={getFill('abs')} stroke={getStroke('abs')} strokeWidth="1.1" />
              <rect x="92" y="126" width="13" height="15" rx="4" fill={getFill('abs')} stroke={getStroke('abs')} strokeWidth="1.1" />

              {/* Quads */}
              <path d="M58 148 L87 148 L84 198 L61 196 Z" fill={getFill('quads')} stroke={getStroke('quads')} strokeWidth="1.3" />
              <path d="M122 148 L93 148 L96 198 L119 196 Z" fill={getFill('quads')} stroke={getStroke('quads')} strokeWidth="1.3" />

              {/* Calves / Lower Legs */}
              <path d="M62 204 L82 204 L78 248 L65 248 Z" fill={getFill('calves')} stroke={getStroke('calves')} strokeWidth="1.2" />
              <path d="M118 204 L98 204 L102 248 L115 248 Z" fill={getFill('calves')} stroke={getStroke('calves')} strokeWidth="1.2" />
            </>
          ) : (
            <>
              {/* Posterior Delts */}
              <path d="M46 56 C40 56 36 66 38 78 L48 76 L54 58 Z" fill={getFill('shoulders')} stroke={getStroke('shoulders')} strokeWidth="1.2" />
              <path d="M134 56 C140 56 144 66 142 78 L132 76 L126 58 Z" fill={getFill('shoulders')} stroke={getStroke('shoulders')} strokeWidth="1.2" />

              {/* Upper Back / Traps & Rhomboids */}
              <path d="M62 52 L90 48 L118 52 L110 82 L90 88 L70 82 Z" fill={getFill('upper_back')} stroke={getStroke('upper_back')} strokeWidth="1.3" />

              {/* Lats */}
              <path d="M54 68 L72 84 L74 118 L58 106 Z" fill={getFill('lats')} stroke={getStroke('lats')} strokeWidth="1.3" />
              <path d="M126 68 L108 84 L106 118 L122 106 Z" fill={getFill('lats')} stroke={getStroke('lats')} strokeWidth="1.3" />

              {/* Triceps / Arms */}
              <path d="M38 80 L48 79 L45 112 L34 110 Z" fill={getFill('triceps')} stroke={getStroke('triceps')} strokeWidth="1.2" />
              <path d="M142 80 L132 79 L135 112 L146 110 Z" fill={getFill('triceps')} stroke={getStroke('triceps')} strokeWidth="1.2" />
              <path d="M34 114 L44 115 L40 144 L31 142 Z" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
              <path d="M146 114 L136 115 L140 144 L149 142 Z" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />

              {/* Glutes */}
              <path d="M60 124 L89 124 L88 154 C72 156 60 148 58 138 Z" fill={getFill('glutes')} stroke={getStroke('glutes')} strokeWidth="1.3" />
              <path d="M120 124 L91 124 L92 154 C108 156 120 148 122 138 Z" fill={getFill('glutes')} stroke={getStroke('glutes')} strokeWidth="1.3" />

              {/* Hamstrings */}
              <path d="M60 158 L87 158 L84 200 L62 198 Z" fill={getFill('hamstrings')} stroke={getStroke('hamstrings')} strokeWidth="1.3" />
              <path d="M120 158 L93 158 L96 200 L118 198 Z" fill={getFill('hamstrings')} stroke={getStroke('hamstrings')} strokeWidth="1.3" />

              {/* Calves */}
              <path d="M62 206 L82 206 L78 248 L65 248 Z" fill={getFill('calves')} stroke={getStroke('calves')} strokeWidth="1.2" />
              <path d="M118 206 L98 206 L102 248 L115 248 Z" fill={getFill('calves')} stroke={getStroke('calves')} strokeWidth="1.2" />
            </>
          )}
        </svg>
      </motion.div>
    </div>
  );
}

export default function ExerciseDetailModal({
  exercise,
  isCompleted,
  onToggleComplete,
  onClose,
}) {
  const totalSets = exercise?.targetSets || 4;
  const [completedSets, setCompletedSets] = useState(isCompleted ? totalSets : 0);

  if (!exercise) return null;

  const handleSetChange = (delta) => {
    const next = Math.max(0, Math.min(totalSets, completedSets + delta));
    setCompletedSets(next);
    if (next === totalSets && !isCompleted) {
      onToggleComplete(exercise.id);
    } else if (next < totalSets && isCompleted) {
      onToggleComplete(exercise.id);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 100,
          background: 'rgba(0, 0, 0, 0.82)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          overflowY: 'auto',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 18 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="bento-card"
          style={{
            width: '100%',
            maxWidth: '860px',
            padding: '28px',
            position: 'relative',
            maxHeight: '90vh',
            overflowY: 'auto',
          }}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close exercise modal"
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>

          {/* Header */}
          <div style={{ marginBottom: '24px', paddingRight: '40px' }}>
            <span className="label-kicker">FORGETRAIN • BIOMECHANICAL BRIEF</span>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.03em', marginTop: '6px' }}>
              {exercise.name}
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '10px', fontSize: '0.82rem', color: 'var(--text-secondary)' }} className="font-mono">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Flame size={13} style={{ color: 'var(--accent-emerald-text)' }} /> RPE {exercise.rpe}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={13} /> {exercise.rest} REST
              </span>
              <span>TARGET: {exercise.sets}</span>
            </div>
          </div>

          {/* Body Grid */}
          <div className="bento-grid-12" style={{ gap: '20px' }}>
            {/* Left: 3D Muscle Diagram + Muscle Tags */}
            <div className="bento-span-5-md-12" style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <MuscleTargetDiagram muscleZones={exercise.muscleZones} />

              <div
                style={{
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '14px',
                  padding: '14px 16px',
                }}
              >
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Primary & Secondary Muscles
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {(exercise.primaryMuscles || [exercise.muscle]).map((m) => (
                    <span
                      key={m}
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        background: 'var(--accent-emerald-dim)',
                        color: 'var(--accent-emerald-text)',
                        border: '1px solid var(--accent-emerald-border)',
                      }}
                    >
                      {m}
                    </span>
                  ))}
                  {(exercise.secondaryMuscles || []).map((m) => (
                    <span
                      key={m}
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        background: 'var(--bg-card)',
                        color: 'var(--text-secondary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Set/Rep Counters + Step-by-Step Form Cues */}
            <div className="bento-span-7-md-12" style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Interactive Set / Rep Counter */}
              <div
                style={{
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '16px',
                  padding: '18px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '14px',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Live Set Counter
                  </div>
                  <div className="font-mono" style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '2px' }}>
                    {completedSets} <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>/ {totalSets} SETS</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--accent-emerald-text)', marginTop: '2px' }}>
                    Target: {exercise.targetReps || '8–10'} reps per set
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => handleSetChange(-1)}
                    aria-label="Decrease completed sets"
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <Minus size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetChange(1)}
                    aria-label="Increase completed sets"
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      background: '#00E676',
                      border: 'none',
                      color: '#000000',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <Plus size={15} strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              {/* Step-by-Step Form Cues */}
              <div
                style={{
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '16px',
                  padding: '20px',
                  flex: 1,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <ShieldCheck size={15} style={{ color: 'var(--accent-emerald-text)' }} />
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Step-by-Step Form Cues
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(exercise.formCues || []).map((cue, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: 'var(--accent-emerald-text)',
                          background: 'var(--accent-emerald-dim)',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          flexShrink: 0,
                          marginTop: '1px',
                        }}
                      >
                        0{idx + 1}
                      </span>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                        {cue}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Complete Exercise CTA */}
              <button
                type="button"
                onClick={() => {
                  onToggleComplete(exercise.id);
                  onClose();
                }}
                className={isCompleted ? 'btn btn-outline' : 'btn btn-emerald'}
                style={{ width: '100%', padding: '14px' }}
              >
                <Check size={16} strokeWidth={2.5} />
                <span>{isCompleted ? 'Mark as Incomplete' : 'Complete Exercise'}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
