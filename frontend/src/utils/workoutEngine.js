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
  // Hypertrophy default
  return {
    restSeconds: (isCompound ? 120 : 90) + ageBump,
    repRange: isCompound ? '8–10' : '10–12',
    rpe: age >= 40 ? '8.0' : '8.5',
  };
}

/**
 * Generates a personalized workout split, optional cardio protocol,
 * and one-line coach calibration summary from the user's biometrics.
 */
export function generatePersonalizedPlan(profile = {}) {
  const bio = calculateBiometrics(profile);
  const daysPerWeek = Number(profile?.daysPerWeek) || 4;
  const setsCompound = bio.age >= 45 || bio.goal === 'longevity' ? 3 : 4;
  const setsAccessory = 3;

  const compoundTuning = getRestAndReps(bio.goal, bio.age, true);
  const accessoryTuning = getRestAndReps(bio.goal, bio.age, false);

  const upperExercises = [
    bio.isJointCalibrated
      ? {
          id: 'ex1',
          name: 'Cable Flyes',
          jointCalibrated: true,
          targetSets: setsCompound,
          sets: `${setsCompound} × ${accessoryTuning.repRange}`,
          targetReps: accessoryTuning.repRange,
          restSeconds: accessoryTuning.restSeconds,
          rest: `${accessoryTuning.restSeconds}s`,
          rpe: accessoryTuning.rpe,
          muscle: 'Upper & Mid Chest',
          primaryMuscles: ['Pectoralis Major', 'Clavicular Pectorals'],
          secondaryMuscles: ['Anterior Deltoids', 'Serratus Anterior'],
          muscleZones: { view: 'front', primary: ['chest'], secondary: ['shoulders'] },
          formCues: [
            'Set pulleys at chest height and step forward into a staggered stance.',
            'Keep a soft 15° bend in your elbows throughout the entire arc.',
            'Bring hands together in front of your sternum and squeeze for 1 full second.',
            'Control the return until you feel a clean, pain-free chest stretch.',
          ],
        }
      : {
          id: 'ex1',
          name: 'Incline Barbell Press',
          jointCalibrated: false,
          targetSets: setsCompound,
          sets: `${setsCompound} × ${compoundTuning.repRange}`,
          targetReps: compoundTuning.repRange,
          restSeconds: compoundTuning.restSeconds,
          rest: `${compoundTuning.restSeconds}s`,
          rpe: compoundTuning.rpe,
          muscle: 'Upper Chest',
          primaryMuscles: ['Clavicular Pectorals', 'Anterior Deltoids'],
          secondaryMuscles: ['Triceps Brachii', 'Serratus Anterior'],
          muscleZones: { view: 'front', primary: ['chest'], secondary: ['shoulders'] },
          formCues: [
            'Set bench to 30° and retract shoulder blades firmly into the pad.',
            'Grip slightly wider than shoulder-width with wrists stacked over elbows.',
            'Lower the bar under a 3-second eccentric to your upper chest just below the collarbone.',
            'Drive feet into the floor and press explosively without flaring elbows past 45°.',
          ],
        },
    {
      id: 'ex2',
      name: bio.isJointCalibrated ? 'Chest-Supported Row' : 'Weighted Pull-Ups',
      jointCalibrated: bio.isJointCalibrated,
      targetSets: setsCompound,
      sets: `${setsCompound} × ${compoundTuning.repRange}`,
      targetReps: compoundTuning.repRange,
      restSeconds: compoundTuning.restSeconds,
      rest: `${compoundTuning.restSeconds}s`,
      rpe: compoundTuning.rpe,
      muscle: 'Lats & Upper Back',
      primaryMuscles: ['Latissimus Dorsi', 'Rhomboids'],
      secondaryMuscles: ['Biceps Brachii', 'Rear Deltoids'],
      muscleZones: { view: 'back', primary: ['lats', 'upper_back'], secondary: ['shoulders'] },
      formCues: bio.isJointCalibrated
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
    },
    {
      id: 'ex3',
      name: 'Seated Dumbbell Press',
      jointCalibrated: bio.isJointCalibrated,
      targetSets: setsAccessory,
      sets: `${setsAccessory} × ${accessoryTuning.repRange}`,
      targetReps: accessoryTuning.repRange,
      restSeconds: accessoryTuning.restSeconds,
      rest: `${accessoryTuning.restSeconds}s`,
      rpe: accessoryTuning.rpe,
      muscle: 'Anterior Delts',
      primaryMuscles: ['Anterior Deltoids', 'Lateral Deltoids'],
      secondaryMuscles: ['Triceps Brachii', 'Upper Chest'],
      muscleZones: { view: 'front', primary: ['shoulders'], secondary: ['chest'] },
      formCues: [
        'Set seat back to 75–80° and brace your core against the backrest.',
        'Tuck elbows slightly forward in the scapular plane (~30° angle).',
        'Press dumbbells overhead smoothly without clanking weights at lockout.',
        'Lower slowly until dumbbells graze shoulder level.',
      ],
    },
    {
      id: 'ex4',
      name: 'Chest-Supported Cable Row',
      jointCalibrated: false,
      targetSets: setsAccessory,
      sets: `${setsAccessory} × ${accessoryTuning.repRange}`,
      targetReps: accessoryTuning.repRange,
      restSeconds: accessoryTuning.restSeconds,
      rest: `${accessoryTuning.restSeconds}s`,
      rpe: accessoryTuning.rpe,
      muscle: 'Rhomboids & Mid Traps',
      primaryMuscles: ['Rhomboids', 'Mid Traps'],
      secondaryMuscles: ['Latissimus Dorsi', 'Rear Deltoids', 'Biceps'],
      muscleZones: { view: 'back', primary: ['upper_back'], secondary: ['lats', 'shoulders'] },
      formCues: [
        'Anchor sternum onto the pad so momentum cannot assist the pull.',
        'Allow scapulae to protract fully at the start of each rep for maximum stretch.',
        'Pull handles toward your lower sternum while squeezing shoulder blades together.',
        'Hold peak contraction for 1 full second before a controlled return.',
      ],
    },
  ];

  const lowerExercises = [
    bio.isJointCalibrated
      ? {
          id: 'ex5',
          name: 'Leg Press (45° Controlled)',
          jointCalibrated: true,
          targetSets: setsCompound,
          sets: `${setsCompound} × ${compoundTuning.repRange}`,
          targetReps: compoundTuning.repRange,
          restSeconds: compoundTuning.restSeconds,
          rest: `${compoundTuning.restSeconds}s`,
          rpe: compoundTuning.rpe,
          muscle: 'Quads & Glutes',
          primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
          secondaryMuscles: ['Adductors', 'Hamstrings'],
          muscleZones: { view: 'front', primary: ['quads'], secondary: ['calves'] },
          formCues: [
            'Place feet shoulder-width apart at mid-sled height with toes slightly out.',
            'Keep lower back and hips glued to the pad throughout the entire rep.',
            'Lower the sled under a 3-second eccentric until knees reach ~90–100°.',
            'Press evenly through mid-foot without locking knees aggressively at the top.',
          ],
        }
      : {
          id: 'ex5',
          name: 'Barbell Back Squat',
          jointCalibrated: false,
          targetSets: setsCompound,
          sets: `${setsCompound} × ${compoundTuning.repRange}`,
          targetReps: compoundTuning.repRange,
          restSeconds: compoundTuning.restSeconds,
          rest: `${compoundTuning.restSeconds}s`,
          rpe: compoundTuning.rpe,
          muscle: 'Quads & Glutes',
          primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
          secondaryMuscles: ['Adductors', 'Erector Spinae', 'Core'],
          muscleZones: { view: 'front', primary: ['quads'], secondary: ['abs', 'calves'] },
          formCues: [
            'Create a tight upper-back shelf and take a 360° diaphragmatic brace before unracking.',
            'Break simultaneously at hips and knees, tracking knees over the second toe.',
            'Descend until hip crease drops just below knee parallel with neutral spine.',
            'Drive evenly through mid-foot and heel to lock out hips and knees together.',
          ],
        },
    {
      id: 'ex6',
      name: 'Romanian Deadlift',
      jointCalibrated: false,
      targetSets: setsAccessory,
      sets: `${setsAccessory} × ${accessoryTuning.repRange}`,
      targetReps: accessoryTuning.repRange,
      restSeconds: compoundTuning.restSeconds,
      rest: `${compoundTuning.restSeconds}s`,
      rpe: compoundTuning.rpe,
      muscle: 'Hamstrings',
      primaryMuscles: ['Hamstrings', 'Gluteus Maximus'],
      secondaryMuscles: ['Erector Spinae', 'Upper Back', 'Forearms'],
      muscleZones: { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['upper_back'] },
      formCues: [
        'Unlock knees slightly (~15°) and keep that exact knee angle fixed throughout.',
        'Push hips straight back as if closing a car door behind you, keeping bar against thighs.',
        'Stop the descent as soon as hips stop traveling back (mid-shin level).',
        'Squeeze glutes hard to snap hips forward to tall standing posture.',
      ],
    },
    bio.isJointCalibrated
      ? {
          id: 'ex7',
          name: 'Seated Leg Curl',
          jointCalibrated: true,
          targetSets: setsAccessory,
          sets: `${setsAccessory} × ${accessoryTuning.repRange}`,
          targetReps: accessoryTuning.repRange,
          restSeconds: accessoryTuning.restSeconds,
          rest: `${accessoryTuning.restSeconds}s`,
          rpe: accessoryTuning.rpe,
          muscle: 'Hamstrings',
          primaryMuscles: ['Hamstrings'],
          secondaryMuscles: ['Gastrocnemius'],
          muscleZones: { view: 'back', primary: ['hamstrings'], secondary: ['calves'] },
          formCues: [
            'Align knee joint with the machine pivot and lock thigh pad snugly.',
            'Pull heels smoothly under the seat until full hamstring contraction.',
            'Pause for 1 second at peak squeeze, then resist for 2–3 seconds.',
          ],
        }
      : {
          id: 'ex7',
          name: 'Bulgarian Split Squat',
          jointCalibrated: false,
          targetSets: setsAccessory,
          sets: `${setsAccessory} × 10 / leg`,
          targetReps: '10 / leg',
          restSeconds: accessoryTuning.restSeconds,
          rest: `${accessoryTuning.restSeconds}s`,
          rpe: accessoryTuning.rpe,
          muscle: 'Unilateral Quads',
          primaryMuscles: ['Quadriceps', 'Gluteus Medius'],
          secondaryMuscles: ['Gluteus Maximus', 'Core'],
          muscleZones: { view: 'front', primary: ['quads'], secondary: ['abs'] },
          formCues: [
            'Place rear laces on bench and step front foot out ~2 feet.',
            'Lean torso slightly forward (~15°) and sink straight down until rear knee hovers.',
            'Drive through the full front foot without letting the front knee cave inward.',
          ],
        },
    {
      id: 'ex8',
      name: 'Hanging Leg Raises',
      jointCalibrated: false,
      targetSets: setsAccessory,
      sets: `${setsAccessory} × 12–15`,
      targetReps: '12–15',
      restSeconds: 60,
      rest: '60s',
      rpe: '8.0',
      muscle: 'Core & Hip Flexors',
      primaryMuscles: ['Rectus Abdominis', 'Obliques'],
      secondaryMuscles: ['Hip Flexors', 'Forearms'],
      muscleZones: { view: 'front', primary: ['abs'], secondary: [] },
      formCues: [
        'Hang with active shoulders and lightly depress scapulae to stop swinging.',
        'Curl pelvis upward toward your ribs rather than just swinging legs.',
        'Lower legs with a 2-second negative to zero momentum.',
      ],
    },
  ];

  const sessions = [
    {
      id: 'upper_power',
      day: 'DAY 01',
      title: bio.isJointCalibrated ? 'Upper Joint-Calibrated Hypertrophy' : 'Upper Power & Mechanical Tension',
      duration: bio.goal === 'fat_loss' ? '45 MIN' : '52 MIN',
      strain: bio.goal === 'fat_loss' ? '13.8' : '14.2',
      image: workoutStrengthImg,
      exercises: upperExercises,
    },
    {
      id: 'lower_strength',
      day: 'DAY 02',
      title: bio.isJointCalibrated ? 'Lower Joint-Friendly Strength & Core' : 'Lower Strength & Posterior Chain',
      duration: bio.goal === 'fat_loss' ? '48 MIN' : '58 MIN',
      strain: bio.goal === 'fat_loss' ? '14.6' : '15.6',
      image: heroAthleteImg,
      exercises: lowerExercises,
    },
  ];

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
