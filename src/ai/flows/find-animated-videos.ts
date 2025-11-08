'use server';
/**
 * @fileOverview A flow to find animated fitness videos for beginners.
 *
 * - findAnimatedFitnessVideos - A function that searches for videos.
 * - FindAnimatedFitnessVideosInput - The input type for the function.
 * - FindAnimatedFitnessVideosOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FindAnimatedFitnessVideosInputSchema = z.object({
  topic: z
    .string()
    .describe(
      'The fitness topic for beginners, e.g., "full body workout", "yoga basics".'
    ),
});
export type FindAnimatedFitnessVideosInput = z.infer<
  typeof FindAnimatedFitnessVideosInputSchema
>;

const AnimatedVideoSchema = z.object({
  title: z.string().describe('The title of the animated video.'),
  url: z.string().url().describe('The URL of the video (e.g., a YouTube link).'),
  description: z
    .string()
    .describe('A brief description of what the video teaches.'),
});
export type AnimatedVideo = z.infer<typeof AnimatedVideoSchema>;

const FindAnimatedFitnessVideosOutputSchema = z.object({
  videos: z
    .array(AnimatedVideoSchema)
    .describe(
      'An array of relevant animated fitness videos for beginners.'
    ),
});
export type FindAnimatedFitnessVideosOutput = z.infer<
  typeof FindAnimatedFitnessVideosOutputSchema
>;

const prompt = ai.definePrompt({
  name: 'findAnimatedFitnessVideosPrompt',
  input: { schema: FindAnimatedFitnessVideosInputSchema },
  output: { schema: FindAnimatedFitnessVideosOutputSchema },
  prompt: `You are a helpful fitness assistant for beginners. Find 3-5 high-quality, animated educational videos on YouTube that teach the basics of the following fitness topic.

The videos should be specifically animated and suitable for someone completely new to the topic. Avoid live-action videos.

Topic: {{{topic}}}

For each video, provide the 'title', its 'url', and a one-sentence 'description' of what the video covers.`,
});

const findAnimatedFitnessVideosFlow = ai.defineFlow(
  {
    name: 'findAnimatedFitnessVideosFlow',
    inputSchema: FindAnimatedFitnessVideosInputSchema,
    outputSchema: FindAnimatedFitnessVideosOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function findAnimatedFitnessVideos(
  input: FindAnimatedFitnessVideosInput
): Promise<FindAnimatedFitnessVideosOutput> {
  return findAnimatedFitnessVideosFlow(input);
}
