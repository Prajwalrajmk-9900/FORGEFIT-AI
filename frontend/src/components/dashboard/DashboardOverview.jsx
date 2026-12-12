import React, { useMemo } from 'react';
import { ArrowRight, Flame, Heart, Moon, Zap, Dumbbell, Utensils, Sparkles } from 'lucide-react';
import { MetricRing } from './MetricRings';
import workoutStrengthImg from '../../assets/workout-strength.jpg';
import mealProteinImg from '../../assets/meal-protein.jpg';
import { generatePersonalizedPlan } from '../../utils/workoutEngine';

const GOAL_LABELS = {
  hypertrophy: 'Lean Hypertrophy',
  fat_loss: 'Metabolic Cut',
  athletic: 'Athletic Power',
  longevity: 'Longevity & HRV',
};

export default function DashboardOverview({
  profile,
  completedExercisesCount,
  totalExercisesCount,
  loggedCalories,
  targetCalories,
  loggedProtein = 0,
  targetProtein = 164,
  onNavigateTab,
}) {
  const { biometrics, sessions, cardioProtocol, coachSummary } = useMemo(
    () => generatePersonalizedPlan(profile),
    [profile]
  );

  const recoveryScore =
    profile?.restingHr && profile.restingHr <= 55
      ? biometrics.ageAdjustedRecovery
      : Math.max(78, biometrics.ageAdjustedRecovery - 7);
  const completionRatio = totalExercisesCount > 0 ? completedExercisesCount / totalExercisesCount : 0;
  const strainScore = Number((9.6 + completionRatio * 8.4).toFixed(1));
  const sleepPerf = Math.min(98, Math.round(((profile?.sleepTarget || 8) / 8.5) * 94));
  const goalLabel = GOAL_LABELS[profile?.goal] || 'Lean Hypertrophy';
  const dietLabel = profile?.dietType === 'veg' ? 'Veg' : 'Non-Veg';
  const primarySession = sessions[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '4px',
        }}
      >
        <div>
          <div className="label-kicker" style={{ marginBottom: '6px' }}>
            DAILY PERFORMANCE BRIEF • {goalLabel.toUpperCase()}
          </div>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: 800, letterSpacing: '-0.03em' }}>
            Good morning, {profile?.name || 'Athlete'}.
          </h1>
        </div>
        <div
          className="bento-card"
          style={{
            padding: '10px 16px',
            borderRadius: '9999px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.82rem',
          }}
        >
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: '#00E676',
            }}
          />
          <span style={{ color: 'var(--text-secondary)' }}>Readiness:</span>
          <span className="font-mono" style={{ color: 'var(--accent-emerald-text)', fontWeight: 700 }}>
            PEAK GREEN
          </span>
        </div>
      </div>

      {/* One-Line AI Coach Calibration Summary Banner */}
      <div
        className="bento-card"
        style={{
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          borderColor: 'var(--accent-emerald-border)',
          background: 'var(--bg-card)',
        }}
      >
        <Sparkles size={16} style={{ color: 'var(--accent-emerald-text)', flexShrink: 0 }} />
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.45, margin: 0 }}>
          <strong style={{ color: 'var(--text-primary)', fontWeight: 700 }}>Coach Calibration: </strong>
          {coachSummary}
        </p>
      </div>

      {/* Top Bento Grid: WHOOP-style SVG Rings + Biometric Cards */}
      <div className="bento-grid-12">
        {/* Rings Overview Card */}
        <div
          className="bento-card bento-span-8-md-12"
          style={{
            gridColumn: 'span 8',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '24px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span className="label-kicker">HEALTH OVERVIEW</span>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: '4px' }}>
                WHOOP-Calibrated Telemetry Rings
              </h2>
            </div>
            <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              SYNCED 2M AGO
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '24px',
              alignItems: 'center',
              padding: '8px 0',
            }}
          >
            <MetricRing
              value={recoveryScore}
              max={100}
              color="#00E676"
              label="Recovery"
              sublabel="HRV + RHR"
            />
            <MetricRing
              value={strainScore}
              max={21}
              color="var(--text-primary)"
              label="Day Strain"
              displayValue={strainScore.toFixed(1)}
              sublabel="Target 16.0"
            />
            <MetricRing
              value={sleepPerf}
              max={100}
              color="var(--text-secondary)"
              label="Sleep"
              sublabel={`${(profile?.sleepTarget || 8).toFixed(1)}h Goal`}
            />
          </div>
        </div>

        {/* 4 Compact Biometric Bento Tiles */}
        <div
          className="bento-span-4-md-12"
          style={{
            gridColumn: 'span 4',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '16px',
          }}
        >
          <div className="bento-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600 }}>
              <span>HRV</span>
              <Zap size={14} style={{ color: 'var(--accent-emerald-text)' }} />
            </div>
            <div>
              <div className="font-mono" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
                84 <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>ms</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--accent-emerald-text)', marginTop: '2px' }}>+9% vs 7d</div>
            </div>
          </div>

          <div className="bento-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600 }}>
              <span>RESTING HR</span>
              <Heart size={14} style={{ color: 'var(--text-primary)' }} />
            </div>
            <div>
              <div className="font-mono" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
                {profile?.restingHr || 52} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>bpm</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Optimal zone</div>
            </div>
          </div>

          <div className="bento-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600 }}>
              <span>BURN</span>
              <Flame size={14} style={{ color: 'var(--accent-emerald-text)' }} />
            </div>
            <div>
              <div className="font-mono" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
                2,480
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>kcal active</div>
            </div>
          </div>

          <div className="bento-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600 }}>
              <span>SLEEP DEBT</span>
              <Moon size={14} style={{ color: 'var(--text-secondary)' }} />
            </div>
            <div>
              <div className="font-mono" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
                0.2<span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>h</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--accent-emerald-text)', marginTop: '2px' }}>Cleared</div>
            </div>
          </div>
        </div>

        {/* Today's Workout Photo Bento Card */}
        <div
          onClick={() => onNavigateTab('workout')}
          className="bento-card bento-card-interactive bento-span-6-md-12"
          style={{
            gridColumn: 'span 6',
            position: 'relative',
            overflow: 'hidden',
            minHeight: '260px',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            cursor: 'pointer',
          }}
        >
          <img
            src={workoutStrengthImg}
            alt="Today's Strength Session"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'contrast(1.1) brightness(0.55)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(18,18,18,0.2) 0%, rgba(18,18,18,0.95) 100%)',
            }}
          />

          <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="label-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#00E676' }}>
              <Dumbbell size={13} /> TODAY'S TRAINING
            </span>
            <span className="font-mono" style={{ fontSize: '0.8rem', color: '#FFFFFF', background: 'rgba(0,0,0,0.65)', padding: '5px 10px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.1)' }}>
              {completedExercisesCount}/{totalExercisesCount} DONE
            </span>
          </div>

          <div style={{ position: 'relative', zIndex: 2, color: '#FFFFFF' }}>
            <h3 style={{ fontSize: '1.45rem', fontWeight: 700, marginBottom: '6px' }}>
              {primarySession.title}
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#D4D4D8', fontSize: '0.88rem' }}>
              <span>
                {profile?.daysPerWeek || 4}-Day Split • {cardioProtocol ? `Zone 2 ${biometrics.zone2Low}–${biometrics.zone2High} BPM` : `BMI ${biometrics.bmi} Calibrated`}
              </span>
              <span style={{ color: '#00E676', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                Open Session <ArrowRight size={15} />
              </span>
            </div>
          </div>
        </div>

        {/* Today's ForgeFuel Nutrition Photo Bento Card */}
        <div
          onClick={() => onNavigateTab('nutrition')}
          className="bento-card bento-card-interactive bento-span-6-md-12"
          style={{
            gridColumn: 'span 6',
            position: 'relative',
            overflow: 'hidden',
            minHeight: '260px',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            cursor: 'pointer',
          }}
        >
          <img
            src={mealProteinImg}
            alt="Today's ForgeFuel Protocol"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'contrast(1.1) brightness(0.55)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(18,18,18,0.2) 0%, rgba(18,18,18,0.95) 100%)',
            }}
          />

          <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="label-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#00E676' }}>
              <Utensils size={13} /> FORGEFUEL • {dietLabel.toUpperCase()}
            </span>
            <span className="font-mono" style={{ fontSize: '0.8rem', color: '#00E676', background: 'rgba(0,0,0,0.65)', padding: '5px 10px', borderRadius: '9999px', border: '1px solid rgba(0,230,118,0.25)' }}>
              {loggedCalories} / {targetCalories} KCAL
            </span>
          </div>

          <div style={{ position: 'relative', zIndex: 2, color: '#FFFFFF' }}>
            <h3 style={{ fontSize: '1.45rem', fontWeight: 700, marginBottom: '6px' }}>
              Daily Precision Meal Plan
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#D4D4D8', fontSize: '0.88rem' }}>
              <span>{loggedProtein}g / {targetProtein}g Protein • {profile?.dietType === 'veg' ? 'Oats, Lentils & Tofu' : 'Eggs, Chicken & Rice'}</span>
              <span style={{ color: '#00E676', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                Log Meals <ArrowRight size={15} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
