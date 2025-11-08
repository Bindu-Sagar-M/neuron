'use server';
/**
 * @fileOverview A flow to generate flashcards for a given topic.
 *
 * - generateFlashcards - A function that creates flashcards.
 * - GenerateFlashcardsInput - The input type for the function.
 * - GenerateFlashcardsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateFlashcardsInputSchema = z.object({
  topic: z.string().describe('The topic to generate flashcards for.'),
});
export type GenerateFlashcardsInput = z.infer<
  typeof GenerateFlashcardsInputSchema
>;

const FlashcardSchema = z.object({
    front: z.string().describe('The front side of the flashcard (a question or term).'),
    back: z.string().describe('The back side of the flashcard (the answer or definition).'),
});
export type Flashcard = z.infer<typeof FlashcardSchema>;


const GenerateFlashcardsOutputSchema = z.object({
  flashcards: z.array(FlashcardSchema).describe('An array of generated flashcards.'),
});
export type GenerateFlashcardsOutput = z.infer<
  typeof GenerateFlashcardsOutputSchema
>;

export async function generateFlashcards(
  input: GenerateFlashcardsInput
): Promise<GenerateFlashcardsOutput> {
  
  const prompt = ai.definePrompt({
    name: 'generateFlashcardsPrompt',
    input: { schema: GenerateFlashcardsInputSchema },
    output: { schema: GenerateFlashcardsOutputSchema },
    prompt: `You are a helpful study assistant. Generate a set of 5-10 flashcards for the following topic:

  Topic: {{{topic}}}

  Each flashcard should have a 'front' with a question or key term, and a 'back' with the corresponding answer or definition.
  Keep the content concise and focused on the most important concepts.`,
  });

  const generateFlashcardsFlow = ai.defineFlow(
    {
      name: 'generateFlashcardsFlow',
      inputSchema: GenerateFlashcardsInputSchema,
      outputSchema: GenerateFlashcardsOutputSchema,
    },
    async (input) => {
      const { output } = await prompt(input);
      return output!;
    }
  );

  return generateFlashcardsFlow(input);
}
