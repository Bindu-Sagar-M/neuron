'use server';
/**
 * @fileOverview A flow to generate a quick home workout.
 *
 * - generateHomeWorkout - A function that creates a home workout.
 * - GeneratedHomeWorkout - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExerciseSchema = z.object({
  exerciseName: z.string().describe('The name of the exercise.'),
  duration: z.string().describe('The duration or number of repetitions (e.g., "45 seconds", "15 reps").'),
  instructions: z.string().describe('Brief, clear instructions on how to perform the exercise.'),
});

const GeneratedHomeWorkoutSchema = z.object({
  workoutName: z.string().describe('A name for the workout (e.g., "20-Minute Cardio Blast").'),
  exercises: z
    .array(ExerciseSchema)
    .describe('An array of 5-7 exercises for the workout session.'),
});
export type GeneratedHomeWorkout = z.infer<typeof GeneratedHomeWorkoutSchema>;

const prompt = ai.definePrompt({
  name: 'generateHomeWorkoutPrompt',
  output: { schema: GeneratedHomeWorkoutSchema },
  prompt: `You are a fitness coach who creates quick and effective home workouts.
Generate a no-equipment workout plan that can be completed in 20 minutes or less.
The workout should include a warm-up, a main circuit, and a cool-down.
Provide a name for the workout and a list of 5-7 exercises.
For each exercise, provide its name, the duration or number of reps, and simple instructions.`,
});

const generateHomeWorkoutFlow = ai.defineFlow(
  {
    name: 'generateHomeWorkoutFlow',
    outputSchema: GeneratedHomeWorkoutSchema,
  },
  async () => {
    const { output } = await prompt();
    return output!;
  }
);

export async function generateHomeWorkout(): Promise<GeneratedHomeWorkout> {
    return generateHomeWorkoutFlow();
}