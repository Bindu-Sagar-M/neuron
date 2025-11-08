'use server';
/**
 * @fileOverview A flow to find practical examples for a given topic.
 *
 * - findExamples - A function that searches for examples.
 * - FindExamplesInput - The input type for the function.
 * - FindExamplesOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FindExamplesInputSchema = z.object({
  topic: z.string().describe('The topic to find examples for.'),
});
export type FindExamplesInput = z.infer<typeof FindExamplesInputSchema>;

const ExampleSchema = z.object({
  title: z.string().describe('A title for the example.'),
  description: z.string().describe('A description of the practical example.'),
  source: z.string().optional().describe('The source or context of the example (e.g., textbook name, real-world scenario).'),
});
export type Example = z.infer<typeof ExampleSchema>;

const FindExamplesOutputSchema = z.object({
  examples: z
    .array(ExampleSchema)
    .describe('An array of practical examples.'),
});
export type FindExamplesOutput = z.infer<typeof FindExamplesOutputSchema>;

export async function findExamples(
  input: FindExamplesInput
): Promise<FindExamplesOutput> {
  const prompt = ai.definePrompt({
    name: 'findExamplesPrompt',
    input: { schema: FindExamplesInputSchema },
    output: { schema: FindExamplesOutputSchema },
    prompt: `You are a helpful teaching assistant. Provide 3 practical, real-world examples for the following topic:

Topic: {{{topic}}}

For each example, provide a 'title', a 'description' explaining the example, and an optional 'source' if applicable.`,
  });

  const findExamplesFlow = ai.defineFlow(
    {
      name: 'findExamplesFlow',
      inputSchema: FindExamplesInputSchema,
      outputSchema: FindExamplesOutputSchema,
    },
    async (input) => {
      const { output } = await prompt(input);
      return output!;
    }
  );

  return findExamplesFlow(input);
}
