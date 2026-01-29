/// <reference types="node" />
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const exercises = [
  // Chest
  { name: 'Barbell Bench Press', category: 'chest', equipment: 'barbell', description: 'Flat barbell bench press for chest development' },
  { name: 'Incline Dumbbell Press', category: 'chest', equipment: 'dumbbell', description: 'Incline press targeting upper chest' },
  { name: 'Push-ups', category: 'chest', equipment: 'bodyweight', description: 'Classic bodyweight chest exercise' },
  { name: 'Cable Flyes', category: 'chest', equipment: 'cable', description: 'Cable chest flyes for isolation' },
  
  // Back
  { name: 'Deadlift', category: 'back', equipment: 'barbell', description: 'Compound exercise for posterior chain' },
  { name: 'Barbell Row', category: 'back', equipment: 'barbell', description: 'Bent over row for back thickness' },
  { name: 'Pull-ups', category: 'back', equipment: 'bodyweight', description: 'Bodyweight back exercise' },
  { name: 'Lat Pulldown', category: 'back', equipment: 'machine', description: 'Machine exercise for lats' },
  { name: 'Dumbbell Row', category: 'back', equipment: 'dumbbell', description: 'Single arm dumbbell row' },
  
  // Legs
  { name: 'Barbell Squat', category: 'legs', equipment: 'barbell', description: 'King of leg exercises' },
  { name: 'Romanian Deadlift', category: 'legs', equipment: 'barbell', description: 'Hamstring focused deadlift variation' },
  { name: 'Leg Press', category: 'legs', equipment: 'machine', description: 'Machine leg press' },
  { name: 'Leg Curl', category: 'legs', equipment: 'machine', description: 'Hamstring isolation' },
  { name: 'Leg Extension', category: 'legs', equipment: 'machine', description: 'Quad isolation' },
  { name: 'Bulgarian Split Squat', category: 'legs', equipment: 'dumbbell', description: 'Single leg squat variation' },
  
  // Shoulders
  { name: 'Overhead Press', category: 'shoulders', equipment: 'barbell', description: 'Standing barbell press' },
  { name: 'Dumbbell Shoulder Press', category: 'shoulders', equipment: 'dumbbell', description: 'Seated dumbbell press' },
  { name: 'Lateral Raise', category: 'shoulders', equipment: 'dumbbell', description: 'Side delt isolation' },
  { name: 'Face Pulls', category: 'shoulders', equipment: 'cable', description: 'Rear delt and upper back' },
  
  // Arms
  { name: 'Barbell Curl', category: 'arms', equipment: 'barbell', description: 'Classic bicep exercise' },
  { name: 'Dumbbell Curl', category: 'arms', equipment: 'dumbbell', description: 'Dumbbell bicep curl' },
  { name: 'Tricep Dips', category: 'arms', equipment: 'bodyweight', description: 'Bodyweight tricep exercise' },
  { name: 'Tricep Pushdown', category: 'arms', equipment: 'cable', description: 'Cable tricep extension' },
  { name: 'Hammer Curl', category: 'arms', equipment: 'dumbbell', description: 'Neutral grip bicep curl' },
  
  // Core
  { name: 'Plank', category: 'core', equipment: 'bodyweight', description: 'Isometric core exercise' },
  { name: 'Crunches', category: 'core', equipment: 'bodyweight', description: 'Basic ab exercise' },
  { name: 'Cable Crunch', category: 'core', equipment: 'cable', description: 'Weighted ab exercise' },
  { name: 'Hanging Leg Raise', category: 'core', equipment: 'bodyweight', description: 'Advanced ab exercise' },
];

async function main() {
  console.log('🌱 Seeding database...');

  for (const exercise of exercises) {
    await prisma.exercise.create({
      data: exercise,
    });
  }

  console.log('✅ Seeding completed!');
  console.log(`📝 Created ${exercises.length} exercises`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });