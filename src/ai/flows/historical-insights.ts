'use server';
/**
 * @fileOverview Provides a history of topics searched for each subject.
 *
 * - getHistoricalInsights - A function that retrieves the search history for a given subject.
 * - HistoricalInsightsInput - The input type for the getHistoricalInsights function.
 * - HistoricalInsightsOutput - The return type for the getHistoricalInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HistoricalInsightsInputSchema = z.object({
  subject: z.string().describe('The subject for which to retrieve search history.'),
  userId: z.string().describe('The ID of the user.'),
});
export type HistoricalInsightsInput = z.infer<typeof HistoricalInsightsInputSchema>;

const HistoricalInsightsOutputSchema = z.object({
  topicHistory: z.array(z.string()).describe('A list of previously searched topics for the subject.'),
});
export type HistoricalInsightsOutput = z.infer<typeof HistoricalInsightsOutputSchema>;

export async function getHistoricalInsights(input: HistoricalInsightsInput): Promise<HistoricalInsightsOutput> {
  return historicalInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'historicalInsightsPrompt',
  input: {schema: HistoricalInsightsInputSchema},
  output: {schema: HistoricalInsightsOutputSchema},
  prompt: `You are a helpful assistant that provides the history of topics searched for a particular subject by a user.

  Subject: {{{subject}}}

  Provide a list of topics that the user has previously searched for in the given subject. If no topics were searched return an empty list.
  Topics:`, // Handlebars
});

const historicalInsightsFlow = ai.defineFlow(
  {
    name: 'historicalInsightsFlow',
    inputSchema: HistoricalInsightsInputSchema,
    outputSchema: HistoricalInsightsOutputSchema,
  },
  async input => {
    // TODO: Integrate with a database or storage to persist and retrieve topic history based on userId and subject.
    // For now, return an empty array as a placeholder.
    // const topicHistory = await getTopicHistoryFromDatabase(input.userId, input.subject);
    // return { topicHistory };
    const {output} = await prompt(input);
    return output!;
  }
);
