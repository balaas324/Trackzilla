export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  profile?: UserProfile;
}

export interface UserProfile {
  id: string;
  userId: string;
  weightUnit: string;
  height: number | null;
  currentWeight: number | null;
  targetWeight: number | null;
  dailyCalorieGoal: number | null;
  dailyProteinGoal: number | null;
  dailyCarbsGoal: number | null;
  dailyFatGoal: number | null;
}

export interface Exercise {
  id: string;
  name: string;
  category: string;
  equipment: string;
  description?: string;
  videoUrl?: string;
}

export interface Workout {
  id: string;
  userId: string;
  date: string;
  name: string;
  notes?: string;
  durationMinutes?: number;
  createdAt: string;
  updatedAt: string;
  sets: WorkoutSet[];
}

export interface WorkoutSet {
  id: string;
  workoutId: string;
  exerciseId: string;
  setNumber: number;
  reps: number;
  weight: number;
  rpe?: number;
  notes?: string;
  exercise: Exercise;
}

export interface AuthResponse {
  user: User;
  token: string;
  message: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}