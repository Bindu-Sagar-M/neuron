'use server';
/**
 * @fileOverview A flow to generate a guided meditation script.
 *
 * - generateMeditation - A function that creates a meditation script.
 * - GenerateMeditationInput - The input type for the function.
 * - GeneratedMeditation - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateMeditationInputSchema = z.object({
  theme: z
    .string()
    .describe(
      'The theme of the meditation, e.g., "stress relief", "focus", "gratitude".'
    ),
});
export type GenerateMeditationInput = z.infer<
  typeof GenerateMeditationInputSchema
>;

const GeneratedMeditationSchema = z.object({
  title: z.string().describe('A calming title for the meditation.'),
  durationMinutes: z
    .number()
    .describe('The estimated duration of the meditation in minutes (e.g., 5, 10).'),
  script: z
    .string()
    .describe(
      'The full guided meditation script, with pauses indicated by ellipses (...).'
    ),
});
export type GeneratedMeditation = z.infer<typeof GeneratedMeditationSchema>;

const prompt = ai.definePrompt({
  name: 'generateMeditationPrompt',
  input: { schema: GenerateMeditationInputSchema },
  output: { schema: GeneratedMeditationSchema },
  prompt: `You are an experienced and compassionate meditation guide. Create a short guided meditation script based on the following theme.

Theme: "{{{theme}}}"

The script should be calming, easy to follow, and suitable for beginners. Structure it with a clear beginning (settling in), middle (main practice), and end (returning to awareness).
- Generate a suitable 'title'.
- Estimate the 'durationMinutes' (between 5 to 10 minutes).
- Write the 'script' with clear instructions. Use "..." to indicate pauses for the user to follow along.
- The tone should be gentle, reassuring, and soothing.
- Use simple language.
`,
});

const generateMeditationFlow = ai.defineFlow(
  {
    name: 'generateMeditationFlow',
    inputSchema: GenerateMeditationInputSchema,
    outputSchema: GeneratedMeditationSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function generateMeditation(
  input: GenerateMeditationInput
): Promise<GeneratedMeditation> {
  return generateMeditationFlow(input);
}
