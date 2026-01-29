import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { workoutService } from '../services/workouts';
import type { Workout } from '../types';
import { format } from 'date-fns';

export const WorkoutDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      loadWorkout(id);
    }
  }, [id]);

  const loadWorkout = async (workoutId: string) => {
    try {
      const { workout: data } = await workoutService.getById(workoutId);
      setWorkout(data);
    } catch (error) {
      console.error('Failed to load workout:', error);
      navigate('/workouts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!workout || !id) return;

    const confirmed = confirm(`Delete "${workout.name}"? This cannot be undone.`);
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await workoutService.delete(id);
      navigate('/workouts');
    } catch (error) {
      console.error('Failed to delete workout:', error);
      alert('Failed to delete workout');
      setIsDeleting(false);
    }
  };

  const calculateTotalVolume = () => {
    if (!workout) return 0;
    return workout.sets.reduce((total, set) => total + (set.weight * set.reps), 0);
  };

  const groupSetsByExercise = () => {
    if (!workout) return [];

    const grouped: Record<string, typeof workout.sets> = {};
    
    workout.sets.forEach(set => {
      if (!grouped[set.exerciseId]) {
        grouped[set.exerciseId] = [];
      }
      grouped[set.exerciseId].push(set);
    });

    return Object.values(grouped);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Loading workout...</div>
      </div>
    );
  }

  if (!workout) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white pb-6">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="p-4">
          <button
            onClick={() => navigate('/workouts')}
            className="text-gray-400 hover:text-white mb-4 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          <h1 className="text-2xl font-bold mb-1">{workout.name}</h1>
          <p className="text-gray-400 text-sm">
            {format(new Date(workout.date), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-gray-800/50">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary-400">{workout.durationMinutes || 0}</p>
            <p className="text-xs text-gray-400">Minutes</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary-400">
              {new Set(workout.sets.map(s => s.exerciseId)).size}
            </p>
            <p className="text-xs text-gray-400">Exercises</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary-400">
              {calculateTotalVolume().toFixed(0)}
            </p>
            <p className="text-xs text-gray-400">kg Total</p>
          </div>
        </div>
      </div>

      {/* Exercises */}
      <div className="p-4 space-y-4">
        {groupSetsByExercise().map((exerciseSets, idx) => {
          const exercise = exerciseSets[0].exercise;
          return (
            <div key={idx} className="bg-gray-800 rounded-2xl p-4">
              <h3 className="font-semibold text-lg mb-1">{exercise.name}</h3>
              <p className="text-xs text-gray-400 mb-3 capitalize">
                {exercise.equipment} • {exercise.category}
              </p>

              {/* Sets table */}
              <div className="space-y-2">
                <div className="grid grid-cols-12 text-xs text-gray-400 font-medium px-2">
                  <span className="col-span-2">Set</span>
                  <span className="col-span-5 text-center">Weight</span>
                  <span className="col-span-5 text-center">Reps</span>
                </div>
                {exerciseSets.map((set) => (
                  <div
                    key={set.id}
                    className="grid grid-cols-12 bg-gray-700 p-3 rounded-lg items-center"
                  >
                    <span className="col-span-2 text-gray-400 font-mono">{set.setNumber}</span>
                    <span className="col-span-5 text-center font-semibold">{set.weight} kg</span>
                    <span className="col-span-5 text-center font-semibold">{set.reps} reps</span>
                  </div>
                ))}
              </div>

              {/* Volume for this exercise */}
              <div className="mt-3 pt-3 border-t border-gray-700">
                <p className="text-sm text-gray-400">
                  Volume: <span className="text-white font-semibold">
                    {exerciseSets.reduce((sum, set) => sum + (set.weight * set.reps), 0).toFixed(0)} kg
                  </span>
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Notes (if any) */}
      {workout.notes && (
        <div className="mx-4 mb-4 bg-gray-800 rounded-2xl p-4">
          <h3 className="text-sm font-semibold text-gray-400 mb-2">Notes</h3>
          <p className="text-white">{workout.notes}</p>
        </div>
      )}

      {/* Delete button */}
      <div className="mx-4">
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="w-full bg-red-600/10 border border-red-600 text-red-500 py-3 rounded-xl font-semibold hover:bg-red-600/20 active:scale-95 transition-all disabled:opacity-50"
        >
          {isDeleting ? 'Deleting...' : 'Delete Workout'}
        </button>
      </div>
    </div>
  );
};