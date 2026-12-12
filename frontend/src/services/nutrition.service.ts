import { apiClient } from './api.client';
import { NutritionPlan } from '../types/nutrition';

export const nutritionService = {
  async getNutritionPlan(): Promise<NutritionPlan> {
    return apiClient<NutritionPlan>('/nutrition/plan');
  },

  async recalibrateMacros(rpe: number, sleepHours: number, goal: string): Promise<NutritionPlan> {
    return apiClient<NutritionPlan>('/nutrition/recalibrate', {
      method: 'POST',
      body: JSON.stringify({ rpe, sleepHours, goal }),
    });
  },
};
