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
    makeExercise('s1', 'Box Squat / Goblet Squat', true, 'Quads & Functional Strength', ['Quadriceps', 'Gluteus Maximus'], ['Core'], { view: 'front', primary: ['quads'], secondary: ['abs'] }, [
      'Lower with control until hips lightly tap the box or bench.',
      'Stand up smoothly while driving evenly through your mid-foot.',
    ], { jointCalibrated: true }),
    makeExercise('s2', 'Machine Chest Press', true, 'Chest & Pressing Stability', ['Pectoralis Major'], ['Anterior Deltoids', 'Triceps'], { view: 'front', primary: ['chest'], secondary: ['shoulders'] }, [
      'Adjust seat so handles align with mid-chest and keep shoulders back.',
      'Press smoothly without aggressively locking out elbows.',
    ], { jointCalibrated: true }),
    makeExercise('s3', 'Chest-Supported Cable Row', true, 'Upper Back & Posture', ['Rhomboids', 'Mid Traps'], ['Latissimus Dorsi', 'Biceps'], { view: 'back', primary: ['upper_back'], secondary: ['lats'] }, [
      'Keep your chest braced against the pad to protect the lower back.',
      'Squeeze shoulder blades together for 1 full second on every rep.',
    ], { jointCalibrated: true }),
    makeExercise('s4', 'Seated Leg Curl', false, 'Hamstrings', ['Hamstrings'], ['Calves'], { view: 'back', primary: ['hamstrings'], secondary: ['calves'] }, [
      'Align knee joint with the machine pivot before curling.',
      'Pause briefly at full squeeze and return over 2–3 seconds.',
    ], { jointCalibrated: true }),
  ];

  const seniorDayB = [
    makeExercise('s5', 'Leg Press (45° Controlled)', true, 'Quads & Glutes', ['Quadriceps', 'Gluteus Maximus'], ['Hamstrings'], { view: 'front', primary: ['quads'], secondary: ['calves'] }, [
      'Place feet shoulder-width apart and keep lower back glued to the pad.',
      'Press evenly without locking out knees.',
    ], { jointCalibrated: true }),
    makeExercise('s6', 'Neutral-Grip Lat Pulldown', true, 'Lats & Upper Back', ['Latissimus Dorsi'], ['Biceps', 'Rhomboids'], { view: 'back', primary: ['lats'], secondary: ['upper_back'] }, [
      'Use a neutral-grip handle to keep shoulders in a comfortable track.',
      'Pull smoothly to upper chest and control the return.',
    ], { jointCalibrated: true }),
    makeExercise('s7', 'Dumbbell Farmer’s Carry', false, 'Grip, Core & Bone Density', ['Forearms', 'Traps', 'Core'], ['Glutes', 'Shoulders'], { view: 'front', primary: ['abs'], secondary: ['shoulders'] }, [
      'Hold moderate dumbbells at your sides with tall posture.',
      'Walk slowly for 30–40 seconds keeping ribs stacked over hips.',
    ], { targetReps: '35s walk', jointCalibrated: true }),
    makeExercise('s8', 'Seated Cable Face Pulls', false, 'Rear Delts & Shoulder Health', ['Rear Deltoids', 'Mid Traps'], ['External Rotators'], { view: 'back', primary: ['shoulders', 'upper_back'], secondary: [] }, [
      'Pull the rope toward your forehead with thumbs pointing back.',
      'Focus on smooth control rather than heavy weight.',
    ], { targetReps: '15', jointCalibrated: true }),
  ];

  const seniorDayC = [
    makeExercise('s9', 'Dumbbell Romanian Deadlift (Light)', true, 'Posterior Chain & Hip Hinge', ['Hamstrings', 'Glutes'], ['Lower Back'], { view: 'back', primary: ['hamstrings', 'glutes'], secondary: [] }, [
      'Keep a soft bend in knees and slide dumbbells along your thighs.',
      'Stop as soon as you feel a clean hamstring stretch, then stand tall.',
    ], { jointCalibrated: true }),
    makeExercise('s10', 'Incline Dumbbell Press (30°)', true, 'Upper Chest & Shoulders', ['Clavicular Pectorals'], ['Anterior Deltoids', 'Triceps'], { view: 'front', primary: ['chest'], secondary: ['shoulders'] }, [
      'Tuck elbows slightly (~30–45°) to stay easy on the shoulders.',
      'Lower with a controlled 2–3 second tempo.',
    ], { jointCalibrated: true }),
    makeExercise('s11', 'Standing Calf Raises', false, 'Ankle Stability & Balance', ['Gastrocnemius', 'Soleus'], [], { view: 'back', primary: ['calves'], secondary: [] }, [
      'Hold a rail for balance if needed and pause 1 second at top and bottom.',
    ], { targetReps: '12–15', jointCalibrated: true }),
    makeExercise('s12', 'Dead Bug / Pallof Press', false, 'Core Stability', ['Rectus Abdominis', 'Obliques'], [], { view: 'front', primary: ['abs'], secondary: [] }, [
      'Brace core gently to keep lower back neutral with zero twisting.',
    ], { targetReps: '10 / side', jointCalibrated: true }),
  ];

  // --- Standard / Younger & Mid-Age Exercise Blocks ---
  const upperExercises = [
    bio.isJointCalibrated
      ? makeExercise('ex1', 'Incline Dumbbell Press', true, 'Upper Chest', ['Clavicular Pectorals', 'Anterior Deltoids'], ['Triceps Brachii'], { view: 'front', primary: ['chest'], secondary: ['shoulders'] }, [
          'Set bench to 30° and tuck elbows slightly in the scapular plane.',
          'Control a 3-second eccentric and press smoothly.',
        ], { jointCalibrated: true })
      : makeExercise('ex1', 'Incline Barbell Press', true, 'Upper Chest', ['Clavicular Pectorals', 'Anterior Deltoids'], ['Triceps Brachii', 'Serratus Anterior'], { view: 'front', primary: ['chest'], secondary: ['shoulders'] }, [
          'Set bench to 30° and retract shoulder blades firmly into the pad.',
          'Lower under a 3-second eccentric and drive feet into the floor.',
        ]),
    makeExercise('ex2', bio.isJointCalibrated ? 'Chest-Supported Row' : 'Weighted Pull-Ups', true, 'Lats & Upper Back', ['Latissimus Dorsi', 'Rhomboids'], ['Biceps Brachii', 'Rear Deltoids'], { view: 'back', primary: ['lats', 'upper_back'], secondary: ['shoulders'] }, [
      'Drive elbows down toward your hips and hold peak contraction for 1 second.',
      'Control the full stretch on every rep.',
    ], { jointCalibrated: bio.isJointCalibrated }),
    makeExercise('ex3', 'Seated Dumbbell Press', false, 'Anterior Delts', ['Anterior Deltoids', 'Lateral Deltoids'], ['Triceps Brachii'], { view: 'front', primary: ['shoulders'], secondary: ['chest'] }, [
      'Tuck elbows ~30° forward and press overhead smoothly without clanking.',
    ]),
    makeExercise('ex4', 'Chest-Supported Cable Row', false, 'Rhomboids & Mid Traps', ['Rhomboids', 'Mid Traps'], ['Latissimus Dorsi', 'Biceps'], { view: 'back', primary: ['upper_back'], secondary: ['lats'] }, [
      'Pull handles toward lower sternum while squeezing shoulder blades together.',
    ]),
  ];

  const lowerExercises = [
    bio.isJointCalibrated
      ? makeExercise('ex5', 'Leg Press (45° Controlled)', true, 'Quads & Glutes', ['Quadriceps', 'Gluteus Maximus'], ['Adductors', 'Hamstrings'], { view: 'front', primary: ['quads'], secondary: ['calves'] }, [
          'Keep lower back glued to the pad and press evenly through mid-foot.',
        ], { jointCalibrated: true })
      : makeExercise('ex5', 'Barbell Back Squat', true, 'Quads & Glutes', ['Quadriceps', 'Gluteus Maximus'], ['Adductors', 'Erector Spinae', 'Core'], { view: 'front', primary: ['quads'], secondary: ['abs', 'calves'] }, [
          'Brace 360° before unracking and track knees over toes.',
        ]),
    makeExercise('ex6', 'Romanian Deadlift', false, 'Hamstrings', ['Hamstrings', 'Gluteus Maximus'], ['Erector Spinae'], { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['upper_back'] }, [
      'Push hips straight back while keeping the bar close to your thighs.',
    ]),
    makeExercise('ex7', bio.isJointCalibrated ? 'Seated Leg Curl' : 'Bulgarian Split Squat', false, bio.isJointCalibrated ? 'Hamstrings' : 'Unilateral Quads',