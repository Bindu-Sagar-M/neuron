'use server';
/**
 * @fileOverview A flow to generate a quiz for a given topic.
 *
 * - generateQuiz - A function that creates a quiz.
 * - GenerateQuizInput - The input type for the function.
 * - GenerateQuizOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateQuizInputSchema = z.object({
  topic: z.string().describe('The topic to generate a quiz for.'),
});
export type GenerateQuizInput = z.infer<typeof GenerateQuizInputSchema>;

const QuizQuestionSchema = z.object({
  text: z.string().describe('The text of the quiz question.'),
  correctAnswer: z.string().describe('The correct answer.'),
  incorrectAnswers: z.array(z.string()).describe('A list of incorrect answers.'),
});
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

const GenerateQuizOutputSchema = z.object({
  questions: z
    .array(QuizQuestionSchema)
    .describe('An array of generated quiz questions.'),
});
export type GenerateQuizOutput = z.infer<typeof GenerateQuizOutputSchema>;

export async function generateQuiz(
  input: GenerateQuizInput
): Promise<GenerateQuizOutput> {
  const prompt = ai.definePrompt({
    name: 'generateQuizPrompt',
    input: { schema: GenerateQuizInputSchema },
    output: { schema: GenerateQuizOutputSchema },
    prompt: `You are an expert quiz creator. Generate a 5-question multiple-choice quiz for the following topic:

  Topic: {{{topic}}}

  Each question should have a 'text' field, one 'correctAnswer', and a list of 3 'incorrectAnswers'.
  Ensure the questions cover a range of difficulties and are relevant to the core concepts of the topic.`,
  });

  const generateQuizFlow = ai.defineFlow(
    {
      name: 'generateQuizFlow',
      inputSchema: GenerateQuizInputSchema,
      outputSchema: GenerateQuizOutputSchema,
    },
    async (input) => {
      const { output } = await prompt(input);
      return output!;
    }
  );
  return generateQuizFlow(input);
}
