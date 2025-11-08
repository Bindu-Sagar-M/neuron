'use server';
/**
 * @fileOverview A flow to generate a practice exam based on a user's description.
 *
 * - generatePracticeExam - A function that creates a practice exam.
 * - GeneratePracticeExamInput - The input type for the function.
 * - GeneratePracticeExamOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GeneratePracticeExamInputSchema = z.object({
  topic: z.string().describe('The topic the exam should be about.'),
  description: z
    .string()
    .describe(
      'A user-provided description of the desired exam format and content.'
    ),
});
export type GeneratePracticeExamInput = z.infer<
  typeof GeneratePracticeExamInputSchema
>;

const ExamQuestionSchema = z.object({
  text: z.string().describe('The text of the exam question.'),
  correctAnswer: z.string().describe('The correct answer.'),
  incorrectAnswers: z
    .array(z.string())
    .describe('A list of incorrect answers for multiple-choice questions.'),
});
export type ExamQuestion = z.infer<typeof ExamQuestionSchema>;

const GeneratePracticeExamOutputSchema = z.object({
  questions: z
    .array(ExamQuestionSchema)
    .describe('An array of generated exam questions.'),
});
export type GeneratePracticeExamOutput = z.infer<
  typeof GeneratePracticeExamOutputSchema
>;

export async function generatePracticeExam(
  input: GeneratePracticeExamInput
): Promise<GeneratePracticeExamOutput> {
  const prompt = ai.definePrompt({
    name: 'generatePracticeExamPrompt',
    input: { schema: GeneratePracticeExamInputSchema },
    output: { schema: GeneratePracticeExamOutputSchema },
    prompt: `You are an expert exam creator. Generate a practice exam based on the user's request for the given topic.

  Topic: {{{topic}}}
  
  User's instructions:
  "{{{description}}}"

  Each question must have a 'text' field, one 'correctAnswer', and a list of 'incorrectAnswers' (for multiple-choice). If the user asks for a different format, do your best to adapt it to the multiple choice output format.
  Follow the user's instructions regarding the number of questions, question types, and focus areas precisely.`,
  });

  const generatePracticeExamFlow = ai.defineFlow(
    {
      name: 'generatePracticeExamFlow',
      inputSchema: GeneratePracticeExamInputSchema,
      outputSchema: GeneratePracticeExamOutputSchema,
    },
    async (input) => {
      const { output } = await prompt(input);
      return output!;
    }
  );
  return generatePracticeExamFlow(input);
}
