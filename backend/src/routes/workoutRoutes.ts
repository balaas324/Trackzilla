import { Router } from 'express';
import {
  createWorkout,
  getWorkouts,
  getWorkoutById,
  updateWorkout,
  deleteWorkout,
  addSetToWorkout,
  updateSet,
  deleteSet,
  getExerciseHistory,
} from '../controllers/workoutController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All workout routes require authentication
router.use(authenticate);

// Exercise history
router.get('/exercises/:exerciseId/history', getExerciseHistory);

router.post('/', createWorkout);
router.get('/', getWorkouts);
router.get('/:id', getWorkoutById);
router.put('/:id', updateWorkout);
router.delete('/:id', deleteWorkout);

// Set management
router.post('/:id/sets', addSetToWorkout);
router.put('/sets/:id', updateSet);
router.delete('/sets/:id', deleteSet);



export { router as workoutRoutes };