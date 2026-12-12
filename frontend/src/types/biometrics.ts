export interface BiometricsData {
  id: string;
  userId: string;
  cnsReadinessScore: number; // 0 - 100
  hrvScoreMs: number;
  restingHeartRateBpm: number;
  sleepDurationHours: number;
  strainRpe: number;
  timestamp: string;
}
