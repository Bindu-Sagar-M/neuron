'use server';
/**
 * @fileOverview A flow to suggest books for mental wellness.
 *
 * - suggestBooks - A function that suggests books based on a theme.
 * - SuggestBooksInput - The input type for the function.
 * - SuggestBooksOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SuggestBooksInputSchema = z.object({
  theme: z
    .string()
    .describe(
      'The theme for the book suggestions, e.g., "managing anxiety", "practicing mindfulness".'
    ),
});
export type SuggestBooksInput = z.infer<typeof SuggestBooksInputSchema>;

const BookSuggestionSchema = z.object({
  title: z.string().describe('The title of the book.'),
  author: z.string().describe('The author of the book.'),
  summary: z
    .string()
    .describe('A brief summary of the book and why it is helpful for the theme.'),
});
export type BookSuggestion = z.infer<typeof BookSuggestionSchema>;

const SuggestBooksOutputSchema = z.object({
  books: z
    .array(BookSuggestionSchema)
    .describe('An array of 2-4 book suggestions.'),
});
export type SuggestBooksOutput = z.infer<typeof SuggestBooksOutputSchema>;

const prompt = ai.definePrompt({
  name: 'suggestBooksPrompt',
  input: { schema: SuggestBooksInputSchema },
  output: { schema: SuggestBooksOutputSchema },
  prompt: `You are a compassionate and knowledgeable librarian who specializes in mental wellness literature.
A user is looking for book recommendations related to a specific theme.

Theme: "{{{theme}}}"

Suggest 2-4 insightful and practical books that can help someone with this theme.
For each book, provide the 'title', 'author', and a brief 'summary' explaining its key message and how it can be helpful. Choose a mix of classic and contemporary titles if possible.`,
});

const suggestBooksFlow = ai.defineFlow(
  {
    name: 'suggestBooksFlow',
    inputSchema: SuggestBooksInputSchema,
    outputSchema: SuggestBooksOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function suggestBooks(
  input: SuggestBooksInput
): Promise<SuggestBooksOutput> {
  return suggestBooksFlow(input);
}
