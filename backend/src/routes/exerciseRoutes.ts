import { Router } from 'express';
import { getAllExercises, getExerciseById, createExercise } from '../controllers/exerciseController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', getAllExercises);
router.get('/:id', getExerciseById);
router.post('/', authenticate, createExercise); // Protected route

export { router as exerciseRoutes };