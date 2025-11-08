'use server';
/**
 * @fileOverview A flow to generate rapid-fire questions for a given topic.
 *
 * - generateRapidQuestions - A function that creates rapid questions.
 * - GenerateRapidQuestionsInput - The input type for the function.
 * - GenerateRapidQuestionsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateRapidQuestionsInputSchema = z.object({
  topic: z.string().describe('The topic to generate questions for.'),
});
export type GenerateRapidQuestionsInput = z.infer<
  typeof GenerateRapidQuestionsInputSchema
>;

const RapidQuestionSchema = z.object({
  question: z.string().describe('A single, concise question.'),
  answer: z
    .string()
    .describe('A brief, direct answer to the question.'),
});
export type RapidQuestion = z.infer<typeof RapidQuestionSchema>;

const GenerateRapidQuestionsOutputSchema = z.object({
  questions: z
    .array(RapidQuestionSchema)
    .describe('An array of generated rapid-fire questions.'),
});
export type GenerateRapidQuestionsOutput = z.infer<
  typeof GenerateRapidQuestionsOutputSchema
>;

export async function generateRapidQuestions(
  input: GenerateRapidQuestionsInput
): Promise<GenerateRapidQuestionsOutput> {
  const prompt = ai.definePrompt({
    name: 'generateRapidQuestionsPrompt',
    input: { schema: GenerateRapidQuestionsInputSchema },
    output: { schema: GenerateRapidQuestionsOutputSchema },
    prompt: `You are a study assistant that creates quick, rapid-fire questions. Generate a list of 10 short questions for the following topic.

  Topic: {{{topic}}}

  For each item, provide a 'question' and a short, direct 'answer'. The goal is quick recall.`,
  });

  const generateRapidQuestionsFlow = ai.defineFlow(
    {
      name: 'generateRapidQuestionsFlow',
      inputSchema: GenerateRapidQuestionsInputSchema,
      outputSchema: GenerateRapidQuestionsOutputSchema,
    },
    async (input) => {
      const { output } = await prompt(input);
      return output!;
    }
  );

  return generateRapidQuestionsFlow(input);
}
