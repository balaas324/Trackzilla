import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MobileLayout } from '../components/Layout/MobileLayout';
import { useAuth } from '../context/AuthContext';
import { workoutService } from '../services/workouts';
import type { Workout } from '../types';
import { formatDistanceToNow, startOfWeek, endOfWeek } from 'date-fns';

export const DashboardPage = () => {
  const { user } = useAuth();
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

  // Calculate stats
  const getThisWeekWorkouts = () => {
    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 }); // Monday
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

    return workouts.filter(w => {
      const workoutDate = new Date(w.date);
      return workoutDate >= weekStart && workoutDate <= weekEnd;
    });
  };

  const getTotalVolume = (workoutsList: Workout[]) => {
    return workoutsList.reduce((total, workout) => {
      const workoutVolume = workout.sets.reduce((sum, set) => {
        return sum + (set.weight * set.reps);
      }, 0);
      return total + workoutVolume;
    }, 0);
  };

  const getRecentWorkouts = () => {
    return workouts.slice(0, 3);
  };

  const thisWeekWorkouts = getThisWeekWorkouts();
  const thisWeekVolume = getTotalVolume(thisWeekWorkouts);
  const totalWorkouts = workouts.length;
  //const totalVolume = getTotalVolume(workouts);

  return (
    <MobileLayout>
      <div className="bg-gray-900 min-h-screen text-white">
        {/* Header */}
        <div className="bg-gradient-to-br from-primary-600 to-primary-700 p-6">
          <h1 className="text-2xl font-bold mb-1">
            Hey, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-primary-100">
            {thisWeekWorkouts.length > 0 
              ? `${thisWeekWorkouts.length} workout${thisWeekWorkouts.length > 1 ? 's' : ''} this week`
              : 'Ready to start this week strong?'
            }
          </p>
        </div>

        {/* Quick Start */}
        <div className="p-4">
          <button
            onClick={() => navigate('/workout-session')}
            className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white p-6 rounded-2xl shadow-lg active:scale-95 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="text-left">
                <p className="text-sm opacity-90 mb-1">Ready to train?</p>
                <p className="text-xl font-bold">Start Workout</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            </div>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="px-4 pb-4">
          <h2 className="text-lg font-semibold mb-3">This Week</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-800 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-primary-600/20 rounded-lg">
                  <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm text-gray-400">Workouts</span>
              </div>
              <p className="text-3xl font-bold">{thisWeekWorkouts.length}</p>
              <p className="text-xs text-gray-500 mt-1">sessions</p>
            </div>

            <div className="bg-gray-800 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-green-600/20 rounded-lg">
                  <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <span className="text-sm text-gray-400">Volume</span>
              </div>
              <p className="text-3xl font-bold">
                {thisWeekVolume >= 1000 
                  ? `${(thisWeekVolume / 1000).toFixed(1)}k` 
                  : thisWeekVolume.toFixed(0)
                }
              </p>
              <p className="text-xs text-gray-500 mt-1">kg lifted</p>
            </div>

            <div className="bg-gray-800 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-purple-600/20 rounded-lg">
                  <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm text-gray-400">Total Time</span>
              </div>
              <p className="text-3xl font-bold">
                {thisWeekWorkouts.reduce((sum, w) => sum + (w.durationMinutes || 0), 0)}
              </p>
              <p className="text-xs text-gray-500 mt-1">minutes</p>
            </div>

            <div className="bg-gray-800 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-orange-600/20 rounded-lg">
                  <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <span className="text-sm text-gray-400">All Time</span>
              </div>
              <p className="text-3xl font-bold">{totalWorkouts}</p>
              <p className="text-xs text-gray-500 mt-1">workouts</p>
            </div>
          </div>
        </div>

        {/* Recent Workouts */}
        <div className="px-4 pb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Recent Workouts</h2>
            {workouts.length > 0 && (
              <button
                onClick={() => navigate('/workouts')}
                className="text-sm text-primary-400 hover:text-primary-300"
              >
                See all
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="bg-gray-800 rounded-2xl p-8 text-center">
              <p className="text-gray-400">Loading...</p>
            </div>
          ) : getRecentWorkouts().length === 0 ? (
            <div className="bg-gray-800 rounded-2xl p-8 text-center">
              <div className="text-5xl mb-3">💪</div>
              <p className="text-gray-400 mb-4">No workouts yet</p>
              <button
                onClick={() => navigate('/workout-session')}
                className="bg-primary-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-primary-700 active:scale-95 transition-all"
              >
                Start Your First Workout
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {getRecentWorkouts().map((workout) => (
                <button
                  key={workout.id}
                  onClick={() => navigate(`/workouts/${workout.id}`)}
                  className="w-full bg-gray-800 hover:bg-gray-700 p-4 rounded-2xl text-left transition active:scale-95"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold">{workout.name}</h3>
                      <p className="text-sm text-gray-400">
                        {formatDistanceToNow(new Date(workout.date), { addSuffix: true })}
                      </p>
                    </div>
                    <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>

                  <div className="flex gap-4 text-sm text-gray-400">
                    <span>{workout.durationMinutes || 0} min</span>
                    <span>•</span>
                    <span>{new Set(workout.sets.map(s => s.exerciseId)).size} exercises</span>
                    <span>•</span>
                    <span>
                      {workout.sets.reduce((sum, set) => sum + (set.weight * set.reps), 0).toFixed(0)} kg
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Motivational section (if no workouts this week) */}
        {thisWeekWorkouts.length === 0 && workouts.length > 0 && (
          <div className="mx-4 mb-6 bg-gradient-to-r from-orange-600/20 to-red-600/20 border border-orange-600/30 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <div className="text-2xl">🔥</div>
              <div>
                <p className="font-semibold mb-1">Keep the streak going!</p>
                <p className="text-sm text-gray-300">
                  You haven't trained yet this week. Let's get back at it!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Weekly streak indicator (if 3+ workouts this week) */}
        {thisWeekWorkouts.length >= 3 && (
          <div className="mx-4 mb-6 bg-gradient-to-r from-green-600/20 to-emerald-600/20 border border-green-600/30 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <div className="text-2xl">🔥</div>
              <div>
                <p className="font-semibold mb-1">On fire this week!</p>
                <p className="text-sm text-gray-300">
                  {thisWeekWorkouts.length} workouts completed. You're crushing it!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </MobileLayout>
  );
};