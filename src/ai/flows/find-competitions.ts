'use server';
/**
 * @fileOverview A flow to find information about bodybuilding and lifting competitions.
 *
 * - findCompetitions - A function that searches for competitions.
 * - FindCompetitionsInput - The input type for the function.
 * - FindCompetitionsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FindCompetitionsInputSchema = z.object({
  query: z
    .string()
    .describe(
      'The user query, which could include location, competition type (e.g., "powerlifting", "bodybuilding"), or organization (e.g., "IFBB").'
    ),
});
export type FindCompetitionsInput = z.infer<typeof FindCompetitionsInputSchema>;

const CompetitionSchema = z.object({
  name: z.string().describe('The name of the competition.'),
  date: z.string().describe('The date or date range of the event.'),
  location: z
    .string()
    .describe('The city and country where the competition is held.'),
  description: z
    .string()
    .describe('A brief description of the competition.'),
  prizePool: z.string().optional().describe('The prize pool, if available.'),
  rulesSummary: z
    .string()
    .describe('A summary of the key rules or categories.'),
  url: z.string().url().describe('A URL for more information or registration.'),
});
export type Competition = z.infer<typeof CompetitionSchema>;

const FindCompetitionsOutputSchema = z.object({
  competitions: z
    .array(CompetitionSchema)
    .describe('An array of relevant competitions found.'),
});
export type FindCompetitionsOutput = z.infer<
  typeof FindCompetitionsOutputSchema
>;

const prompt = ai.definePrompt({
  name: 'findCompetitionsPrompt',
  input: { schema: FindCompetitionsInputSchema },
  output: { schema: FindCompetitionsOutputSchema },
  prompt: `You are a sports information assistant specializing in strength sports. A user is looking for information about bodybuilding or powerlifting competitions.

User's query: "{{{query}}}"

Search the web for relevant competitions matching the user's query. For each competition you find, provide the following details:
- Competition 'name'
- 'date'
- 'location'
- A brief 'description'
- The 'prizePool' if specified
- A 'rulesSummary' covering the main categories or requirements
- A 'url' for the official page or more details.

Find 2-3 of the most relevant competitions. If you cannot find any, return an empty array. Do not invent information. Only use publicly available data.`,
});

const findCompetitionsFlow = ai.defineFlow(
  {
    name: 'findCompetitionsFlow',
    inputSchema: FindCompetitionsInputSchema,
    outputSchema: FindCompetitionsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function findCompetitions(
  input: FindCompetitionsInput
): Promise<FindCompetitionsOutput> {
  return findCompetitionsFlow(input);
}
