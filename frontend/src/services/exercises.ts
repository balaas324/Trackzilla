import api from './api';
import type { Exercise } from '../types';

export const exerciseService = {
  getAll: async (params?: {
    category?: string;
    equipment?: string;
    search?: string;
  }): Promise<{ exercises: Exercise[] }> => {
    const response = await api.get<{ exercises: Exercise[] }>('/exercises', { params });
    return response.data;
  },

  getById: async (id: string): Promise<{ exercise: Exercise }> => {
    const response = await api.get<{ exercise: Exercise }>(`/exercises/${id}`);
    return response.data;
  },

  create: async (data: Omit<Exercise, 'id'>): Promise<{ exercise: Exercise }> => {
    const response = await api.post<{ exercise: Exercise }>('/exercises', data);
    return response.data;
  },
};