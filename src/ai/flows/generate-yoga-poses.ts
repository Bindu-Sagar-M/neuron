'use server';
/**
 * @fileOverview A flow to generate personalized yoga poses.
 *
 * - generateYogaPoses - A function that creates a list of yoga poses.
 * - GenerateYogaPosesInput - The input type for the function.
 * - GeneratedYogaPose - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateYogaPosesInputSchema = z.object({
  age: z.number().describe('The age of the user.'),
  constraints: z.string().optional().describe('Any physical constraints the user has (e.g., "bad knees", "sore back").'),
});
export type GenerateYogaPosesInput = z.infer<typeof GenerateYogaPosesInputSchema>;

const PoseSchema = z.object({
    poseName: z.string().describe('The name of the yoga pose (e.g., "Downward-Facing Dog").'),
    description: z.string().describe('A brief description of how to get into the pose.'),
    benefits: z.string().describe('The key benefits of the pose.'),
});

const GeneratedYogaPoseSchema = z.object({
  poses: z
    .array(PoseSchema)
    .describe('An array of 3-5 recommended yoga poses.'),
});
export type GeneratedYogaPose = z.infer<typeof GeneratedYogaPoseSchema>;

const prompt = ai.definePrompt({
  name: 'generateYogaPosesPrompt',
  input: { schema: GenerateYogaPosesInputSchema },
  output: { schema: GeneratedYogaPoseSchema },
  prompt: `You are an expert yoga instructor. Based on the user's age and physical constraints, suggest 3-5 suitable yoga poses.

User's age: {{age}}
User's physical constraints: "{{#if constraints}}{{{constraints}}}{{else}}None specified{{/if}}"

For each pose, provide the 'poseName', a simple 'description' of how to do it, and its primary 'benefits'.
Prioritize safety and accessibility. If there are constraints, suggest modifications or gentle poses.`,
});

const generateYogaPosesFlow = ai.defineFlow(
  {
    name: 'generateYogaPosesFlow',
    inputSchema: GenerateYogaPosesInputSchema,
    outputSchema: GeneratedYogaPoseSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);


export async function generateYogaPoses(
    input: GenerateYogaPosesInput
): Promise<GeneratedYogaPose> {
    return generateYogaPosesFlow(input);
}