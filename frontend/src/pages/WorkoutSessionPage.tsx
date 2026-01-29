import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { useWorkoutSession } from '../context/WorkoutSessionContext';
import { workoutService } from '../services/workouts';
import { hapticFeedback } from '../utils/haptics';
import { Toast } from '../components/Toast';


export const WorkoutSessionPage = () => {
  const { session, startSession, addSet, updateSet, deleteSet, removeExercise, finishSession, clearSession } = useWorkoutSession();
  const [workoutName, setWorkoutName] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const navigate = useNavigate();

  // Timer
  useEffect(() => {
    if (!session) return;

    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - session.startTime.getTime()) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [session]);

    useEffect(() => {
        if (!session) return;

        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        e.preventDefault();
        e.returnValue = '';
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [session]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  const handleStartWorkout = () => {
    hapticFeedback('medium');
    if (!workoutName.trim()) {
      alert('Please enter a workout name');
      return;
    }
    startSession(workoutName);
  };

  const handleCancelWorkout = () => {
    setShowCancelConfirm(true);
  };

  const confirmCancelWorkout = () => {
    clearSession();
    navigate('/dashboard');
  };  

  const handleAddExercise = () => {
    navigate('/workout-session/add-exercise');
  };

  const handleFinishWorkout = async () => {
    if (!session) return;

    // Check if at least one exercise has sets
    const hasAnySets = session.exercises.some(ex => ex.sets.length > 0);
    if (!hasAnySets) {
      alert('Add at least one set before finishing the workout');
      return;
    }

    setIsSaving(true);


    try {
      // Create workout
      const { workout } = await workoutService.create({
        date: format(session.startTime, 'yyyy-MM-dd'),
        name: session.workoutName,
        durationMinutes: Math.floor(elapsedSeconds / 60),
      });

      // Add all sets
      for (const exercise of session.exercises) {
        for (const set of exercise.sets) {
          await workoutService.addSet(workout.id, {
            exerciseId: exercise.exerciseId,
            setNumber: set.setNumber,
            reps: set.reps,
            weight: set.weight,
            rpe: set.rpe,
          });
        }
      }

      finishSession();
      navigate('/workouts');
      setToast({ message: 'Workout saved! 💪', type: 'success' });

    } catch (error) {
      console.error('Failed to save workout:', error);
      alert('Failed to save workout. Please try again.');
    } finally {
      setIsSaving(false);
    }

  };

  const handleAddSet = (exerciseId: string) => {
    hapticFeedback('light')
    const exercise = session?.exercises.find(ex => ex.exerciseId === exerciseId);
    if (!exercise) return;

    // Pre-fill with last set's values or previous session
    let defaultWeight = 0;
    let defaultReps = 10;

    if (exercise.sets.length > 0) {
      const lastSet = exercise.sets[exercise.sets.length - 1];
      defaultWeight = lastSet.weight;
      defaultReps = lastSet.reps;
    } else if (exercise.previousData && exercise.previousData.sets.length > 0) {
      const lastPrevious = exercise.previousData.sets[0];
      defaultWeight = lastPrevious.weight;
      defaultReps = lastPrevious.reps;
    }

    addSet(exerciseId, { reps: defaultReps, weight: defaultWeight });
  };

/*
  const handleCopyPreviousWorkout = (exerciseId: string) => {
    const exercise = session?.exercises.find(ex => ex.exerciseId === exerciseId);
    if (!exercise?.previousData?.sets) return;

    // Add all previous sets
    exercise.previousData.sets.forEach((prevSet) => {
        addSet(exerciseId, {
        reps: prevSet.reps,
        weight: prevSet.weight,
        rpe: prevSet.rpe,
        });
    });
  }; 
*/

  // Naming screen
  if (!session) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Start Workout</h1>
            <p className="text-gray-400">What are you training today?</p>
          </div>

          <div className="bg-gray-800 rounded-2xl p-6 mb-4">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Workout Name
            </label>
            <input
              type="text"
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              placeholder="e.g., Push Day A"
              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              autoFocus
            />
            
            <div className="mt-4 flex gap-2 flex-wrap">
              {['Push Day', 'Pull Day', 'Leg Day', 'Upper Body', 'Lower Body', 'Full Body'].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setWorkoutName(preset)}
                  className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleStartWorkout}
            className="w-full bg-primary-600 text-white py-4 rounded-xl font-semibold text-lg shadow-lg hover:bg-primary-700 active:scale-95 transition-all"
          >
            Start Workout
          </button>

          <button
            onClick={() => navigate('/dashboard')}
            className="w-full mt-3 text-gray-400 py-3 hover:text-white transition"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Active workout screen
  return (
    <div className="min-h-screen bg-gray-900 text-white pb-24">
        {/* Header with timer and cancel */}
        <div className="sticky top-0 bg-gray-800 border-b border-gray-700 p-4 z-10">
            <div className="flex items-center justify-between mb-3">
                <button
                onClick={handleCancelWorkout}
                className="text-gray-400 hover:text-white"
                >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                </button>
                <div className="text-center flex-1">
                <div className="text-2xl font-mono font-bold text-primary-400">
                    {formatTime(elapsedSeconds)}
                </div>
                <p className="text-xs text-gray-400">Duration</p>
                </div>
                <div className="w-6"></div> {/* Spacer for centering */}
            </div>
            <div>
                <h1 className="text-xl font-bold">{session.workoutName}</h1>
                <p className="text-sm text-gray-400">{format(session.startTime, 'MMM d, yyyy')}</p>
            </div>
        </div>

        {/* Exercises list */}
        <div className="p-4">
            {session.exercises.length === 0 ? (
            <div className="text-center py-16">
                <div className="text-6xl mb-4">💪</div>
                <p className="text-gray-400 mb-6">No exercises added yet</p>
                <button
                onClick={handleAddExercise}
                className="bg-primary-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-700 active:scale-95 transition-all"
                >
                Add First Exercise
                </button>
            </div>
        ) : (
          <>
            {/* Add Exercise button at TOP */}
            <button
                onClick={handleAddExercise}
                className="w-full mb-4 bg-primary-600 text-white py-4 rounded-xl font-semibold hover:bg-primary-700 active:scale-95 transition flex items-center justify-center gap-2"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
                Add Exercise
            </button>

            {/* Exercise cards */}
            <div className="space-y-4">
              {...session.exercises.reverse().map((exercise) => (
                <div key={exercise.exerciseId} className="bg-gray-800 rounded-2xl p-4">
                    <div className="flex items-start justify-between mb-1">
                    <div>
                        <h3 className="font-semibold text-lg">{exercise.exerciseName}</h3>
                        <p className="text-xs text-gray-400 capitalize">
                        {exercise.equipment} • {exercise.category}
                        </p>
                    </div>

                    <button
                        onClick={() => removeExercise(exercise.exerciseId)}
                        className="text-gray-500 hover:text-red-400 transition p-1"
                        aria-label="Remove exercise"
                    >
                        <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                        />
                        </svg>
                    </button>
                    </div>


                    {/* Previous session data */}
                    {exercise.previousData && (
                    <div className="mb-3 p-3 bg-gray-700/50 border border-gray-600 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-medium text-primary-400">
                            Last performed: {new Date(exercise.previousData.lastPerformed).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-400">{exercise.previousData.workoutName}</p>
                        </div>
                        <div className="flex gap-3 overflow-x-auto">
                        {exercise.previousData.sets.map((set, idx) => (
                            <div key={idx} className="flex-shrink-0 text-sm">
                            <span className="text-gray-400">Set {set.setNumber}: </span>
                            <span className="text-white font-medium">
                                {set.weight}kg × {set.reps}
                            </span>
                            {set.rpe && <span className="text-gray-400 ml-1">@{set.rpe}</span>}
                            </div>
                        ))}
                        </div>
                    </div>
                    )}

                    <button
                        onClick={() => handleAddSet(exercise.exerciseId)}
                        className="w-full mt-3 mb-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition"
                        >
                            + Add Set
                    </button>

                    {/* Current sets */}
                    <div className="space-y-3">
                    {exercise.sets.map((set) => (
                        <div
                        key={set.setNumber}
                        className="bg-gray-700 p-4 rounded-lg"
                        >
                        {/* Set number header */}
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-gray-400 font-mono text-sm">Set #{set.setNumber}</span>
                            <button
                            onClick={() => deleteSet(exercise.exerciseId, set.setNumber)}
                            className="text-red-400 hover:text-red-300 p-1"
                            >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            </button>
                        </div>

                        {/* Weight controls */}
                        <div className="mb-3">
                            <p className="text-xs text-gray-400 mb-2 font-medium">Weight</p>
                            <div className="flex items-center gap-2">
                            <button
                                onClick={() =>
                                updateSet(exercise.exerciseId, set.setNumber, {
                                    weight: Math.max(0, Number(set.weight) - 10),
                                })
                                }
                                className="w-12 h-12 bg-gray-600 hover:bg-gray-500 active:bg-gray-400 rounded-xl flex items-center justify-center active:scale-95 transition"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M20 12H4" />
                                </svg>
                            </button>
                            
                            <div className="flex-1 relative">
                                <input
                                    type="number"
                                    inputMode="decimal"
                                    value={set.weight}
                                    onChange={(e) =>
                                        updateSet(exercise.exerciseId, set.setNumber, {
                                        weight: parseFloat(e.target.value) || 0,
                                        })
                                    }
                                    className="w-full px-4 py-3 pr-12 bg-gray-600 rounded-xl text-center text-xl font-bold outline-none focus:ring-2 focus:ring-primary-500"
                                    placeholder="0"
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold pointer-events-none">
                                    kg
                                </span>
                            </div>
                            
                            <button
                                onClick={() =>
                                updateSet(exercise.exerciseId, set.setNumber, {
                                    weight: Number(set.weight) + 10,
                                })
                                }
                                className="w-12 h-12 bg-gray-600 hover:bg-gray-500 active:bg-gray-400 rounded-xl flex items-center justify-center active:scale-95 transition"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                                </svg>
                            </button>
                            </div>
                        </div>

                        {/* Reps controls */}
                        <div>
                            <p className="text-xs text-gray-400 mb-2 font-medium">Reps</p>
                            <div className="flex items-center gap-2">
                            <button
                                onClick={() =>
                                updateSet(exercise.exerciseId, set.setNumber, {
                                    reps: Math.max(1, Number(set.reps) - 1),
                                })
                                }
                                className="w-20 h-12 bg-gray-600 hover:bg-gray-500 active:bg-gray-400 rounded-xl flex items-center justify-center active:scale-95 transition"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M20 12H4" />
                                </svg>
                            </button>
                            
                            
                            <input
                                type="number"
                                inputMode="numeric"
                                value={set.reps}
                                onChange={(e) =>
                                updateSet(exercise.exerciseId, set.setNumber, {
                                    reps: parseInt(e.target.value) || 1,
                                })
                                }
                                className="w-full h-12 px-1 py-3 bg-gray-600 rounded-xl text-center text-xl font-bold outline-none focus:ring-2 focus:ring-primary-500"
                                placeholder="0"
                            />
                            
                            <button
                                onClick={() =>
                                updateSet(exercise.exerciseId, set.setNumber, {
                                    reps: Number(set.reps) + 1,
                                })
                                }
                                className="w-20  h-12 bg-gray-600 hover:bg-gray-500 active:bg-gray-400 rounded-xl flex items-center justify-center active:scale-95 transition"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                                </svg>
                            </button>
                            </div>
                        </div>
                        </div>
                    ))}
                    </div>


                </div>
                ))}
            </div>
          </>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-xl font-bold mb-2">Cancel Workout?</h3>
            <p className="text-gray-400 mb-6">
              Your progress will be lost. Are you sure you want to cancel?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="flex-1 bg-gray-700 text-white py-3 rounded-xl font-semibold hover:bg-gray-600 transition"
              >
                Keep Training
              </button>
              <button
                onClick={confirmCancelWorkout}
                className="flex-1 bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 transition"
              >
                Cancel Workout
              </button>
            </div>
          </div>
        </div>
      )}



      {/* Bottom action bar */}
      {session.exercises.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-4">
          <button
            onClick={handleFinishWorkout}
            disabled={isSaving}
            className="w-full bg-green-600 text-white py-4 rounded-xl font-semibold text-lg shadow-lg hover:bg-green-700 active:scale-95 transition-all disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Finish Workout'}
          </button>
        </div>
      )}
      {toast && (
        <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};