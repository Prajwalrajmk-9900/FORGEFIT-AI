import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Dumbbell,
  Target,
  Utensils,
  Sun,
  Moon,
  Flame,
  Zap,
  Activity,
  Sparkles,
} from 'lucide-react';
import heroAthleteImg from '../assets/hero-athlete.jpg';
import { recommendSplitByBiometrics } from '../utils/workoutEngine';

const GOALS = [
  { id: 'hypertrophy', title: 'Lean Hypertrophy', desc: 'Maximize muscle cross-sectional growth & progressive overload.' },
  { id: 'fat_loss', title: 'Metabolic Cut', desc: 'Preserve lean tissue while driving a crisp caloric deficit.' },
  { id: 'athletic', title: 'Athletic Power', desc: 'Explosive strength, VO2 max conditioning, and agility.' },
  { id: 'longevity', title: 'Longevity & HRV', desc: 'Zone 2 aerobic base, joint resilience, and recovery.' },
];

const EQUIPMENT = [
  { id: 'full_gym', title: 'Full Commercial Gym', desc: 'Barbells, cables, machines & dumbbells' },
  { id: 'home_barbell', title: 'Home Rack & Barbell', desc: 'Squat rack, barbell, plates & bench' },
  { id: 'dumbbells', title: 'Dumbbells Only', desc: 'Adjustable dumbbells & bodyweight' },
  { id: 'bodyweight', title: 'Minimal / Bodyweight', desc: 'Calisthenics, pull-up bar & bands' },
];

const DIET_TYPES = [
  { id: 'veg', title: 'Vegetarian', desc: 'Oats, yogurt, lentils, beans, tofu & whole grains' },
  { id: 'non_veg', title: 'Non-Vegetarian', desc: 'Eggs, grilled chicken, rice, oats, yogurt & beans' },
];

