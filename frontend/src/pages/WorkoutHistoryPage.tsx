import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { workoutService } from '../services/workouts';
import type { Workout } from '../types';
import { format, formatDistanceToNow } from 'date-fns';
import { MobileLayout } from '../components/Layout/MobileLayout';

export const WorkoutHistoryPage = () => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadWorkouts();
  }, []);

  const loadWorkouts = async () => {
    try {
      const { workouts: data } = await workoutService.getAll();
      setWorkouts(data);
    } catch (error) {
      console.error('Failed to load workouts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateTotalVolume = (workout: Workout) => {
    return workout.sets.reduce((total, set) => {
      return total + (set.weight * set.reps);
    }, 0);
  };

  const getUniqueExerciseCount = (workout: Workout) => {
    const uniqueExercises = new Set(workout.sets.map(set => set.exerciseId));
    return uniqueExercises.size;
  };

  if (isLoading) {
    return (
      <MobileLayout>
        <div className="flex items-center justify-center py-16">
          <div className="text-gray-400">Loading workouts...</div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      <div className="bg-gray-900 min-h-screen text-white">
        {/* Header */}
        <div className="bg-gray-800 p-4 border-b border-gray-700">
          <h1 className="text-2xl font-bold">Workout History</h1>
          <p className="text-gray-400 text-sm mt-1">
            {workouts.length} {workouts.length === 1 ? 'workout' : 'workouts'} completed
          </p>
        </div>

        {/* Workouts List */}
        <div className="p-4">
          {workouts.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-gray-400 mb-6">No workouts yet</p>
              <button
                onClick={() => navigate('/workout-session')}
                className="bg-primary-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-700 active:scale-95 transition-all"
              >
                Start Your First Workout
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {workouts.map((workout) => (
                <button
                  key={workout.id}
                  onClick={() => navigate(`/workouts/${workout.id}`)}
                  className="w-full bg-gray-800 hover:bg-gray-700 p-4 rounded-2xl text-left transition active:scale-95"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-lg">{workout.name}</h3>
                      <p className="text-sm text-gray-400">
                        {format(new Date(workout.date), 'MMM d, yyyy')} • {' '}
                        {formatDistanceToNow(new Date(workout.date), { addSuffix: true })}
                      </p>
                    </div>
                    <svg className="w-5 h-5 text-gray-400 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>

                  {/* Stats */}
                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{workout.durationMinutes || 0} min</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                      </svg>
                      <span>{getUniqueExerciseCount(workout)} exercises</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                      <span>{calculateTotalVolume(workout).toFixed(0)} kg</span>
                    </div>
                  </div>

                  {/* Exercise preview */}
                  <div className="mt-3 flex gap-2 overflow-x-auto">
                    {Array.from(new Set(workout.sets.map(s => s.exercise.name))).slice(0, 3).map((exerciseName, idx) => (
                      <span key={idx} className="px-2 py-1 bg-gray-700 rounded text-xs whitespace-nowrap">
                        {exerciseName}
                      </span>
                    ))}
                    {getUniqueExerciseCount(workout) > 3 && (
                      <span className="px-2 py-1 bg-gray-700 rounded text-xs">
                        +{getUniqueExerciseCount(workout) - 3} more
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </MobileLayout>
  );
};