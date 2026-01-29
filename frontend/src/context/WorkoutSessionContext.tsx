import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { workoutService } from '../services/workouts';

interface SessionSet {
  setNumber: number;
  reps: number;
  weight: number;
  rpe?: number;
  completed: boolean;
}

interface PreviousSessionData {
  lastPerformed: string;
  workoutName: string;
  sets: Array<{
    setNumber: number;
    reps: number;
    weight: number;
    rpe?: number;
  }>;
}

interface SessionExercise {
  exerciseId: string;
  exerciseName: string;
  category: string;
  equipment: string;
  sets: SessionSet[];
  previousData?: PreviousSessionData; // Changed from previousSets
}

interface WorkoutSession {
  workoutName: string;
  startTime: Date;
  exercises: SessionExercise[];
}

interface WorkoutSessionContextType {
  session: WorkoutSession | null;
  startSession: (name: string) => void;
  addExercise: (exerciseId: string, exerciseName: string, category: string, equipment: string) => Promise<void>;
  addSet: (exerciseId: string, set: Omit<SessionSet, 'setNumber' | 'completed'>) => void;
  updateSet: (exerciseId: string, setNumber: number, updates: Partial<SessionSet>) => void;
  deleteSet: (exerciseId: string, setNumber: number) => void;
  removeExercise: (exerciseId: string) => void;
  finishSession: () => WorkoutSession | null;
  clearSession: () => void;
}

const WorkoutSessionContext = createContext<WorkoutSessionContextType | undefined>(undefined);

  const STORAGE_KEY = 'trackzilla_active_session';

    export const WorkoutSessionProvider = ({ children }: { children: ReactNode }) => {
    const [session, setSession] = useState<WorkoutSession | null>(null);

    // Load session from localStorage on mount
    useEffect(() => {
        const savedSession = localStorage.getItem(STORAGE_KEY);
        if (savedSession) {
        try {
            const parsed = JSON.parse(savedSession);
            // Convert startTime string back to Date
            parsed.startTime = new Date(parsed.startTime);
            setSession(parsed);
        } catch (error) {
            console.error('Failed to load saved session:', error);
            localStorage.removeItem(STORAGE_KEY);
        }
        }
    }, []);

    // Save session to localStorage whenever it changes
    useEffect(() => {
        if (session) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        } else {
        localStorage.removeItem(STORAGE_KEY);
        }
    }, [session]);
    
  const startSession = (name: string) => {
    setSession({
      workoutName: name,
      startTime: new Date(),
      exercises: [],
    });
  };

    const addExercise = async (exerciseId: string, exerciseName: string, category: string, equipment: string) => {
        if (!session) return;

        const exists = session.exercises.find(ex => ex.exerciseId === exerciseId);
        if (exists) return;

        let previousData: PreviousSessionData | undefined;
        try {
            const history = await workoutService.getExerciseHistory(exerciseId);
            if (history.lastPerformed) {
            previousData = {
                lastPerformed: history.lastPerformed,
                workoutName: history.workoutName || 'Previous workout',
                sets: history.sets,
            };
            }
        } catch (error) {
            console.error('Failed to fetch exercise history:', error);
        }

        const newExercise: SessionExercise = {
            exerciseId,
            exerciseName,
            category,
            equipment,
            sets: [],
            previousData,
        };

        setSession({
            ...session,
            exercises: [newExercise, ...session.exercises], // Add to beginning with spread
        });
    };

    const addSet = (exerciseId: string, set: Omit<SessionSet, 'setNumber' | 'completed'>) => {
    if (!session) return;

    setSession({
        ...session,
        exercises: session.exercises.map(ex => {
        if (ex.exerciseId === exerciseId) {
            const newSetNumber = ex.sets.length + 1;
            return {
            ...ex,
            sets: [{ ...set, setNumber: newSetNumber, completed: true }, ...ex.sets], // Add to beginning
            };
        }
        return ex;
        }),
    });
    };

  const updateSet = (exerciseId: string, setNumber: number, updates: Partial<SessionSet>) => {
    if (!session) return;

    setSession({
      ...session,
      exercises: session.exercises.map(ex => {
        if (ex.exerciseId === exerciseId) {
          return {
            ...ex,
            sets: ex.sets.map(set =>
              set.setNumber === setNumber ? { ...set, ...updates } : set
            ),
          };
        }
        return ex;
      }),
    });
  };

  const deleteSet = (exerciseId: string, setNumber: number) => {
    if (!session) return;

    setSession({
      ...session,
      exercises: session.exercises.map(ex => {
        if (ex.exerciseId === exerciseId) {
          const filteredSets = ex.sets.filter(set => set.setNumber !== setNumber);
          // Renumber sets
          return {
            ...ex,
            sets: filteredSets.map((set, idx) => ({ ...set, setNumber: idx + 1 })),
          };
        }
        return ex;
      }),
    });
  };

  const removeExercise = (exerciseId: string) => {
    if (!session) return;

    setSession({
        ...session,
        exercises: session.exercises.filter(
        ex => ex.exerciseId !== exerciseId
        ),
    });
  };


  const finishSession = () => {
    const completedSession = session;
    setSession(null);
    localStorage.removeItem(STORAGE_KEY);
    return completedSession;
  };

  const clearSession = () => {
    setSession(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <WorkoutSessionContext.Provider
      value={{
        session,
        startSession,
        addExercise,
        addSet,
        updateSet,
        deleteSet,
        removeExercise,
        finishSession,
        clearSession,
      }}
    >
      {children}
    </WorkoutSessionContext.Provider>
  );
};

export const useWorkoutSession = () => {
  const context = useContext(WorkoutSessionContext);
  if (context === undefined) {
    throw new Error('useWorkoutSession must be used within WorkoutSessionProvider');
  }
  return context;
};