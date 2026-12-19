import workoutStrengthImg from '../assets/workout-strength.jpg';
import heroAthleteImg from '../assets/hero-athlete.jpg';

const GOAL_LABELS = {
  hypertrophy: 'Lean Hypertrophy',
  fat_loss: 'Metabolic Cut',
  athletic: 'Athletic Power',
  longevity: 'Longevity & HRV',
};

/**
 * Computes BMI, age-adjusted Max HR, Zone 2 BPM bounds, and calibration flags.
 */
export function calculateBiometrics(profile = {}) {
  const age = Math.max(14, Math.min(90, Number(profile?.age) || 27));
  const weightKg = Math.max(35, Number(profile?.weightKg) || 78);
  const heightCm = Math.max(120, Number(profile?.heightCm) || 175);
  const bmi = Number((weightKg / Math.pow(heightCm / 100, 2)).toFixed(1));
  const maxHr = 220 - age;
  const zone2Low = Math.round(maxHr * 0.65);
  const zone2High = Math.round(maxHr * 0.75);
  const goal = profile?.goal || 'hypertrophy';

  const isJointCalibrated = bmi >= 28 || age >= 50 || goal === 'fat_loss';
  const needsCardio = bmi >= 26 || age >= 45 || goal === 'fat_loss';
  const ageAdjustedRecovery = age >= 50 ? 86 : age >= 35 ? 89 : 93;

  return {
    age,
    weightKg,
    heightCm,
    bmi,
    maxHr,
    zone2Low,
    zone2High,
    goal,
    goalLabel: GOAL_LABELS[goal] || 'Lean Hypertrophy',
    isJointCalibrated,
    needsCardio,
    ageAdjustedRecovery,
  };
}

/**
 * Automatically recommends the weekly training split based on age, BMI, and goal.
 */
export function recommendSplitByBiometrics(profile = {}) {
  const bio = calculateBiometrics(profile);

  if (bio.age >= 50 || bio.bmi >= 30) {
    return {
      recommendedDays: 3,
      tier: 'senior',
      splitName: '3-Day Full Body (Joint-Friendly & Bone Health)',
      reason: `At age ${bio.age} (BMI ${bio.bmi}), 3 full-body sessions spaced 48h apart prioritize joint safety, bone density, and full recovery.`,
    };
  }

  if (bio.age >= 35 || bio.bmi >= 27 || bio.goal === 'longevity') {
    return {
      recommendedDays: 4,
      tier: 'mid',
      splitName: '4-Day Upper / Lower / Push / Pull',
      reason: `At age ${bio.age} (BMI ${bio.bmi}), 4 days balances progressive overload with mid-week recovery.`,
    };
  }

  return {
    recommendedDays: bio.goal === 'hypertrophy' ? 5 : 4,
    tier: 'young',
    splitName: bio.goal === 'hypertrophy' ? '5-Day Upper / Lower / PPL' : '4-Day Performance Split',
    reason: `At age ${bio.age} (BMI ${bio.bmi}), your recovery profile supports higher weekly training volume and compound lifts.`,
  };
}

function getRestAndReps(goal, age, isCompound) {
  const ageBump = age >= 50 ? 30 : age >= 35 ? 15 : 0;
  if (age >= 50) {
    return {
      restSeconds: (isCompound ? 120 : 90) + ageBump,
      repRange: isCompound ? '10–12' : '12–15',
      rpe: '7.5',
    };
  }
  if (goal === 'fat_loss') {
    return {
      restSeconds: (isCompound ? 75 : 60) + ageBump,
      repRange: isCompound ? '10–12' : '12–15',
      rpe: age >= 40 ? '7.5' : '8.0',
    };
  }
  if (goal === 'athletic') {
    return {
      restSeconds: (isCompound ? 120 : 90) + ageBump,
      repRange: isCompound ? '5–6' : '8–10',
      rpe: age >= 40 ? '8.0' : '8.5',
    };
  }
  if (goal === 'longevity') {
    return {
      restSeconds: 90 + ageBump,
      repRange: '10–12',
      rpe: '7.5',
    };
  }
  return {
    restSeconds: (isCompound ? 120 : 90) + ageBump,
    repRange: isCompound ? '8–10' : '10–12',
    rpe: age >= 40 ? '8.0' : '8.5',
  };
}

/**
 * Generates an age- and weight-tailored workout plan (3, 4, 5, or 6 days).
 */
