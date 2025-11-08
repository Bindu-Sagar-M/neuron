'use server';
/**
 * @fileOverview A flow to generate a challenge for a word guessing game.
 *
 * - generateGameChallenge - A function that creates a game challenge.
 * - GenerateGameChallengeInput - The input type for the function.
 * - GenerateGameChallengeOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateGameChallengeInputSchema = z.object({
  topic: z.string().describe('The topic to generate a game challenge for.'),
});
export type GenerateGameChallengeInput = z.infer<
  typeof GenerateGameChallengeInputSchema
>;

const GenerateGameChallengeOutputSchema = z.object({
  term: z
    .string()
    .describe(
      'A key term or concept from the topic. Should be a single word or a short phrase (2-3 words max).'
    ),
  hint: z.string().describe('A clue or definition for the term.'),
});
export type GenerateGameChallengeOutput = z.infer<
  typeof GenerateGameChallengeOutputSchema
>;

export async function generateGameChallenge(
  input: GenerateGameChallengeInput
): Promise<GenerateGameChallengeOutput> {
  const prompt = ai.definePrompt({
    name: 'generateGameChallengePrompt',
    input: { schema: GenerateGameChallengeInputSchema },
    output: { schema: GenerateGameChallengeOutputSchema },
    prompt: `You are a game master creating a word guessing game.
Given the following topic, provide one key 'term' and a creative 'hint' for it.

The term should be a common concept, person, or place related to the topic.
The hint should be clear but not too obvious.
Ensure the term consists only of letters and spaces.

Topic: {{{topic}}}`,
  });

  const generateGameChallengeFlow = ai.defineFlow(
    {
      name: 'generateGameChallengeFlow',
      inputSchema: GenerateGameChallengeInputSchema,
      outputSchema: GenerateGameChallengeOutputSchema,
    },
    async (input) => {
      const { output } = await prompt(input);
      return output!;
    }
  );

  return generateGameChallengeFlow(input);
}
