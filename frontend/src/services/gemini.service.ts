import { apiClient } from './api.client';
import { AIChatMessage, AICoachPromptDirective } from '../types/ai';

export const geminiService = {
  async sendPromptToCoach(directive: AICoachPromptDirective): Promise<AIChatMessage> {
    return apiClient<AIChatMessage>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify(directive),
    });
  },

  async getChatHistory(): Promise<AIChatMessage[]> {
    return apiClient<AIChatMessage[]>('/ai/history');
  },
};
