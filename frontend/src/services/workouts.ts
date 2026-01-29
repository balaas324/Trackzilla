import api from './api';
import type { Workout, WorkoutSet } from '../types';

export const workoutService = {
  getAll: async (params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<{ workouts: Workout[] }> => {
    const response = await api.get<{ workouts: Workout[] }>('/workouts', { params });
    return response.data;
  },

  getById: async (id: string): Promise<{ workout: Workout }> => {
    const response = await api.get<{ workout: Workout }>(`/workouts/${id}`);
    return response.data;
  },

  create: async (data: {
    date: string;
    name: string;
    notes?: string;
    durationMinutes?: number;
  }): Promise<{ workout: Workout }> => {
    const response = await api.post<{ workout: Workout }>('/workouts', data);
    return response.data;
  },

  update: async (
    id: string,
    data: {
      name?: string;
      notes?: string;
      durationMinutes?: number;
    }
  ): Promise<{ workout: Workout }> => {
    const response = await api.put<{ workout: Workout }>(`/workouts/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/workouts/${id}`);
  },

  addSet: async (
    workoutId: string,
    data: {
      exerciseId: string;
      setNumber: number;
      reps: number;
      weight: number;
      rpe?: number;
      notes?: string;
    }
  ): Promise<{ set: WorkoutSet }> => {
    const response = await api.post<{ set: WorkoutSet }>(
      `/workouts/${workoutId}/sets`,
      data
    );
    return response.data;
  },

  updateSet: async (
    setId: string,
    data: {
      reps?: number;
      weight?: number;
      rpe?: number;
      notes?: string;
    }
  ): Promise<{ set: WorkoutSet }> => {
    const response = await api.put<{ set: WorkoutSet }>(`/workouts/sets/${setId}`, data);
    return response.data;
  },

  deleteSet: async (setId: string): Promise<void> => {
    await api.delete(`/workouts/sets/${setId}`);
  },

  getExerciseHistory: async (exerciseId: string): Promise<{
    lastPerformed: string | null;
    workoutName?: string;
    sets: Array<{
      setNumber: number;
      reps: number;
      weight: number;
      rpe?: number;
    }>;
  }> => {
    console.log('Fetching exercise history for exerciseId:', exerciseId);
    const response = await api.get(`workouts/exercises/${exerciseId}/history`);
    return response.data;
  },
};