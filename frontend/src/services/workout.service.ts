import { apiClient } from './api.client';
import { WorkoutPlan, WorkoutSessionLog } from '../types/workout';

export const workoutService = {
  async generateWorkoutPlan(prompt: string, goal: string): Promise<WorkoutPlan> {
    return apiClient<WorkoutPlan>('/workouts/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt, goal }),
    });
  },

  async logCompletedSet(log: Omit<WorkoutSessionLog, 'id' | 'completedAt'>): Promise<WorkoutSessionLog> {
    return apiClient<WorkoutSessionLog>('/workouts/log-set', {
      method: 'POST',
      body: JSON.stringify(log),
    });
  },

  async getActivePlan(): Promise<WorkoutPlan> {
    return apiClient<WorkoutPlan>('/workouts/active-plan');
  },
};
