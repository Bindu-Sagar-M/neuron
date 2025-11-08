'use server';
/**
 * @fileOverview A flow to find relevant videos for a given topic.
 *
 * - findVideos - A function that searches for videos.
 * - FindVideosInput - The input type for the function.
 * - FindVideosOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FindVideosInputSchema = z.object({
  topic: z.string().describe('The topic to find videos for.'),
});
export type FindVideosInput = z.infer<typeof FindVideosInputSchema>;

const VideoSchema = z.object({
  title: z.string().describe('The title of the video.'),
  url: z.string().url().describe('The URL of the video (e.g., a YouTube link).'),
  description: z.string().describe('A brief description of the video content.'),
});
export type Video = z.infer<typeof VideoSchema>;

const FindVideosOutputSchema = z.object({
  videos: z.array(VideoSchema).describe('An array of relevant videos.'),
});
export type FindVideosOutput = z.infer<typeof FindVideosOutputSchema>;

export async function findVideos(
  input: FindVideosInput
): Promise<FindVideosOutput> {
  const prompt = ai.definePrompt({
    name: 'findVideosPrompt',
    input: { schema: FindVideosInputSchema },
    output: { schema: FindVideosOutputSchema },
    prompt: `You are a helpful research assistant. Find 3-5 relevant, high-quality educational videos on YouTube for the following topic:

Topic: {{{topic}}}

For each video, provide the 'title', its 'url', and a one-sentence 'description' of what the video covers.`,
  });

  const findVideosFlow = ai.defineFlow(
    {
      name: 'findVideosFlow',
      inputSchema: FindVideosInputSchema,
      outputSchema: FindVideosOutputSchema,
    },
    async (input) => {
      const { output } = await prompt(input);
      return output!;
    }
  );

  return findVideosFlow(input);
}
