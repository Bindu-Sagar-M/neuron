'use server';
/**
 * @fileOverview A flow to generate a simple breathing exercise.
 *
 * - generateBreathingExercise - A function that creates a breathing exercise.
 * - GeneratedBreathingExercise - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GeneratedBreathingExerciseSchema = z.object({
  name: z.string().describe('The name of the breathing technique (e.g., "Box Breathing", "4-7-8 Breathing").'),
  description: z.string().describe('A brief explanation of the exercise and its benefits.'),
  steps: z
    .array(z.string())
    .describe('A list of simple, step-by-step instructions to perform the exercise.'),
});
export type GeneratedBreathingExercise = z.infer<typeof GeneratedBreathingExerciseSchema>;

const prompt = ai.definePrompt({
  name: 'generateBreathingExercisePrompt',
  output: { schema: GeneratedBreathingExerciseSchema },
  prompt: `You are a mindfulness coach. Generate one simple, effective breathing exercise for immediate stress relief.

Choose a common and easy-to-learn technique like Box Breathing or 4-7-8 breathing.

Provide the following:
- The 'name' of the technique.
- A brief 'description' of its purpose.
- A list of 3-5 simple 'steps' to guide the user through it. Keep the language very clear and direct.`,
});

const generateBreathingExerciseFlow = ai.defineFlow(
  {
    name: 'generateBreathingExerciseFlow',
    outputSchema: GeneratedBreathingExerciseSchema,
  },
  async () => {
    const { output } = await prompt();
    return output!;
  }
);

export async function generateBreathingExercise(): Promise<GeneratedBreathingExercise> {
  return generateBreathingExerciseFlow();
}
