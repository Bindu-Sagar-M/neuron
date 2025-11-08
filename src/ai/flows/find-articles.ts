'use server';
/**
 * @fileOverview A flow to find relevant articles for a given topic.
 *
 * - findArticles - A function that searches for articles.
 * - FindArticlesInput - The input type for the function.
 * - FindArticlesOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FindArticlesInputSchema = z.object({
  topic: z.string().describe('The topic to find articles for.'),
});
export type FindArticlesInput = z.infer<typeof FindArticlesInputSchema>;

const ArticleSchema = z.object({
  title: z.string().describe('The title of the article.'),
  url: z.string().url().describe('The URL of the article.'),
  summary: z.string().describe('A brief summary of the article.'),
});
export type Article = z.infer<typeof ArticleSchema>;

const FindArticlesOutputSchema = z.object({
  articles: z
    .array(ArticleSchema)
    .describe('An array of relevant articles.'),
});
export type FindArticlesOutput = z.infer<typeof FindArticlesOutputSchema>;

export async function findArticles(
  input: FindArticlesInput
): Promise<FindArticlesOutput> {
  const prompt = ai.definePrompt({
    name: 'findArticlesPrompt',
    input: { schema: FindArticlesInputSchema },
    output: { schema: FindArticlesOutputSchema },
    prompt: `You are a helpful research assistant. Find 3-5 relevant, high-quality articles on the web for the following topic:

Topic: {{{topic}}}

For each article, provide the 'title', 'url', and a one-sentence 'summary'. Only use publicly available and reputable sources.`,
  });

  const findArticlesFlow = ai.defineFlow(
    {
      name: 'findArticlesFlow',
      inputSchema: FindArticlesInputSchema,
      outputSchema: FindArticlesOutputSchema,
    },
    async (input) => {
      const { output } = await prompt(input);
      return output!;
    }
  );

  return findArticlesFlow(input);
}