export function generatePersonalizedPlan(profile = {}) {
  const bio = calculateBiometrics(profile);
  const autoSplit = recommendSplitByBiometrics(profile);
  const daysPerWeek = profile?.autoSplit
    ? autoSplit.recommendedDays
    : Math.max(3, Math.min(6, Number(profile?.daysPerWeek) || autoSplit.recommendedDays));

  const setsCompound = bio.age >= 50 || bio.goal === 'longevity' ? 3 : 4;
  const setsAccessory = bio.age >= 50 ? 2 : 3;

  const compoundTuning = getRestAndReps(bio.goal, bio.age, true);
  const accessoryTuning = getRestAndReps(bio.goal, bio.age, false);

  const makeExercise = (
    id,
    name,
    isCompound,
    muscle,
    primaryMuscles,
    secondaryMuscles,
    muscleZones,
    formCues,
    overrides = {}
  ) => {
    const tuning = isCompound ? compoundTuning : accessoryTuning;
    const targetSets = overrides.targetSets ?? (isCompound ? setsCompound : setsAccessory);
    const targetReps = overrides.targetReps ?? tuning.repRange;
    const restSeconds = overrides.restSeconds ?? tuning.restSeconds;
    return {
      id,
      name,
      jointCalibrated: overrides.jointCalibrated ?? bio.isJointCalibrated,
      targetSets,
      sets: `${targetSets} × ${targetReps}`,
      targetReps,
      restSeconds,
      rest: `${restSeconds}s`,
      rpe: overrides.rpe ?? tuning.rpe,
      muscle,
      primaryMuscles,
      secondaryMuscles,
      muscleZones,
      formCues,
    };
  };

  // --- Age 50+ / High-BMI Joint-Friendly Full Body Blocks ---
  const seniorDayA = [
    makeExercise(
      's1',
      'Box Squat / Goblet Squat',
      true,
      'Quads & Functional Strength',
      ['Quadriceps', 'Gluteus Maximus'],
      ['Core'],
      { view: 'front', primary: ['quads'], secondary: ['abs'] },
      [
        'Lower with control until hips lightly tap the box or bench.',
        'Stand up smoothly while driving evenly through your mid-foot.',
      ],
      { jointCalibrated: true }
    ),
    makeExercise(
      's2',
      'Machine Chest Press',
      true,
      'Chest & Pressing Stability',
      ['Pectoralis Major'],
      ['Anterior Deltoids', 'Triceps'],
      { view: 'front', primary: ['chest'], secondary: ['shoulders'] },
      [
        'Adjust seat so handles align with mid-chest and keep shoulders back.',
        'Press smoothly without aggressively locking out elbows.',
      ],
      { jointCalibrated: true }
    ),
    makeExercise(
      's3',
      'Chest-Supported Cable Row',
      true,
      'Upper Back & Posture',
      ['Rhomboids', 'Mid Traps'],
      ['Latissimus Dorsi', 'Biceps'],
      { view: 'back', primary: ['upper_back'], secondary: ['lats'] },
      [
        'Keep your chest braced against the pad to protect the lower back.',
        'Squeeze shoulder blades together for 1 full second on every rep.',
      ],
      { jointCalibrated: true }
    ),
    makeExercise(
      's4',
      'Seated Leg Curl',
      false,
      'Hamstrings',
      ['Hamstrings'],
      ['Calves'],
      { view: 'back', primary: ['hamstrings'], secondary: ['calves'] },
      [
        'Align knee joint with the machine pivot before curling.',
        'Pause briefly at full squeeze and return over 2–3 seconds.',
      ],
      { jointCalibrated: true }
    ),
  ];

  const seniorDayB = [
    makeExercise(
      's5',
      'Leg Press (45° Controlled)',
      true,
      'Quads & Glutes',
      ['Quadriceps', 'Gluteus Maximus'],
      ['Hamstrings'],
      { view: 'front', primary: ['quads'], secondary: ['calves'] },
      [
        'Place feet shoulder-width apart and keep lower back glued to the pad.',
        'Press evenly without locking out knees.',
      ],
      { jointCalibrated: true }
    ),
    makeExercise(
      's6',
      'Neutral-Grip Lat Pulldown',
      true,
      'Lats & Upper Back',
      ['Latissimus Dorsi'],
      ['Biceps', 'Rhomboids'],
      { view: