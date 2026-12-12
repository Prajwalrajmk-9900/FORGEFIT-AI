import { apiClient } from './api.client';
import { UserProfile } from '../types/user';

export interface AuthResponse {
  user: UserProfile;
  token: string;
}

export const authService = {
  async register(data: { fullName: string; email: string; password: string; goal: string }): Promise<AuthResponse> {
    return apiClient<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async login(data: { email: string; password: string }): Promise<AuthResponse> {
    return apiClient<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getCurrentUser(): Promise<UserProfile> {
    return apiClient<UserProfile>('/auth/me');
  },
};
