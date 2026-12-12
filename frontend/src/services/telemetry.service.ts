import { apiClient } from './api.client';

export const telemetryService = {
  async getTelemetry(
    rpe: number,
    sleep: number,
    goal: string
  ) {
    return apiClient(
      `/telemetry/stream?rpe=${rpe}&sleep=${sleep}&goal=${goal}`
    );
  }
};