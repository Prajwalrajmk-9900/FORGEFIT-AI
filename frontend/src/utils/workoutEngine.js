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
      { view: 'back', primary: ['lats'], secondary: ['upper_back'] },
      [
        'Use a neutral-grip handle to keep shoulders in a comfortable track.',
        'Pull smoothly to upper chest and control the return.',
      ],
      { jointCalibrated: true }
    ),
    makeExercise(
      's7',
      'Dumbbell Farmer’s Carry',
      false,
      'Grip, Core & Bone Density',
      ['Forearms', 'Traps', 'Core'],
      ['Glutes', 'Shoulders'],
      { view: 'front', primary: ['abs'], secondary: ['shoulders'] },
      [
        'Hold moderate dumbbells at your sides with tall posture.',
        'Walk slowly for 30–40 seconds keeping ribs stacked over hips.',
      ],
      { targetReps: '35s walk', jointCalibrated: true }
    ),
    makeExercise(
      's8',
      'Seated Cable Face Pulls',
      false,
      'Rear Delts & Shoulder Health',
      ['Rear Deltoids', 'Mid Traps'],
      ['External Rotators'],
      { view: 'back', primary: ['shoulders', 'upper_back'], secondary: [] },
      [
        'Pull the rope toward your forehead with thumbs pointing back.',
        'Focus on smooth control rather than heavy weight.',
      ],
      { targetReps: '15', jointCalibrated: true }
    ),
  ];

  const seniorDayC = [
    makeExercise(
      's9',
      'Dumbbell Romanian Deadlift (Light)',
      true,
      'Posterior Chain & Hip Hinge',
      ['Hamstrings', 'Glutes'],
      ['Lower Back'],
      { view: 'back', primary: ['hamstrings', 'glutes'], secondary: [] },
      [
        'Keep a soft bend in knees and slide dumbbells along your thighs.',
        'Stop as soon as you feel a clean hamstring stretch, then stand tall.',
      ],
      { jointCalibrated: true }
    ),
    makeExercise(
      's10',
      'Incline Dumbbell Press (30°)',
      true,
      'Upper Chest & Shoulders',
      ['Clavicular Pectorals'],
      ['Anterior Deltoids', 'Triceps'],
      { view: 'front', primary: ['chest'], secondary: ['shoulders'] },
      [
        'Tuck elbows slightly (~30–45°) to stay easy on the shoulders.',
        'Lower with a controlled 2–3 second tempo.',
      ],
      { jointCalibrated: true }
    ),
    makeExercise(
      's11',
      'Standing Calf Raises',
      false,
      'Ankle Stability & Balance',
      ['Gastrocnemius', 'Soleus'],
      [],
      { view: 'back', primary: ['calves'], secondary: [] },
      [
        'Hold a rail for balance if needed and pause 1 second at top and bottom.',
      ],
      { targetReps: '12–15', jointCalibrated: true }
    ),
    makeExercise(
      's12',
      'Dead Bug / Pallof Press',
      false,
      'Core Stability',
      ['Rectus Abdominis', 'Obliques'],
      [],
      { view: 'front', primary: ['abs'], secondary: [] },
      [
        'Brace core gently to keep lower back neutral with zero twisting.',
      ],
      { targetReps: '10 / side', jointCalibrated: true }
    ),
  ];

  // --- Standard / Younger & Mid-Age Exercise Blocks ---
  const upperExercises = [
    bio.isJointCalibrated
      ? makeExercise(
          'ex1',
          'Incline Dumbbell Press',
          true,
          'Upper Chest',
          ['Clavicular Pectorals', 'Anterior Deltoids'],
          ['Triceps Brachii'],
          { view: 'front', primary: ['chest'], secondary: ['shoulders'] },
          [
            'Set bench to 30° and tuck elbows slightly in the scapular plane.',
            'Control a 3-second eccentric and press smoothly.',
          ],
          { jointCalibrated: true }
        )
      : makeExercise(
          'ex1',
          'Incline Barbell Press',
          true,
          'Upper Chest',
          ['Clavicular Pectorals', 'Anterior Deltoids'],
          ['Triceps Brachii', 'Serratus Anterior'],
          { view: 'front', primary: ['chest'], secondary: ['shoulders'] },
          [
            'Set bench to 30° and retract shoulder blades firmly into the pad.',
            'Lower under a 3-second eccentric and drive feet into the floor.',
          ]
        ),
    makeExercise(
      'ex2',
      bio.isJointCalibrated ? 'Chest-Supported Row' : 'Weighted Pull-Ups',
      true,
      'Lats & Upper Back',
      ['Latissimus Dorsi', 'Rhomboids'],
      ['Biceps Brachii', 'Rear Deltoids'],
      { view: 'back', primary: ['lats', 'upper_back'], secondary: ['shoulders'] },
      [
        'Drive elbows down toward your hips and hold peak contraction for 1 second.',
        'Control the full stretch on every rep.',
      ],
      { jointCalibrated: bio.isJointCalibrated }
    ),
    makeExercise(
      'ex3',
      'Seated Dumbbell Press',
      false,
      'Anterior Delts',
      ['Anterior Deltoids', 'Lateral Deltoids'],
      ['Triceps Brachii'],
      { view: 'front', primary: ['shoulders'], secondary: ['chest'] },
      ['Tuck elbows ~30° forward and press overhead smoothly without clanking.']
    ),
    makeExercise(
      'ex4',
      'Chest-Supported Cable Row',
      false,
      'Rhomboids & Mid Traps',
      ['Rhomboids', 'Mid Traps'],
      ['Latissimus Dorsi', 'Biceps'],
      { view: 'back', primary: ['upper_back'], secondary: ['lats'] },
      ['Pull handles toward lower sternum while squeezing shoulder blades together.']
    ),
  ];

  const lowerExercises = [
    bio.isJointCalibrated
      ? makeExercise(
          'ex5',
          'Leg Press (45° Controlled)',
          true,
          'Quads & Glutes',
          ['Quadriceps', 'Gluteus Maximus'],
          ['Adductors', 'Hamstrings'],
          { view: 'front', primary: ['quads'], secondary: ['calves'] },
          ['Keep lower back glued to the pad and press evenly through mid-foot.'],
          { jointCalibrated: true }
        )
      : makeExercise(
          'ex5',
          'Barbell Back Squat',
          true,
          'Quads & Glutes',
          ['Quadriceps', 'Gluteus Maximus'],
          ['Adductors', 'Erector Spinae', 'Core'],
          { view: 'front', primary: ['quads'], secondary: ['abs', 'calves'] },
          ['Brace 360° before unracking and track knees over toes.']
        ),
    makeExercise(
      'ex6',
      'Romanian Deadlift',
      false,
      'Hamstrings',
      ['Hamstrings', 'Gluteus Maximus'],
      ['Erector Spinae'],
      { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['upper_back'] },
      ['Push hips straight back while keeping the bar close to your thighs.']
    ),
    bio.isJointCalibrated
      ? makeExercise(
          'ex7',
          'Seated Leg Curl',
          false,
          'Hamstrings',
          ['Hamstrings'],
          ['Gastrocnemius'],
          { view: 'back', primary: ['hamstrings'], secondary: ['calves'] },
          ['Control a 2–3 second return on every rep.'],
          { targetReps: accessoryTuning.repRange, jointCalibrated: true }
        )
      : makeExercise(
          'ex7',
          'Bulgarian Split Squat',
          false,
          'Unilateral Quads',
          ['Quadriceps', 'Gluteus Medius'],
          ['Gluteus Maximus'],
          { view: 'front', primary: ['quads'], secondary: ['abs'] },
          ['Lean torso slightly forward and sink straight down.'],
          { targetReps: '10 / leg', jointCalibrated: false }
        ),
    makeExercise(
      'ex8',
      'Hanging Leg Raises',
      false,
      'Core & Hip Flexors',
      ['Rectus Abdominis', 'Obliques'],
      ['Forearms'],
      { view: 'front', primary: ['abs'], secondary: [] },
      ['Curl pelvis upward toward ribs and lower slowly with zero swinging.'],
      { targetReps: '12–15', restSeconds: 60 }
    ),
  ];

  const pushExercises = [
    makeExercise(
      'ex9',
      bio.isJointCalibrated ? 'Machine Chest Press' : 'Flat Dumbbell Bench Press',
      true,
      'Mid Chest',
      ['Pectoralis Major'],
      ['Anterior Deltoids', 'Triceps'],
      { view: 'front', primary: ['chest'], secondary: ['shoulders'] },
      ['Keep shoulder blades pinned back and lower smoothly at ~45° elbow angle.']
    ),
    makeExercise(
      'ex10',
      'Cable Lateral Raises',
      false,
      'Side Delts',
      ['Lateral Deltoids'],
      ['Upper Traps'],
      { view: 'front', primary: ['shoulders'], secondary: [] },
      ['Sweep arm out in the scapular plane until parallel with the floor.'],
      { targetReps: '12–15', restSeconds: 60 }
    ),
    makeExercise(
      'ex11',
      'Incline Cable Flyes',
      false,
      'Upper Chest',
      ['Clavicular Pectorals'],
      ['Anterior Deltoids'],
      { view: 'front', primary: ['chest'], secondary: ['shoulders'] },
      ['Keep a soft fixed bend in elbows and squeeze for 1 second at the top.'],
      { targetReps: '12–15', restSeconds: 60 }
    ),
    makeExercise(
      'ex12',
      'Rope Triceps Pushdown',
      false,
      'Triceps',
      ['Triceps Brachii'],
      ['Forearms'],
      { view: 'back', primary: ['arms'], secondary: [] },
      ['Pin elbows to ribs and spread the rope apart at full extension.'],
      { targetReps: '12–15', restSeconds: 60 }
    ),
  ];

  const pullExercises = [
    makeExercise(
      'ex13',
      'Wide-Grip Lat Pulldown',
      true,
      'Lats',
      ['Latissimus Dorsi'],
      ['Biceps Brachii', 'Rhomboids'],
      { view: 'back', primary: ['lats'], secondary: ['upper_back'] },
      ['Pull bar down to upper sternum while driving elbows toward hips.']
    ),
    makeExercise(
      'ex14',
      'Single-Arm Dumbbell Row',
      true,
      'Lats & Mid Back',
      ['Latissimus Dorsi', 'Rhomboids'],
      ['Biceps'],
      { view: 'back', primary: ['lats', 'upper_back'], secondary: [] },
      ['Pull dumbbell back toward your hip pocket with neutral spine.'],
      { targetReps: '10 / side' }
    ),
    makeExercise(
      'ex15',
      'Cable Face Pulls',
      false,
      'Rear Delts & Upper Back',
      ['Rear Deltoids', 'Mid Traps'],
      ['External Rotators'],
      { view: 'back', primary: ['shoulders', 'upper_back'], secondary: [] },
      ['Pull toward forehead while externally rotating forearms.'],
      { targetReps: '15', restSeconds: 60 }
    ),
    makeExercise(
      'ex16',
      'Hammer Curls',
      false,
      'Biceps & Brachialis',
      ['Brachialis', 'Biceps Brachii'],
      ['Forearms'],
      { view: 'front', primary: ['arms'], secondary: [] },
      ['Keep elbows pinned with a neutral grip and lower slowly.'],
      { targetReps: '10–12', restSeconds: 60 }
    ),
  ];

  const legsAndArmsExercises = [
    makeExercise(
      'ex17',
      'Incline Leg Press',
      true,
      'Quads',
      ['Quadriceps', 'Gluteus Maximus'],
      ['Hamstrings'],
      { view: 'front', primary: ['quads'], secondary: ['calves'] },
      ['Lower smoothly without lifting hips off the seat.']
    ),
    makeExercise(
      'ex18',
      'Seated Leg Curl',
      false,
      'Hamstrings',
      ['Hamstrings'],
      ['Calves'],
      { view: 'back', primary: ['hamstrings'], secondary: [] },
      ['Hold peak squeeze for 1 second before returning slowly.']
    ),
    makeExercise(
      'ex19',
      'Preacher Curls',
      false,
      'Biceps Short Head',
      ['Biceps Brachii'],
      ['Brachialis'],
      { view: 'front', primary: ['arms'], secondary: [] },
      ['Anchor triceps flat and control the eccentric.'],
      { targetReps: '10–12', restSeconds: 60 }
    ),
    makeExercise(
      'ex20',
      'Standing Calf Raises',
      false,
      'Calves',
      ['Gastrocnemius', 'Soleus'],
      [],
      { view: 'back', primary: ['calves'], secondary: [] },
      ['Pause 2 seconds at the bottom stretch on every rep.'],
      { targetReps: '12–15', restSeconds: 60 }
    ),
  ];

  const baseDuration = bio.age >= 50 ? 40 : bio.goal === 'fat_loss' ? 45 : 52;
  const baseStrain = bio.age >= 50 ? 11.8 : bio.goal === 'fat_loss' ? 13.8 : 14.2;

  let sessions = [];

  if (bio.age >= 50 && daysPerWeek === 3) {
    sessions = [
      { id: 'senior_a', day: 'DAY 01', title: 'Full Body A — Stability & Pressing', duration: `${baseDuration} MIN`, strain: baseStrain.toFixed(1), image: workoutStrengthImg, exercises: seniorDayA },
      { id: 'senior_b', day: 'DAY 02', title: 'Full Body B — Pull, Legs & Carries', duration: `${baseDuration + 2} MIN`, strain: (baseStrain + 0.5).toFixed(1), image: heroAthleteImg, exercises: seniorDayB },
      { id: 'senior_c', day: 'DAY 03', title: 'Full Body C — Hinge, Balance & Core', duration: `${baseDuration} MIN`, strain: (baseStrain + 0.2).toFixed(1), image: workoutStrengthImg, exercises: seniorDayC },
    ];
  } else if (daysPerWeek === 3) {
    sessions = [
      { id: 'upper_power', day: 'DAY 01', title: bio.isJointCalibrated ? 'Upper Joint-Calibrated Hypertrophy' : 'Upper Power & Mechanical Tension', duration: `${baseDuration} MIN`, strain: baseStrain.toFixed(1), image: workoutStrengthImg, exercises: upperExercises },
      { id: 'lower_strength', day: 'DAY 02', title: bio.isJointCalibrated ? 'Lower Joint-Friendly Strength & Core' : 'Lower Strength & Posterior Chain', duration: `${baseDuration + 6} MIN`, strain: (baseStrain + 1.4).toFixed(1), image: heroAthleteImg, exercises: lowerExercises },
      { id: 'full_body_metabolic', day: 'DAY 03', title: 'Full Body Conditioning & Volume', duration: `${baseDuration + 3} MIN`, strain: (baseStrain + 0.8).toFixed(1), image: workoutStrengthImg, exercises: seniorDayB },
    ];
  } else if (daysPerWeek === 4) {
    sessions = [
      { id: 'upper_power', day: 'DAY 01', title: bio.isJointCalibrated ? 'Upper Joint-Calibrated Hypertrophy' : 'Upper Power & Mechanical Tension', duration: `${baseDuration} MIN`, strain: baseStrain.toFixed(1), image: workoutStrengthImg, exercises: upperExercises },
      { id: 'lower_strength', day: 'DAY 02', title: bio.isJointCalibrated ? 'Lower Joint-Friendly Strength & Core' : 'Lower Strength & Posterior Chain', duration: `${baseDuration + 6} MIN`, strain: (baseStrain + 1.4).toFixed(1), image: heroAthleteImg, exercises: lowerExercises },
      { id: 'push_hypertrophy', day: 'DAY 03', title: 'Push Hypertrophy (Chest, Delts, Triceps)', duration: `${baseDuration - 2} MIN`, strain: (baseStrain - 0.3).toFixed(1), image: workoutStrengthImg, exercises: pushExercises },
      { id: 'pull_hypertrophy', day: 'DAY 04', title: 'Pull Hypertrophy (Back, Rear Delts, Biceps)', duration: `${baseDuration} MIN`, strain: (baseStrain + 0.2).toFixed(1), image: heroAthleteImg, exercises: pullExercises },
    ];
  } else if (daysPerWeek === 5) {
    sessions = [
      { id: 'upper_power', day: 'DAY 01', title: bio.isJointCalibrated ? 'Upper Joint-Calibrated Hypertrophy' : 'Upper Power & Mechanical Tension', duration: `${baseDuration} MIN`, strain: baseStrain.toFixed(1), image: workoutStrengthImg, exercises: upperExercises },
      { id: 'lower_strength', day: 'DAY 02', title: bio.isJointCalibrated ? 'Lower Joint-Friendly Strength & Core' : 'Lower Strength & Posterior Chain', duration: `${baseDuration + 6} MIN`, strain: (baseStrain + 1.4).toFixed(1), image: heroAthleteImg, exercises: lowerExercises },
      { id: 'push_day', day: 'DAY 03', title: 'Push Volume (Chest, Delts, Triceps)', duration: `${baseDuration - 2} MIN`, strain: (baseStrain - 0.2).toFixed(1), image: workoutStrengthImg, exercises: pushExercises },
      { id: 'pull_day', day: 'DAY 04', title: 'Pull Volume (Lats, Mid Back, Biceps)', duration: `${baseDuration} MIN`, strain: (baseStrain + 0.3).toFixed(1), image: heroAthleteImg, exercises: pullExercises },
      { id: 'legs_arms', day: 'DAY 05', title: 'Legs, Arms & Calves Finisher', duration: `${baseDuration + 4} MIN`, strain: (baseStrain + 0.9).toFixed(1), image: workoutStrengthImg, exercises: legsAndArmsExercises },
    ];
  } else {
    sessions = [
      { id: 'push_a', day: 'DAY 01', title: 'Push A — Chest & Anterior Delts', duration: `${baseDuration} MIN`, strain: baseStrain.toFixed(1), image: workoutStrengthImg, exercises: pushExercises },
      { id: 'pull_a', day: 'DAY 02', title: 'Pull A — Width & Biceps', duration: `${baseDuration} MIN`, strain: (baseStrain + 0.3).toFixed(1), image: heroAthleteImg, exercises: pullExercises },
      { id: 'legs_a', day: 'DAY 03', title: 'Legs A — Strength & Posterior Chain', duration: `${baseDuration + 6} MIN`, strain: (baseStrain + 1.4).toFixed(1), image: workoutStrengthImg, exercises: lowerExercises },
      { id: 'push_b', day: 'DAY 04', title: 'Upper Power & Pressing Volume', duration: `${baseDuration} MIN`, strain: (baseStrain + 0.1).toFixed(1), image: heroAthleteImg, exercises: upperExercises },
      { id: 'pull_b', day: 'DAY 05', title: 'Pull B — Back Density & Arms', duration: `${baseDuration - 2} MIN`, strain: (baseStrain - 0.1).toFixed(1), image: workoutStrengthImg, exercises: pullExercises.map((ex) => ({ ...ex, id: `${ex.id}_b` })) },
      { id: 'legs_b', day: 'DAY 06', title: 'Legs B — Quads, Arms & Calves', duration: `${baseDuration + 4} MIN`, strain: (baseStrain + 0.9).toFixed(1), image: heroAthleteImg, exercises: legsAndArmsExercises },
    ];
  }

  const cardioProtocol = bio.needsCardio
    ? {
        title: 'Prescribed Cardio Protocol',
        modality:
          bio.age >= 50 || bio.bmi >= 28
            ? '30–35 min Low-Impact Incline Walk • 8–10° Incline • Speed 4.0'
            : '30 min Incline Walk • 10° Incline • Speed 4.8',
        durationMin: bio.bmi >= 28 ? 35 : 30,
        zone2Range: `${bio.zone2Low}–${bio.zone2High} BPM`,
        zoneLabel: `Zone 2 (65–75% of ${bio.maxHr} Max HR)`,
        frequency: `${Math.max(3, daysPerWeek)}× / week`,
      }
    : null;

  const restLabel = `${accessoryTuning.restSeconds}–${compoundTuning.restSeconds}s`;
  const coachSummary = `${autoSplit.reason} Calibrated at ${restLabel} rest intervals for ${bio.goalLabel}.`;
  const totalExercisesCount = sessions.reduce((sum, s) => sum + s.exercises.length, 0);

  return {
    biometrics: bio,
    recommendedSplit: autoSplit,
    sessions,
    cardioProtocol,
    coachSummary,
    totalExercisesCount,
  };
}