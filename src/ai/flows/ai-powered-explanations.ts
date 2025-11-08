'use server';

/**
 * @fileOverview AI-powered explanation flow to simplify complex topics.
 *
 * - explainTopic - A function that explains a given topic in simple terms.
 * - ExplainTopicInput - The input type for the explainTopic function.
 * - ExplainTopicOutput - The return type for the explainTopic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainTopicInputSchema = z.object({
  topic: z.string().describe('The topic to be explained.'),
  difficultyLevel: z.number().min(1).max(10).default(5).describe('The difficulty level (1-10) of the explanation.'),
});
export type ExplainTopicInput = z.infer<typeof ExplainTopicInputSchema>;

const ExplainTopicOutputSchema = z.object({
  explanation: z.string().describe('The explanation of the topic in simple terms.'),
});
export type ExplainTopicOutput = z.infer<typeof ExplainTopicOutputSchema>;

export async function explainTopic(input: ExplainTopicInput): Promise<ExplainTopicOutput> {
  return explainTopicFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainTopicPrompt',
  input: {schema: ExplainTopicInputSchema},
  output: {schema: ExplainTopicOutputSchema},
  prompt: `You are an expert tutor, skilled at explaining complex topics in simple, easy-to-understand terms.

  The student wants to understand the following topic:
  {{topic}}

  Explain it in a way that is appropriate for a difficulty level of {{difficultyLevel}} (1 being very simple, 10 being very complex).

  Break down the explanation into comfy steps.
  `,
});

const explainTopicFlow = ai.defineFlow(
  {
    name: 'explainTopicFlow',
    inputSchema: ExplainTopicInputSchema,
    outputSchema: ExplainTopicOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
