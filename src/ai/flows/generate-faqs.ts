'use server';
/**
 * @fileOverview A flow to generate frequently asked questions for a given topic.
 *
 * - generateFaqs - A function that creates FAQs.
 * - GenerateFaqsInput - The input type for the function.
 * - GenerateFaqsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateFaqsInputSchema = z.object({
  topic: z.string().describe('The topic to generate FAQs for.'),
});
export type GenerateFaqsInput = z.infer<typeof GenerateFaqsInputSchema>;

const FAQSchema = z.object({
    question: z.string().describe('The frequently asked question.'),
    answer: z.string().describe('The answer to the question.'),
});
export type FAQ = z.infer<typeof FAQSchema>;

const GenerateFaqsOutputSchema = z.object({
  faqs: z.array(FAQSchema).describe('An array of generated FAQs.'),
});
export type GenerateFaqsOutput = z.infer<typeof GenerateFaqsOutputSchema>;

export async function generateFaqs(
  input: GenerateFaqsInput
): Promise<GenerateFaqsOutput> {
  const prompt = ai.definePrompt({
    name: 'generateFaqsPrompt',
    input: { schema: GenerateFaqsInputSchema },
    output: { schema: GenerateFaqsOutputSchema },
    prompt: `You are a helpful assistant. Generate a list of 5 frequently asked questions (FAQs) for the following topic:

  Topic: {{{topic}}}

  For each FAQ, provide a clear 'question' and a concise 'answer'.`,
  });

  const generateFaqsFlow = ai.defineFlow(
    {
      name: 'generateFaqsFlow',
      inputSchema: GenerateFaqsInputSchema,
      outputSchema: GenerateFaqsOutputSchema,
    },
    async (input) => {
      const { output } = await prompt(input);
      return output!;
    }
  );
  return generateFaqsFlow(input);
}
