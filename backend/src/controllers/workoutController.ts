import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../types';

const prisma = new PrismaClient();

export const createWorkout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { date, name, notes, durationMinutes } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    if (!date || !name) {
      res.status(400).json({ error: 'Date and name are required' });
      return;
    }

    const workout = await prisma.workout.create({
      data: {
        userId,
        date: new Date(date),
        name,
        notes,
        durationMinutes,
      },
    });

    res.status(201).json({ workout });
  } catch (error) {
    console.error('Create workout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getWorkouts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const startDate = req.query.startDate as string | undefined;
    const endDate = req.query.endDate as string | undefined;

    const where: any = { userId };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = new Date(startDate);
      }
      if (endDate) {
        where.date.lte = new Date(endDate);
      }
    }

    const workouts = await prisma.workout.findMany({
      where,
      include: {
        sets: {
          include: {
            exercise: true,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    res.json({ workouts });
  } catch (error) {
    console.error('Get workouts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getWorkoutById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const id = req.params.id as string;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const workout = await prisma.workout.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        sets: {
          include: {
            exercise: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!workout) {
      res.status(404).json({ error: 'Workout not found' });
      return;
    }

    res.json({ workout });
  } catch (error) {
    console.error('Get workout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateWorkout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const id = req.params.id as string;
    const { name, notes, durationMinutes } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Check if workout belongs to user
    const existingWorkout = await prisma.workout.findFirst({
      where: { id, userId },
    });

    if (!existingWorkout) {
      res.status(404).json({ error: 'Workout not found' });
      return;
    }

    const workout = await prisma.workout.update({
      where: { id },
      data: {
        name,
        notes,
        durationMinutes,
      },
    });

    res.json({ workout });
  } catch (error) {
    console.error('Update workout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteWorkout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const id = req.params.id as string;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Check if workout belongs to user
    const existingWorkout = await prisma.workout.findFirst({
      where: { id, userId },
    });

    if (!existingWorkout) {
      res.status(404).json({ error: 'Workout not found' });
      return;
    }

    await prisma.workout.delete({
      where: { id },
    });

    res.json({ message: 'Workout deleted successfully' });
  } catch (error) {
    console.error('Delete workout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const addSetToWorkout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const id = req.params.id as string;
    const { exerciseId, setNumber, reps, weight, rpe, notes } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    if (!exerciseId || !setNumber || !reps || weight === undefined) {
      res.status(400).json({ error: 'Exercise ID, set number, reps, and weight are required' });
      return;
    }

    // Check if workout belongs to user
    const workout = await prisma.workout.findFirst({
      where: { id, userId },
    });

    if (!workout) {
      res.status(404).json({ error: 'Workout not found' });
      return;
    }

    const set = await prisma.workoutSet.create({
      data: {
        workoutId: id,
        exerciseId,
        setNumber,
        reps,
        weight,
        rpe,
        notes,
      },
      include: {
        exercise: true,
      },
    });

    res.status(201).json({ set });
  } catch (error) {
    console.error('Add set error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateSet = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const id = req.params.id as string;
    const { reps, weight, rpe, notes } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Check if set belongs to user's workout
    const existingSet = await prisma.workoutSet.findFirst({
      where: { 
        id,
        workout: {
          userId,
        },
      },
    });

    if (!existingSet) {
      res.status(404).json({ error: 'Set not found' });
      return;
    }

    const set = await prisma.workoutSet.update({
      where: { id },
      data: {
        reps,
        weight,
        rpe,
        notes,
      },
      include: {
        exercise: true,
      },
    });

    res.json({ set });
  } catch (error) {
    console.error('Update set error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteSet = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const id = req.params.id as string;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Check if set belongs to user's workout
    const existingSet = await prisma.workoutSet.findFirst({
      where: { 
        id,
        workout: {
          userId,
        },
      },
    });

    if (!existingSet) {
      res.status(404).json({ error: 'Set not found' });
      return;
    }

    await prisma.workoutSet.delete({
      where: { id },
    });

    res.json({ message: 'Set deleted successfully' });
  } catch (error) {
    console.error('Delete set error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getExerciseHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { exerciseId } = req.params as { exerciseId: string };

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Find the most recent workout containing this exercise
    const lastWorkout = await prisma.workout.findFirst({
      where: {
        userId,
        sets: {
          some: {
            exerciseId,
          },
        },
      },
      include: {
        sets: {
          where: {
            exerciseId,
          },
          orderBy: {
            setNumber: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!lastWorkout) {
      res.json({ lastPerformed: null, sets: [] });
      return;
    }

    res.json({
      lastPerformed: lastWorkout.date,
      workoutName: lastWorkout.name,
      sets: lastWorkout.sets.map(set => ({
        setNumber: set.setNumber,
        reps: set.reps,
        weight: set.weight,
        rpe: set.rpe,
      })),
    });
  } catch (error) {
    console.error('Get exercise history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};