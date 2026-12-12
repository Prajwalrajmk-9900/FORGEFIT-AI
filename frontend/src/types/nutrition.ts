export interface MacroSplit {
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  totalCalories: number;
}

export interface NutritionPlan {
  id: string;
  userId: string;
  dailyCaloriesTarget: number;
  macros: MacroSplit;
  postWorkoutGlycogenTargetGrams: number;
  leucineTriggerGrams: number;
  createdAt: string;
}
