'use server';
/**
 * @fileOverview A flow to generate a personalized workout plan.
 *
 * - generateWorkout - A function that creates a workout.
 * - GenerateWorkoutInput - The input type for the function.
 * - GeneratedWorkout - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateWorkoutInputSchema = z.object({
  description: z
    .string()
    .describe(
      'A user-provided description of their fitness goal, available time, and preferences.'
    ),
});
export type GenerateWorkoutInput = z.infer<typeof GenerateWorkoutInputSchema>;

const ExerciseSchema = z.object({
  exerciseName: z.string().describe('The name of the exercise.'),
  sets: z.string().describe('The number of sets (e.g., "3 sets").'),
  reps: z.string().describe('The number of repetitions or duration (e.g., "10-12 reps" or "30 seconds").'),
  instructions: z.string().describe('Brief instructions on how to perform the exercise.'),
});

const GeneratedWorkoutSchema = z.object({
  workoutName: z.string().describe('A catchy name for the generated workout plan.'),
  workoutDescription: z.string().describe('A brief, encouraging description of the workout.'),
  exercises: z
    .array(ExerciseSchema)
    .describe('An array of exercises for the workout session.'),
});
export type GeneratedWorkout = z.infer<typeof GeneratedWorkoutSchema>;

const prompt = ai.definePrompt({
  name: 'generateWorkoutPrompt',
  input: { schema: GenerateWorkoutInputSchema },
  output: { schema: GeneratedWorkoutSchema },
  prompt: `You are an expert fitness coach. Based on the user's description, create a personalized workout plan.

User's goal: "{{{description}}}"

Generate a suitable workout plan with a name, a brief description, and a list of exercises.
For each exercise, provide the name, the number of sets and reps, and simple instructions.
The plan should be effective and safe.`,
});

const generateWorkoutFlow = ai.defineFlow(
  {
    name: 'generateWorkoutFlow',
    inputSchema: GenerateWorkoutInputSchema,
    outputSchema: GeneratedWorkoutSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function generateWorkout(
    input: GenerateWorkoutInput
): Promise<GeneratedWorkout> {
    return generateWorkoutFlow(input);
}
