import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllExercises = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, equipment, search } = req.query;

    const where: any = {};

    if (category) {
      where.category = category;
    }

    if (equipment) {
      where.equipment = equipment;
    }

    if (search) {
      where.name = {
        contains: search as string,
        mode: 'insensitive',
      };
    }

    const exercises = await prisma.exercise.findMany({
      where,
      orderBy: {
        name: 'asc',
      },
    });

    res.json({ exercises });
  } catch (error) {
    console.error('Get exercises error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getExerciseById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;

    const exercise = await prisma.exercise.findUnique({
      where: { id },
    });

    if (!exercise) {
      res.status(404).json({ error: 'Exercise not found' });
      return;
    }

    res.json({ exercise });
  } catch (error) {
    console.error('Get exercise error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createExercise = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, category, equipment, description, videoUrl } = req.body;

    if (!name || !category || !equipment) {
      res.status(400).json({ error: 'Name, category, and equipment are required' });
      return;
    }

    const exercise = await prisma.exercise.create({
      data: {
        name,
        category,
        equipment,
        description,
        videoUrl,
      },
    });

    res.status(201).json({ exercise });
  } catch (error) {
    console.error('Create exercise error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};