export type AICoachRole = 'system' | 'user' | 'assistant';

export interface AIChatMessage {
  id: string;
  role: AICoachRole;
  content: string;
  timestamp: string;
  metadata?: {
    suggestedExerciseAdjustments?: Record<string, unknown>[];
    cnsReadinessContext?: number;
  };
}

export interface AICoachPromptDirective {
  userPrompt: string;
  targetGoal?: string;
  currentStrainRpe?: number;
  sleepQualityHours?: number;
}
