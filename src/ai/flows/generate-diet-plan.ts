'use server';
/**
 * @fileOverview A flow to generate a personalized diet plan.
 *
 * - generateDietPlan - A function that creates a diet plan.
 * - GenerateDietPlanInput - The input type for the function.
 * - GeneratedDietPlan - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateDietPlanInputSchema = z.object({
  description: z
    .string()
    .describe(
      'A user-provided description of their workout routine, dietary needs, and preferences.'
    ),
});
export type GenerateDietPlanInput = z.infer<typeof GenerateDietPlanInputSchema>;

const MealSchema = z.object({
    mealName: z.string().describe('The name of the meal (e.g., "Breakfast", "Lunch", "Dinner", "Snack").'),
    description: z.string().describe('A description of the food to be eaten for this meal, including example items.'),
});

const GeneratedDietPlanSchema = z.object({
  planName: z.string().describe('A name for the generated diet plan.'),
  planDescription: z.string().describe('A brief explanation of the diet plan and its benefits for the user\'s goals.'),
  meals: z
    .array(MealSchema)
    .describe('An array of meals for one day, typically including breakfast, lunch, dinner, and snacks.'),
});
export type GeneratedDietPlan = z.infer<typeof GeneratedDietPlanSchema>;

const prompt = ai.definePrompt({
  name: 'generateDietPlanPrompt',
  input: { schema: GenerateDietPlanInputSchema },
  output: { schema: GeneratedDietPlanSchema },
  prompt: `You are an expert nutritionist and dietitian. Based on the user's workout routine and dietary preferences, create a sample one-day diet plan.

User's context: "{{{description}}}"

Generate a diet plan with a name, a description explaining why it fits the user's needs, and a list of meals (Breakfast, Lunch, Dinner, and optionally Snacks).
For each meal, provide a name and a description of the suggested food.
The plan should be healthy, balanced, and aligned with their fitness activities.`,
});

const generateDietPlanFlow = ai.defineFlow(
  {
    name: 'generateDietPlanFlow',
    inputSchema: GenerateDietPlanInputSchema,
    outputSchema: GeneratedDietPlanSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);


export async function generateDietPlan(
    input: GenerateDietPlanInput
): Promise<GeneratedDietPlan> {
    return generateDietPlanFlow(input);
}