export default function AssessmentFlow({ initialProfile, onComplete, onCancel, theme = 'dark', onToggleTheme }) {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [profile, setProfile] = useState(
    initialProfile
      ? {
          autoSplit: initialProfile.autoSplit ?? true,
          ...initialProfile,
        }
      : {
          name: 'Alex',
          goal: 'hypertrophy',
          age: 27,
          weightKg: 78,
          heightCm: 175,
          restingHr: 52,
          daysPerWeek: 5,
          autoSplit: true,
          equipment: 'full_gym',
          dietType: 'non_veg',
          sleepTarget: 8.0,
        }
  );

  // Live AI split recommendation based on age, weight, height, and goal
  const autoRec = useMemo(() => recommendSplitByBiometrics(profile), [
    profile.age,
    profile.weightKg,
    profile.heightCm,
    profile.goal,
  ]);

  // Keep daysPerWeek automatically synced whenever autoSplit is enabled
  useEffect(() => {
    if (profile.autoSplit && profile.daysPerWeek !== autoRec.recommendedDays) {
      setProfile((prev) => ({
        ...prev,
        daysPerWeek: autoRec.recommendedDays,
      }));
    }
  }, [profile.autoSplit, autoRec.recommendedDays, profile.daysPerWeek]);

  const goNext = () => {
    if (step < 3) {
      setDirection(1);
      setStep((s) => s + 1);
    } else {
      onComplete({
        ...profile,
        daysPerWeek: profile.autoSplit ? autoRec.recommendedDays : profile.daysPerWeek,
      });
    }
  };

  const goBack = () => {
    if (step > 1) {
      setDirection(-1);
      setStep((s) => s - 1);
    } else {
      onCancel();
    }
  };

  const projectedCalories = useMemo(() => {
    const base = (profile.weightKg || 78) * 33;
    if (profile.goal === 'fat_loss') return Math.round(base - 450);
    if (profile.goal === 'hypertrophy') return Math.round(base + 250);
    return Math.round(base);
  }, [profile.weightKg, profile.goal]);

  const projectedProtein = useMemo(() => {
    return Math.round((profile.weightKg || 78) * 2.1);
  }, [profile.weightKg]);

  const projectedBmi = useMemo(() => {
    const w = Number(profile.weightKg) || 78;
    const hMeters = (Number(profile.heightCm) || 175) / 100;
    return (w / (hMeters * hMeters)).toFixed(1);
  }, [profile.weightKg, profile.heightCm]);

  const selectedGoal = GOALS.find((g) => g.id === profile.goal) || GOALS[0];
  const selectedEquipment = EQUIPMENT.find((e) => e.id === profile.equipment) || EQUIPMENT[0];

  const slideVariants = {
    enter: (dir) => ({ opacity: 0, x: dir > 0 ? 32 : -32 }),
    center: { opacity: 1, x: 0 },
    exit: (dir) => ({ opacity: 0, x: dir > 0 ? -32 : 32 }),
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Full-Width Top Bar */}
      <header
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          height: '4rem',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          className="full-bleed-pad"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <button
            onClick={goBack}
            className="btn btn-outline"
            style={{ padding: '8px 16px', fontSize: '0.84rem' }}
          >
            <ArrowLeft size={15} />
            <span>{step === 1 ? 'Back to Landing' : 'Previous'}</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="label-kicker">CALIBRATION</span>
            <span className="font-mono" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              0{step} / 03
            </span>
            <button
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              style={{
                width: '34px',
                height: '34px',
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
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>
      </header>

      {/* Emerald Progress Line */}
      <div style={{ width: '100%', height: '2px', background: 'var(--border-subtle)' }}>
        <motion.div
          animate={{ width: `${(step / 3) * 100}%` }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ height: '100%', background: '#00E676' }}
        />
      </div>

      {/* Main 12-Column Asymmetric Split */}
      <main className="assessment-split-grid">
        {/* Left 7 Columns: Interactive Step Controls */}
        <div className="assessment-left-col">
          <div style={{ width: '100%' }}>
            <AnimatePresence mode="wait" custom={direction}>
              {step === 1 && (
                <motion.div
                  key="step1"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <Target size={16} style={{ color: 'var(--accent-emerald-text)' }} />
                    <span className="label-kicker">STEP 01 — OBJECTIVE & BIOMETRICS</span>
                  </div>
                  <h2 className="heading-section" style={{ marginBottom: '10px' }}>
                    Define your primary target.
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', fontSize: '0.95rem' }}>
                    We calibrate your weekly split, exercise selection, and caloric targets from this baseline.
                  </p>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                      gap: '12px',
                      marginBottom: '24px',
                    }}
                  >
                    {GOALS.map((g) => {
                      const active = profile.goal === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setProfile({ ...profile, goal: g.id })}
                          className="bento-card"
                          style={{
                            padding: '20px',
                            textAlign: 'left',
                            cursor: 'pointer',
                            borderColor: active ? '#00E676' : 'var(--border-subtle)',
                            background: active ? 'var(--card-selected-bg)' : 'var(--bg-card)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <span style={{ fontWeight: 700, fontSize: '1rem' }}>{g.title}</span>
                            {active && <Check size={16} style={{ color: 'var(--accent-emerald-text)' }} />}
                          </div>
                          <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                            {g.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    className="bento-card"
                    style={{
                      padding: '20px',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                      gap: '16px',
                    }}
                  >
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 600 }}>
                        Athlete Name
                      </label>
                      <input
                        className="input-dark"
                        value={profile.name}
                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 600 }}>
                        Age (yrs)
                      </label>
                      <input
                        type="number"
                        min={14}
                        max={90}
                        className="input-dark font-mono"
                        value={profile.age}
                        onChange={(e) => setProfile({ ...profile, age: Number(e.target.value) || 27 })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 600 }}>
                        Height (cm)
                      </label>
                      <input
                        type="number"
                        min={120}
                        max={230}
                        className="input-dark font-mono"
                        value={profile.heightCm || 175}
                        onChange={(e) => setProfile({ ...profile, heightCm: Number(e.target.value) || 175 })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 600 }}>
                        Weight (kg)
                      </label>
                      <input
                        type="number"
                        min={35}
                        max={250}
                        className="input-dark font-mono"
                        value={profile.weightKg}
                        onChange={(e) => setProfile({ ...profile, weightKg: Number(e.target.value) || 70 })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 600 }}>
                        Resting HR (bpm)
                      </label>
                      <input
                        type="number"
                        min={35}
                        max={120}
                        className="input-dark font-mono"
                        value={profile.restingHr}
                        onChange={(e) => setProfile({ ...profile, restingHr: Number(e.target.value) || 55 })}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <Dumbbell size={16} style={{ color: 'var(--accent-emerald-text)' }} />
                    <span className="label-kicker">STEP 02 — TRAINING ARCHITECTURE</span>
                  </div>
                  <h2 className="heading-section" style={{ marginBottom: '10px' }}>
                    Frequency & equipment.
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', fontSize: '0.95rem' }}>
                    Auto-calibrated for age {profile.age} and {profile.weightKg} kg (BMI {projectedBmi}), or override manually below.
                  </p>

                  {/* Auto-Recommended Split Card */}
                  <div
                    className="bento-card"
                    style={{
                      padding: '22px',
                      marginBottom: '16px',
                      borderColor: profile.autoSplit ? '#00E676' : 'var(--border-subtle)',
                      background: profile.autoSplit ? 'var(--card-selected-bg)' : 'var(--bg-card)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '10px',
                        marginBottom: '10px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Sparkles size={15} style={{ color: 'var(--accent-emerald-text)' }} />
                        <span className="label-kicker" style={{ color: 'var(--accent-emerald-text)' }}>
                          AUTO-RECOMMENDED FOR AGE {profile.age} • BMI {projectedBmi}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setProfile({
                            ...profile,
                            autoSplit: true,
                            daysPerWeek: autoRec.recommendedDays,
                          })
                        }
                        className="font-mono"
                        style={{
                          padding: '6px 12px',
                          borderRadius: '9999px',
                          border: profile.autoSplit ? '1px solid #00E676' : '1px solid var(--border-subtle)',
                          background: profile.autoSplit ? '#00E676' : 'var(--bg-primary)',
                          color: profile.autoSplit ? '#000000' : 'var(--text-primary)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {profile.autoSplit ? 'AUTO ACTIVE' : 'USE AUTO'}
                      </button>
                    </div>

                    <div style={{ fontWeight: 700, fontSize: '1.08rem', color: 'var(--text-primary)', marginBottom: '4px' }}>
                      {autoRec.splitName}
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                      {autoRec.reason}
                    </p>
                  </div>

                  {/* Manual Override Days Grid */}
                  <div className="bento-card" style={{ padding: '22px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                        Training Days Per Week
                      </span>
                      <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {profile.autoSplit ? 'AUTO-SELECTED' : 'MANUAL OVERRIDE'}
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                      {[3, 4, 5, 6].map((d) => {
                        const active = profile.daysPerWeek === d;
                        const isRec = autoRec.recommendedDays === d;
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() =>
                              setProfile({
                                ...profile,
                                autoSplit: d === autoRec.recommendedDays,
                                daysPerWeek: d,
                              })
                            }
                            style={{
                              padding: '14px 10px',
                              borderRadius: '12px',
                              border: active ? '1px solid #00E676' : '1px solid var(--border-subtle)',
                              background: active ? '#00E676' : 'var(--bg-primary)',
                              color: active ? '#000000' : 'var(--text-primary)',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '2px',
                            }}
                            className="font-mono"
                          >
                            <span>{d} DAYS</span>
                            {isRec && (
                              <span
                                style={{
                                  fontSize: '0.6rem',
                                  letterSpacing: '0.06em',
                                  opacity: active ? 0.85 : 0.7,
                                }}
                              >
                                BEST FIT
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                      gap: '12px',
                    }}
                  >
                    {EQUIPMENT.map((eq) => {
                      const active = profile.equipment === eq.id;
                      return (
                        <button
                          key={eq.id}
                          type="button"
                          onClick={() => setProfile({ ...profile, equipment: eq.id })}
                          className="bento-card"
                          style={{
                            padding: '20px',
                            textAlign: 'left',
                            cursor: 'pointer',
                            borderColor: active ? '#00E676' : 'var(--border-subtle)',
                            background: active ? 'var(--card-selected-bg)' : 'var(--bg-card)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <span style={{ fontWeight: 700, fontSize: '1rem' }}>{eq.title}</span>
                            {active && <Check size={16} style={{ color: 'var(--accent-emerald-text)' }} />}
                          </div>
                          <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{eq.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <Utensils size={16} style={{ color: 'var(--accent-emerald-text)' }} />
                    <span className="label-kicker">STEP 03 — FORGEFUEL & RECOVERY</span>
                  </div>
                  <h2 className="heading-section" style={{ marginBottom: '10px' }}>
                    Diet & sleep baseline.
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', fontSize: '0.95rem' }}>
                    ForgeFuel generates daily meal plans matched to your dietary preference and macro targets.
                  </p>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                      gap: '12px',
                      marginBottom: '16px',
                    }}
                  >
                    {DIET_TYPES.map((diet) => {
                      const active = profile.dietType === diet.id;
                      return (
                        <button
                          key={diet.id}
                          type="button"
                          onClick={() => setProfile({ ...profile, dietType: diet.id })}
                          className="bento-card"
                          style={{
                            padding: '22px',
                            textAlign: 'left',
                            cursor: 'pointer',
                            borderColor: active ? '#00E676' : 'var(--border-subtle)',
                            background: active ? 'var(--card-selected-bg)' : 'var(--bg-card)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>{diet.title}</span>
                            {active && <Check size={16} style={{ color: 'var(--accent-emerald-text)' }} />}
                          </div>
                          <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{diet.desc}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="bento-card" style={{ padding: '22px' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '12px' }}>
                      Nightly Sleep Target
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                      {[7.0, 7.5, 8.0, 8.5].map((hrs) => {
                        const active = profile.sleepTarget === hrs;
                        return (
                          <button
                            key={hrs}
                            type="button"
                            onClick={() => setProfile({ ...profile, sleepTarget: hrs })}
                            style={{
                              padding: '14px',
                              borderRadius: '12px',
                              border: active ? '1px solid #00E676' : '1px solid var(--border-subtle)',
                              background: active ? '#00E676' : 'var(--bg-primary)',
                              color: active ? '#000000' : 'var(--text-primary)',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                            className="font-mono"
                          >
                            {hrs.toFixed(1)}h
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Footer Action */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '32px' }}>
              <button
                onClick={goNext}
                className="btn btn-emerald"
                style={{ padding: '15px 32px', fontSize: '0.95rem' }}
              >
                <span>{step === 3 ? 'Generate My Dashboard' : 'Continue'}</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Real-Time Calibration Preview */}
        <aside className="assessment-right-col">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Studio Athlete Banner Image */}
            <div
              style={{
                position: 'relative',
                height: '210px',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                border: '1px solid var(--border-subtle)',
                background: '#000000',
              }}
            >
              <img
                src={heroAthleteImg}
                alt="Studio athlete calibration preview"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center 20%',
                  filter: 'contrast(1.2) brightness(0.85)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(180deg, rgba(0, 0, 0, 0.15) 0%, rgba(17, 17, 17, 0.92) 100%)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: '22px',
                  right: '22px',
                  bottom: '18px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  gap: '12px',
                }}
              >
                <div>
                  <div className="label-kicker" style={{ color: '#00E676', marginBottom: '4px' }}>
                    REAL-TIME CALIBRATION PREVIEW
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
                    {profile.name || 'Athlete'} • {profile.age || 27}y • {profile.weightKg || 78} kg
                  </div>
                </div>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: '#00E676',
                    background: 'rgba(0, 230, 118, 0.12)',
                    border: '1px solid rgba(0, 230, 118, 0.35)',
                    padding: '5px 10px',
                    borderRadius: '9999px',
                  }}
                >
                  LIVE SYNC
                </span>
              </div>
            </div>

            {/* Live-Updating Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
              <div
                className="bento-card"
                style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="label-kicker" style={{ fontSize: '0.66rem' }}>
                    DAILY CALORIES
                  </span>
                  <Flame size={15} style={{ color: 'var(--accent-emerald-text)' }} />
                </div>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={projectedCalories}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="font-mono"
                    style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1 }}
                  >
                    {projectedCalories.toLocaleString()}
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginLeft: '5px' }}>kcal</span>
                  </motion.div>
                </AnimatePresence>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Scaled to weight & goal
                </span>
              </div>

              <div
                className="bento-card"
                style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="label-kicker" style={{ fontSize: '0.66rem' }}>
                    PROTEIN TARGET
                  </span>
                  <Zap size={15} style={{ color: 'var(--accent-emerald-text)' }} />
                </div>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={projectedProtein}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="font-mono"
                    style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--accent-emerald-text)', lineHeight: 1.1 }}
                  >
                    {projectedProtein}
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginLeft: '4px' }}>g/day</span>
                  </motion.div>
                </AnimatePresence>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  2.1g per kg lean baseline
                </span>
              </div>
            </div>

            {/* Training Focus Summary Card */}
            <div
              className="bento-card"
              style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="label-kicker" style={{ fontSize: '0.68rem' }}>
                  TRAINING FOCUS
                </span>
                <Activity size={15} style={{ color: 'var(--accent-emerald-text)' }} />
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${selectedGoal.id}-${profile.daysPerWeek}-${selectedEquipment.id}-${profile.autoSplit}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
                    {selectedGoal.title}
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '14px' }}>
                    {profile.autoSplit ? autoRec.splitName : selectedGoal.desc}
                  </p>
                  <div
                    className="font-mono"
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px',
                      fontSize: '0.74rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span
                      style={{
                        padding: '5px 10px',
                        borderRadius: '9999px',
                        background: 'var(--bg-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {profile.daysPerWeek} DAYS / WK {profile.autoSplit ? '(AUTO)' : ''}
                    </span>
                    <span
                      style={{
                        padding: '5px 10px',
                        borderRadius: '9999px',
                        background: 'var(--bg-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {selectedEquipment.title.toUpperCase()}
                    </span>
                    <span
                      style={{
                        padding: '5px 10px',
                        borderRadius: '9999px',
                        background: 'var(--bg-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {profile.dietType === 'veg' ? 'VEGETARIAN' : 'NON-VEGETARIAN'}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Subtle Baseline Footer Telemetry */}
          <div
            className="font-mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '16px',
              borderTop: '1px solid var(--border-subtle)',
              fontSize: '0.74rem',
              color: 'var(--text-muted)',
            }}
          >
            <span>BMI {projectedBmi} • RHR {profile.restingHr} BPM</span>
            <span>SLEEP {(profile.sleepTarget || 8).toFixed(1)}H</span>
            <span style={{ color: 'var(--accent-emerald-text)' }}>READY TO GENERATE</span>
          </div>
        </aside>
      </main>
    </div>
  );
}