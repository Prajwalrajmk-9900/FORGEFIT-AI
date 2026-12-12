export interface Exercise {
  id: string;
  name: string;
  targetMuscles: string[];
  sets: number;
  reps: number;
  targetWeightKg: number;
  tempo: string; // e.g. "3-1-1-0"
  targetVelocityMs?: number; // Bar velocity m/s
  restSeconds: number;
  notes?: string;
}

export interface WorkoutSessionLog {
  id: string;
  exerciseId: string;
  setNumber: number;
  actualReps: number;
  actualWeightKg: number;
  rpe: number;
  completedAt: string;
}

export interface WorkoutPlan {
  id: string;
  userId: string;
  title: string;
  goal: string;
  cnsTargetPercentage: number;
  estimatedDurationMins: number;
  exercises: Exercise[];
  createdAt: string;
}
