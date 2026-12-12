import React, { useState, useRef, useMemo, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Check, Clock, Flame, Dumbbell, ChevronRight, HeartPulse, Timer } from 'lucide-react';
import ExerciseDetailModal from './ExerciseDetailModal';
import { generatePersonalizedPlan } from '../../utils/workoutEngine';

function ExerciseTiltCard({ ex, index, done, onToggleExercise, onOpenModal }) {
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const totalSets = ex.targetSets || 3;
  const [completedSets, setCompletedSets] = useState(done ? totalSets : 0);
  const [restRemaining, setRestRemaining] = useState(ex.restSeconds || 90);
  const [timerRunning, setTimerRunning] = useState(false);

  // Keep local set counter synced if exercise completion is toggled externally
  useEffect(() => {
    setCompletedSets((prev) => {
      if (done && prev < totalSets) return totalSets;
      if (!done && prev >= totalSets) return 0;
      return prev;
    });
  }, [done, totalSets]);

  // Reset rest timer target when exercise restSeconds changes
  useEffect(() => {
    setTimerRunning(false);
    setRestRemaining(ex.restSeconds || 90);
  }, [ex.restSeconds]);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return ex.restSeconds || 90;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, ex.restSeconds]);

  const springConfig = { stiffness: 260, damping: 22 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), springConfig);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleSetClick = (e) => {
    e.stopPropagation();
    const next = completedSets >= totalSets ? 0 : completedSets + 1;
    setCompletedSets(next);
    if (next === totalSets && !done) {
      onToggleExercise(ex.id);
    } else if (next < totalSets && done) {
      onToggleExercise(ex.id);
    }
  };

  const handleTimerClick = (e) => {
    e.stopPropagation();
    if (timerRunning) {
      setTimerRunning(false);
      setRestRemaining(ex.restSeconds || 90);
    } else {
      setRestRemaining(ex.restSeconds || 90);
      setTimerRunning(true);
    }
  };

  return (
    <div style={{ perspective: '1000px' }}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => onOpenModal(ex)}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          width: '100%',
          cursor: 'pointer',
          borderColor: done ? 'var(--accent-emerald-border)' : 'var(--border-subtle)',
        }}
        className="bento-card"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', transform: 'translateZ(18px)' }}>
          <button
            type="button"
            aria-label={done ? `Mark ${ex.name} incomplete` : `Mark ${ex.name} complete`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleExercise(ex.id);
            }}
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              border: done ? '1px solid #00E676' : '1px solid var(--border-hover)',
              background: done ? '#00E676' : 'transparent',
              color: done ? '#000000' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              cursor: 'pointer',
            }}
          >
            {done ? <Check size={16} strokeWidth={3} /> : <span className="font-mono" style={{ fontSize: '0.75rem' }}>0{index + 1}</span>}
          </button>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <span
                style={{
                  fontSize: '1.02rem',
                  fontWeight: 700,
                  color: done ? 'var(--text-muted)' : 'var(--text-primary)',
                  textDecoration: done ? 'line-through' : 'none',
                }}
              >
                {ex.name}
              </span>
              {ex.jointCalibrated && (
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.64rem',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    padding: '3px 8px',
                    borderRadius: '9999px',
                    background: 'var(--accent-emerald-dim)',
                    border: '1px solid var(--accent-emerald-border)',
                    color: 'var(--accent-emerald-text)',
                  }}
                >
                  JOINT-CALIBRATED
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              {ex.muscle} • Tap for 3D map &amp; form cues
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px', transform: 'translateZ(18px)' }} className="font-mono">
          {/* Interactive Set Check-Off Pill */}
          <button
            type="button"
            onClick={handleSetClick}
            title="Log set"
            style={{
              padding: '6px 12px',
              borderRadius: '9999px',
              border: completedSets > 0 ? '1px solid var(--accent-emerald-border)' : '1px solid var(--border-subtle)',
              background: completedSets === totalSets ? '#00E676' : 'var(--bg-primary)',
              color: completedSets === totalSets ? '#000000' : 'var(--text-primary)',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Set {completedSets}/{totalSets}
          </button>

          {/* Inline Rest Timer Countdown Pill */}
          <button
            type="button"
            onClick={handleTimerClick}
            title={timerRunning ? 'Reset rest timer' : 'Start rest timer'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 12px',
              borderRadius: '9999px',
              border: timerRunning ? '1px solid #00E676' : '1px solid var(--border-subtle)',
              background: timerRunning ? 'var(--accent-emerald-dim)' : 'var(--bg-primary)',
              color: timerRunning ? 'var(--accent-emerald-text)' : 'var(--text-secondary)',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Timer size={12} />
            <span>{restRemaining}s</span>
          </button>

          <div style={{ textAlign: 'right', marginLeft: '6px' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{ex.sets}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>RPE {ex.rpe} • {ex.rest}</div>
          </div>
          <Dumbbell size={16} className="hide-mobile" style={{ color: done ? 'var(--accent-emerald-text)' : 'var(--text-muted)' }} />
          <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
        </div>
      </motion.div>
    </div>
  );
}

export default function WorkoutView({ profile, completedIds, onToggleExercise }) {
  const { sessions, cardioProtocol, biometrics } = useMemo(
    () => generatePersonalizedPlan(profile),
    [profile]
  );

  const [selectedSessionId, setSelectedSessionId] = useState(sessions[0].id);
  const [activeExercise, setActiveExercise] = useState(null);

  const session = sessions.find((s) => s.id === selectedSessionId) || sessions[0];
  const completedInSession = session.exercises.filter((ex) => completedIds.includes(ex.id)).length;
  const pct = Math.round((completedInSession / session.exercises.length) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Session Selector Pills */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <span className="label-kicker">
            FORGETRAIN • {profile?.daysPerWeek || 4} DAYS/WK • BMI {biometrics.bmi}
          </span>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.03em', marginTop: '4px' }}>
            Active Sessions
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {sessions.map((s) => {
            const active = s.id === session.id;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedSessionId(s.id)}
                className="btn"
                style={{
                  padding: '10px 18px',
                  fontSize: '0.84rem',
                  background: active ? 'var(--btn-white-bg)' : 'var(--bg-card)',
                  color: active ? 'var(--btn-white-text)' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {s.day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Workout Photography Banner Card */}
      <div
        className="bento-card"
        style={{
          position: 'relative',
          overflow: 'hidden',
          minHeight: '240px',
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
        }}
      >
        <img
          src={session.image}
          alt={session.title}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'contrast(1.12) brightness(0.55)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(18,18,18,0.15) 0%, rgba(18,18,18,0.94) 100%)',
          }}
        />

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px', color: '#FFFFFF' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '8px', fontSize: '0.78rem', color: '#D4D4D8' }} className="font-mono">
              <span style={{ color: '#00E676', fontWeight: 700 }}>{session.day}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><Clock size={13} /> {session.duration}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><Flame size={13} /> STRAIN {session.strain}</span>
            </div>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
              {session.title}
            </h2>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div className="font-mono" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#00E676' }}>
              {pct}%
            </div>
            <div style={{ fontSize: '0.75rem', color: '#D4D4D8', textTransform: 'uppercase' }}>
              Session Complete
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated Prescribed Cardio Protocol Card (rendered when goal is fat_loss or BMI >= 26) */}
      {cardioProtocol && (
        <div
          className="bento-card"
          style={{
            padding: '20px 24px',
            borderColor: 'var(--accent-emerald-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: 'var(--accent-emerald-dim)',
                border: '1px solid var(--accent-emerald-border)',
                color: 'var(--accent-emerald-text)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <HeartPulse size={18} />
            </div>
            <div>
              <div className="label-kicker" style={{ fontSize: '0.68rem', marginBottom: '3px' }}>
                {cardioProtocol.title.toUpperCase()} • {cardioProtocol.frequency.toUpperCase()}
              </div>
              <div style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {cardioProtocol.modality}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div className="font-mono" style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--accent-emerald-text)' }}>
              {cardioProtocol.zone2Range}
            </div>
            <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {cardioProtocol.zoneLabel}
            </div>
          </div>
        </div>
      )}

      {/* 3D Tilt Exercise Bento List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {session.exercises.map((ex, index) => (
          <ExerciseTiltCard
            key={ex.id}
            ex={ex}
            index={index}
            done={completedIds.includes(ex.id)}
            onToggleExercise={onToggleExercise}
            onOpenModal={setActiveExercise}
          />
        ))}
      </div>

      {/* Exercise 3D Muscle Diagram & Form Cues Modal */}
      {activeExercise && (
        <ExerciseDetailModal
          exercise={activeExercise}
          isCompleted={completedIds.includes(activeExercise.id)}
          onToggleComplete={onToggleExercise}
          onClose={() => setActiveExercise(null)}
        />
      )}
    </div>
  );
}
