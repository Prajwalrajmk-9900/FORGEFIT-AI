export type AthleticGoal = 'hypertrophy' | 'powerlifting' | 'endurance' | 'fat_loss';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'elite';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  goal: AthleticGoal;
  experienceLevel: ExperienceLevel;
  heightCm: number;
  weightKg: number;
  targetWeightKg?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
