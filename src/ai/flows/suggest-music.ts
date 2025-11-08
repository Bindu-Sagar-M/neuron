'use server';
/**
 * @fileOverview A flow to suggest music for mental wellness.
 *
 * - suggestMusic - A function that suggests music based on a theme.
 * - SuggestMusicInput - The input type for the function.
 * - SuggestMusicOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SuggestMusicInputSchema = z.object({
  theme: z
    .string()
    .describe(
      'The theme or mood for the music suggestions, e.g., "calm and relaxing", "uplifting and positive".'
    ),
});
export type SuggestMusicInput = z.infer<typeof SuggestMusicInputSchema>;

const MusicSuggestionSchema = z.object({
  title: z.string().describe('The name of the suggested track, album, or playlist.'),
  artistOrGenre: z.string().describe('The artist, composer, or genre of the music.'),
  reason: z
    .string()
    .describe('A brief explanation of why this music fits the chosen theme.'),
});
export type MusicSuggestion = z.infer<typeof MusicSuggestionSchema>;

const SuggestMusicOutputSchema = z.object({
  suggestions: z
    .array(MusicSuggestionSchema)
    .describe('An array of 2-4 music suggestions.'),
});
export type SuggestMusicOutput = z.infer<typeof SuggestMusicOutputSchema>;

const prompt = ai.definePrompt({
  name: 'suggestMusicPrompt',
  input: { schema: SuggestMusicInputSchema },
  output: { schema: SuggestMusicOutputSchema },
  prompt: `You are a music therapist AI with a vast knowledge of music's effect on mood.
A user is looking for music recommendations to match a specific theme.

Theme: "{{{theme}}}"

Suggest 2-4 musical pieces, artists, or genres that align with this theme.
For each suggestion, provide a 'title' (e.g., a track, album, or playlist), the 'artistOrGenre', and a 'reason' explaining why it's a good fit for the user's needs. Provide a diverse range of suggestions.`,
});

const suggestMusicFlow = ai.defineFlow(
  {
    name: 'suggestMusicFlow',
    inputSchema: SuggestMusicInputSchema,
    outputSchema: SuggestMusicOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function suggestMusic(
  input: SuggestMusicInput
): Promise<SuggestMusicOutput> {
  return suggestMusicFlow(input);
}
