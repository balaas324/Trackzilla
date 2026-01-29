export const validateWeight = (value: number): boolean => {
  return value >= 0 && value <= 1000; // 0-1000kg seems reasonable
};

export const validateReps = (value: number): boolean => {
  return value >= 1 && value <= 999; // At least 1 rep
};

export const validateWorkoutName = (name: string): boolean => {
  return name.trim().length >= 2 && name.trim().length <= 50;
};