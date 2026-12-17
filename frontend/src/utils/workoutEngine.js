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

  const isJointCalibrated = bmi >= 28 || goal === 'fat_loss';
  const needsCardio = bmi >= 26 || goal === 'fat_loss';
  const ageAdjustedRecovery = age >= 40 ? 89 : age >= 30 ? 91 : 93;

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

function getRestAndReps(goal, age, isCompound) {
  const ageBump = age >= 40 ? 15 : 0;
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
 * Generates a personalized workout split (3, 4, 5, or 6 days), optional cardio protocol,
 * and one-line coach calibration summary from the user's biometrics.
 */
export function generatePersonalizedPlan(profile = {}) {
  const bio = calculateBiometrics(profile);
  const daysPerWeek = Math.max(3, Math.min(6, Number(profile?.daysPerWeek) || 4));
  const setsCompound = bio.age >= 45 || bio.goal === 'longevity' ? 3 : 4;
  const setsAccessory = 3;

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
      jointCalibrated: overrides.jointCalibrated ?? false,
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

  // --- Exercise Blocks ---
  const upperExercises = [
    bio.isJointCalibrated
      ? makeExercise(
          'ex1',
          'Cable Flyes',
          true,
          'Upper & Mid Chest',
          ['Pectoralis Major', 'Clavicular Pectorals'],
          ['Anterior Deltoids', 'Serratus Anterior'],
          { view: 'front', primary: ['chest'], secondary: ['shoulders'] },
          [
            'Set pulleys at chest height and step forward into a staggered stance.',
            'Keep a soft 15° bend in your elbows throughout the entire arc.',
            'Bring hands together in front of your sternum and squeeze for 1 full second.',
            'Control the return until you feel a clean, pain-free chest stretch.',
          ],
          { jointCalibrated: true, targetReps: accessoryTuning.repRange, restSeconds: accessoryTuning.restSeconds, rpe: accessoryTuning.rpe }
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
            'Grip slightly wider than shoulder-width with wrists stacked over elbows.',
            'Lower the bar under a 3-second eccentric to your upper chest just below the collarbone.',
            'Drive feet into the floor and press explosively without flaring elbows past 45°.',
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
      bio.isJointCalibrated
        ? [
            'Brace chest firmly onto the support pad to eliminate lower-back shear.',
            'Allow shoulder blades to protract fully at the bottom of each rep.',
            'Drive elbows back toward your hips and squeeze mid-back for 1 second.',
            'Lower under a smooth 2-second eccentric without shrugging.',
          ]
        : [
            'Start from a dead hang with shoulders depressed away from your ears.',
            'Initiate the pull by driving elbows down toward your back pockets.',
            'Clear your chin above the bar while keeping your ribcage stacked.',
            'Control the descent for 2–3 seconds to maximize lat stretch at the bottom.',
          ],
      { jointCalibrated: bio.isJointCalibrated }
    ),
    makeExercise(
      'ex3',
      'Seated Dumbbell Press',
      false,
      'Anterior Delts',
      ['Anterior Deltoids', 'Lateral Deltoids'],
      ['Triceps Brachii', 'Upper Chest'],
      { view: 'front', primary: ['shoulders'], secondary: ['chest'] },
      [
        'Set seat back to 75–80° and brace your core against the backrest.',
        'Tuck elbows slightly forward in the scapular plane (~30° angle).',
        'Press dumbbells overhead smoothly without clanking weights at lockout.',
        'Lower slowly until dumbbells graze shoulder level.',
      ],
      { jointCalibrated: bio.isJointCalibrated }
    ),
    makeExercise(
      'ex4',
      'Chest-Supported Cable Row',
      false,
      'Rhomboids & Mid Traps',
      ['Rhomboids', 'Mid Traps'],
      ['Latissimus Dorsi', 'Rear Deltoids', 'Biceps'],
      { view: 'back', primary: ['upper_back'], secondary: ['lats', 'shoulders'] },
      [
        'Anchor sternum onto the pad so momentum cannot assist the pull.',
        'Allow scapulae to protract fully at the start of each rep for maximum stretch.',
        'Pull handles toward your lower sternum while squeezing shoulder blades together.',
        'Hold peak contraction for 1 full second before a controlled return.',
      ]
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
          [
            'Place feet shoulder-width apart at mid-sled height with toes slightly out.',
            'Keep lower back and hips glued to the pad throughout the entire rep.',
            'Lower the sled under a 3-second eccentric until knees reach ~90–100°.',
            'Press evenly through mid-foot without locking knees aggressively at the top.',
          ],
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
          [
            'Create a tight upper-back shelf and take a 360° diaphragmatic brace before unracking.',
            'Break simultaneously at hips and knees, tracking knees over the second toe.',
            'Descend until hip crease drops just below knee parallel with neutral spine.',
            'Drive evenly through mid-foot and heel to lock out hips and knees together.',
          ]
        ),
    makeExercise(
      'ex6',
      'Romanian Deadlift',
      false,
      'Hamstrings',
      ['Hamstrings', 'Gluteus Maximus'],
      ['Erector Spinae', 'Upper Back', 'Forearms'],
      { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['upper_back'] },
      [
        'Unlock knees slightly (~15°) and keep that exact knee angle fixed throughout.',
        'Push hips straight back as if closing a car door behind you, keeping bar against thighs.',
        'Stop the descent as soon as hips stop traveling back (mid-shin level).',
        'Squeeze glutes hard to snap hips forward to tall standing posture.',
      ],
      { restSeconds: compoundTuning.restSeconds, rpe: compoundTuning.rpe }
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
          [
            'Align knee joint with the machine pivot and lock thigh pad snugly.',
            'Pull heels smoothly under the seat until full hamstring contraction.',
            'Pause for 1 second at peak squeeze, then resist for 2–3 seconds.',
          ],
          { jointCalibrated: true }
        )
      : makeExercise(
          'ex7',
          'Bulgarian Split Squat',
          false,
          'Unilateral Quads',
          ['Quadriceps', 'Gluteus Medius'],
          ['Gluteus Maximus', 'Core'],
          { view: 'front', primary: ['quads'], secondary: ['abs'] },
          [
            'Place rear laces on bench and step front foot out ~2 feet.',
            'Lean torso slightly forward (~15°) and sink straight down until rear knee hovers.',
            'Drive through the full front foot without letting the front knee cave inward.',
          ],
          { targetReps: '10 / leg' }
        ),
    makeExercise(
      'ex8',
      'Hanging Leg Raises',
      false,
      'Core & Hip Flexors',
      ['Rectus Abdominis', 'Obliques'],
      ['Hip Flexors', 'Forearms'],
      { view: 'front', primary: ['abs'], secondary: [] },
      [
        'Hang with active shoulders and lightly depress scapulae to stop swinging.',
        'Curl pelvis upward toward your ribs rather than just swinging legs.',
        'Lower legs with a 2-second negative to zero momentum.',
      ],
      { targetReps: '12–15', restSeconds: 60, rpe: '8.0' }
    ),
  ];

  const pushExercises = [
    makeExercise(
      'ex9',
      bio.isJointCalibrated ? 'Machine Chest Press' : 'Flat Dumbbell Bench Press',
      true,
      'Mid Chest',
      ['Pectoralis Major'],
      ['Anterior Deltoids', 'Triceps Brachii'],
      { view: 'front', primary: ['chest'], secondary: ['shoulders'] },
      [
        'Keep shoulder blades pinned down and back against the bench.',
        'Lower handles/dumbbells smoothly with elbows at ~45° from your torso.',
        'Press up and slightly inward without losing chest tension.',
      ],
      { jointCalibrated: bio.isJointCalibrated }
    ),
    makeExercise(
      'ex10',
      'Cable Lateral Raises',
      false,
      'Side Delts',
      ['Lateral Deltoids'],
      ['Upper Traps'],
      { view: 'front', primary: ['shoulders'], secondary: [] },
      [
        'Set cable at wrist height and lean slightly away from the stack.',
        'Sweep arm out in the scapular plane until parallel with the floor.',
        'Control the eccentric back down without letting the weight stack clang.',
      ],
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
      [
        'Set bench to 30° centered between two low pulleys.',
        'Keep a soft fixed bend in your elbows and arc hands upward above your upper chest.',
        'Hold peak squeeze for 1 second before opening slowly.',
      ],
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
      [
        'Pin elbows tight to your ribs and hinge forward slightly.',
        'Extend elbows fully and spread the rope apart at the bottom.',
        'Return until forearms just break 90° while keeping elbows still.',
      ],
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
      [
        'Grip just outside shoulder width and lock thighs snugly under the pad.',
        'Pull bar down to your upper sternum while driving elbows toward your hips.',
        'Pause briefly at the bottom and control the stretch all the way up.',
      ]
    ),
    makeExercise(
      'ex14',
      'Single-Arm Dumbbell Row',
      true,
      'Lats & Mid Back',
      ['Latissimus Dorsi', 'Rhomboids'],
      ['Rear Deltoids', 'Biceps'],
      { view: 'back', primary: ['lats', 'upper_back'], secondary: [] },
      [
        'Support one knee and hand on a flat bench with a neutral spine.',
        'Pull the dumbbell back toward your hip pocket rather than straight up.',
        'Allow a full controlled protraction stretch at the bottom.',
      ],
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
      [
        'Set rope pulley at eye height and grab with a thumbs-back grip.',
        'Pull toward your forehead while externally rotating forearms.',
        'Hold peak contraction for 1 second without arching your lower back.',
      ],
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
      [
        'Keep elbows pinned to your sides with a neutral thumbs-up grip.',
        'Curl smoothly to shoulder height without swinging torso.',
        'Lower under a controlled 2-second eccentric.',
      ],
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
      ['Hamstrings', 'Calves'],
      { view: 'front', primary: ['quads'], secondary: ['calves'] },
      [
        'Use a low-to-medium foot placement to emphasize quad flexion.',
        'Lower smoothly until knees reach full comfortable depth without lifting hips.',
        'Drive through mid-foot and stop just short of hard lockout.',
      ]
    ),
    makeExercise(
      'ex18',
      'Lying / Seated Leg Curl',
      false,
      'Hamstrings',
      ['Hamstrings'],
      ['Calves'],
      { view: 'back', primary: ['hamstrings'], secondary: ['calves'] },
      [
        'Keep hips pressed firmly down onto the pad.',
        'Curl smoothly to full contraction and squeeze for 1 second.',
        'Lower slowly over 2–3 seconds.',
      ]
    ),
    makeExercise(
      'ex19',
      'Preacher Curls',
      false,
      'Biceps Short Head',
      ['Biceps Brachii'],
      ['Brachialis'],
      { view: 'front', primary: ['arms'], secondary: [] },
      [
        'Anchor triceps flat on the preacher pad with shoulders relaxed down.',
        'Lower smoothly without snapping elbows straight at the bottom.',
        'Curl up and squeeze biceps hard at the top.',
      ],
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
      [
        'Pause 2 seconds at the bottom stretch on every single rep.',
        'Drive up onto the balls of your feet and squeeze at the top.',
      ],
      { targetReps: '12–15', restSeconds: 60 }
    ),
  ];

  const fullBodyExercises = [
    makeExercise(
      'ex21',
      'Trap Bar / Dumbbell Deadlift',
      true,
      'Full Posterior Chain',
      ['Glutes', 'Hamstrings', 'Quadriceps'],
      ['Upper Back', 'Core'],
      { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['upper_back'] },
      [
        'Hinge hips back, brace your core hard, and keep chest proud.',
        'Push the floor away with your legs to stand tall without hyperextending.',
      ]
    ),
    makeExercise(
      'ex22',
      'Dumbbell Floor Press',
      true,
      'Chest & Triceps',
      ['Pectoralis Major'],
      ['Triceps Brachii', 'Anterior Deltoids'],
      { view: 'front', primary: ['chest'], secondary: ['shoulders'] },
      [
        'Lower elbows until triceps lightly touch the floor, pause 1 second.',
        'Press explosively back up while keeping wrists stacked.',
      ]
    ),
    makeExercise(
      'ex23',
      'Seated Cable Row',
      false,
      'Mid Back',
      ['Rhomboids', 'Latissimus Dorsi'],
      ['Biceps'],
      { view: 'back', primary: ['upper_back', 'lats'], secondary: [] },
      [
        'Sit tall with chest up and pull handle to lower ribs.',
        'Squeeze shoulder blades together for 1 full second.',
      ]
    ),
    makeExercise(
      'ex24',
      'Cable Woodchoppers',
      false,
      'Core & Obliques',
      ['Obliques', 'Rectus Abdominis'],
      ['Shoulders'],
      { view: 'front', primary: ['abs'], secondary: [] },
      [
        'Rotate through your thoracic spine and hips while keeping arms straight.',
        'Control the return back to the stack without twisting your lower back.',
      ],
      { targetReps: '12 / side', restSeconds: 60 }
    ),
  ];

  const baseDuration = bio.goal === 'fat_loss' ? 45 : 52;
  const baseStrain = bio.goal === 'fat_loss' ? 13.8 : 14.2;

  let sessions = [];

  if (daysPerWeek === 3) {
    sessions = [
      {
        id: 'upper_power',
        day: 'DAY 01',
        title: bio.isJointCalibrated ? 'Upper Joint-Calibrated Hypertrophy' : 'Upper Power & Mechanical Tension',
        duration: `${baseDuration} MIN`,
        strain: baseStrain.toFixed(1),
        image: workoutStrengthImg,
        exercises: upperExercises,
      },
      {
        id: 'lower_strength',
        day: 'DAY 02',
        title: bio.isJointCalibrated ? 'Lower Joint-Friendly Strength & Core' : 'Lower Strength & Posterior Chain',
        duration: `${baseDuration + 6} MIN`,
        strain: (baseStrain + 1.4).toFixed(1),
        image: heroAthleteImg,
        exercises: lowerExercises,
      },
      {
        id: 'full_body_metabolic',
        day: 'DAY 03',
        title: 'Full Body Conditioning & Volume',
        duration: `${baseDuration + 3} MIN`,
        strain: (baseStrain + 0.8).toFixed(1),
        image: workoutStrengthImg,
        exercises: fullBodyExercises,
      },
    ];
  } else if (daysPerWeek === 4) {
    sessions = [
      {
        id: 'upper_power',
        day: 'DAY 01',
        title: bio.isJointCalibrated ? 'Upper Joint-Calibrated Hypertrophy' : 'Upper Power & Mechanical Tension',
        duration: `${baseDuration} MIN`,
        strain: baseStrain.toFixed(1),
        image: workoutStrengthImg,
        exercises: upperExercises,
      },
      {
        id: 'lower_strength',
        day: 'DAY 02',
        title: bio.isJointCalibrated ? 'Lower Joint-Friendly Strength & Core' : 'Lower Strength & Posterior Chain',
        duration: `${baseDuration + 6} MIN`,
        strain: (baseStrain + 1.4).toFixed(1),
        image: heroAthleteImg,
        exercises: lowerExercises,
      },
      {
        id: 'push_hypertrophy',
        day: 'DAY 03',
        title: 'Push Hypertrophy (Chest, Delts, Triceps)',
        duration: `${baseDuration - 2} MIN`,
        strain: (baseStrain - 0.3).toFixed(1),
        image: workoutStrengthImg,
        exercises: pushExercises,
      },
      {
        id: 'pull_hypertrophy',
        day: 'DAY 04',
        title: 'Pull Hypertrophy (Back, Rear Delts, Biceps)',
        duration: `${baseDuration} MIN`,
        strain: (baseStrain + 0.2).toFixed(1),
        image: heroAthleteImg,
        exercises: pullExercises,
      },
    ];
  } else if (daysPerWeek === 5) {
    sessions = [
      {
        id: 'upper_power',
        day: 'DAY 01',
        title: bio.isJointCalibrated ? 'Upper Joint-Calibrated Hypertrophy' : 'Upper Power & Mechanical Tension',
        duration: `${baseDuration} MIN`,
        strain: baseStrain.toFixed(1),
        image: workoutStrengthImg,
        exercises: upperExercises,
      },
      {
        id: 'lower_strength',
        day: 'DAY 02',
        title: bio.isJointCalibrated ? 'Lower Joint-Friendly Strength & Core' : 'Lower Strength & Posterior Chain',
        duration: `${baseDuration + 6} MIN`,
        strain: (baseStrain + 1.4).toFixed(1),
        image: heroAthleteImg,
        exercises: lowerExercises,
      },
      {
        id: 'push_day',
        day: 'DAY 03',
        title: 'Push Volume (Chest, Delts, Triceps)',
        duration: `${baseDuration - 2} MIN`,
        strain: (baseStrain - 0.2).toFixed(1),
        image: workoutStrengthImg,
        exercises: pushExercises,
      },
      {
        id: 'pull_day',
        day: 'DAY 04',
        title: 'Pull Volume (Lats, Mid Back, Biceps)',
        duration: `${baseDuration} MIN`,
        strain: (baseStrain + 0.3).toFixed(1),
        image: heroAthleteImg,
        exercises: pullExercises,
      },
      {
        id: 'legs_arms',
        day: 'DAY 05',
        title: 'Legs, Arms & Calves Finisher',
        duration: `${baseDuration + 4} MIN`,
        strain: (baseStrain + 0.9).toFixed(1),
        image: workoutStrengthImg,
        exercises: legsAndArmsExercises,
      },
    ];
  } else {
    // 6-Day PPL Split
    sessions = [
      {
        id: 'push_a',
        day: 'DAY 01',
        title: 'Push A — Chest & Anterior Delts',
        duration: `${baseDuration} MIN`,
        strain: baseStrain.toFixed(1),
        image: workoutStrengthImg,
        exercises: pushExercises,
      },
      {
        id: 'pull_a',
        day: 'DAY 02',
        title: 'Pull A — Width & Biceps',
        duration: `${baseDuration} MIN`,
        strain: (baseStrain + 0.3).toFixed(1),
        image: heroAthleteImg,
        exercises: pullExercises,
      },
      {
        id: 'legs_a',
        day: 'DAY 03',
        title: bio.isJointCalibrated ? 'Legs A — Joint-Friendly Quads & Core' : 'Legs A — Strength & Posterior Chain',
        duration: `${baseDuration + 6} MIN`,
        strain: (baseStrain + 1.4).toFixed(1),
        image: workoutStrengthImg,
        exercises: lowerExercises,
      },
      {
        id: 'push_b',
        day: 'DAY 04',
        title: 'Upper Power & Pressing Volume',
        duration: `${baseDuration} MIN`,
        strain: (baseStrain + 0.1).toFixed(1),
        image: heroAthleteImg,
        exercises: upperExercises,
      },
      {
        id: 'pull_b',
        day: 'DAY 05',
        title: 'Pull B — Back Density & Arms',
        duration: `${baseDuration - 2} MIN`,
        strain: (baseStrain - 0.1).toFixed(1),
        image: workoutStrengthImg,
        exercises: pullExercises.map((ex) => ({ ...ex, id: `${ex.id}_b` })),
      },
      {
        id: 'legs_b',
        day: 'DAY 06',
        title: 'Legs B — Quads, Arms & Calves',
        duration: `${baseDuration + 4} MIN`,
        strain: (baseStrain + 0.9).toFixed(1),
        image: heroAthleteImg,
        exercises: legsAndArmsExercises,
      },
    ];
  }

  const cardioProtocol = bio.needsCardio
    ? {
        title: 'Prescribed Cardio Protocol',
        modality:
          bio.bmi >= 28
            ? '35 min Incline Walk • 12° Incline • Speed 4.5'
            : '30 min Incline Walk • 10° Incline • Speed 4.8',
        durationMin: bio.bmi >= 28 ? 35 : 30,
        zone2Range: `${bio.zone2Low}–${bio.zone2High} BPM`,
        zoneLabel: `Zone 2 (65–75% of ${bio.maxHr} Max HR)`,
        frequency: `${Math.max(3, daysPerWeek)}× / week`,
      }
    : null;

  const restLabel = `${accessoryTuning.restSeconds}–${compoundTuning.restSeconds}s`;
  let coachSummary = '';
  if (bio.isJointCalibrated && cardioProtocol) {
    coachSummary = `Calibrated for ${bio.weightKg} kg (BMI ${bio.bmi}) and ${bio.goalLabel}: high-impact lifts swapped for joint-friendly hypertrophy with ${restLabel} rest and ${cardioProtocol.durationMin}-min Zone 2 (${bio.zone2Low}–${bio.zone2High} bpm) incline cardio.`;
  } else if (cardioProtocol) {
    coachSummary = `Calibrated for ${bio.age}y / ${bio.weightKg} kg (BMI ${bio.bmi}) and ${bio.goalLabel}: ${daysPerWeek}-day progressive overload with ${restLabel} rest intervals, paired with ${cardioProtocol.durationMin}-min Zone 2 (${bio.zone2Low}–${bio.zone2High} bpm) cardio.`;
  } else {
    coachSummary = `Calibrated for ${bio.age}y / ${bio.weightKg} kg (BMI ${bio.bmi}) and ${bio.goalLabel}: ${daysPerWeek}-day progressive overload split with ${restLabel} rest intervals tuned for recovery.`;
  }

  const totalExercisesCount = sessions.reduce((sum, s) => sum + s.exercises.length, 0);

  return {
    biometrics: bio,
    sessions,
    cardioProtocol,
    coachSummary,
    totalExercisesCount,
  };
}