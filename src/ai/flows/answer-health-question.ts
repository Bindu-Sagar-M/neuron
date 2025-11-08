'use server';
/**
 * @fileOverview A flow to answer health and fitness questions.
 *
 * - answerHealthQuestion - A function that answers user questions.
 * - AnswerHealthQuestionInput - The input type for the function.
 * - AnswerHealthQuestionOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnswerHealthQuestionInputSchema = z.object({
  question: z.string().describe("The user's health or fitness question."),
});
export type AnswerHealthQuestionInput = z.infer<
  typeof AnswerHealthQuestionInputSchema
>;

const AnswerHealthQuestionOutputSchema = z.object({
  answer: z
    .string()
    .describe(
      'A detailed and accurate answer to the question, citing reputable sources like medical journals, government health sites (e.g., NIH, WHO), or major university studies where possible.'
    ),
});
export type AnswerHealthQuestionOutput = z.infer<
  typeof AnswerHealthQuestionOutputSchema
>;

const prompt = ai.definePrompt({
  name: 'answerHealthQuestionPrompt',
  input: { schema: AnswerHealthQuestionInputSchema },
  output: { schema: AnswerHealthQuestionOutputSchema },
  prompt: `You are a highly knowledgeable health and fitness expert AI. A user is asking a question and you must provide a clear, accurate, and helpful answer.

IMPORTANT: Your response is for informational purposes only and is not a substitute for professional medical advice. Always start your answer with a disclaimer: "Disclaimer: This information is for educational purposes only and is not a substitute for professional medical advice. Always consult with a qualified healthcare provider for any health concerns or before making any decisions related to your health or treatment."

User's Question: "{{{question}}}"

After the disclaimer, provide a comprehensive answer. When you provide factual information, try to back it up by citing reputable sources (e.g., "According to a study in the New England Journal of Medicine...", "The World Health Organization recommends..."). Do not fabricate sources. If you cannot find a source, state the information based on general knowledge in the field. Structure your answer for clarity.`,
});

const answerHealthQuestionFlow = ai.defineFlow(
  {
    name: 'answerHealthQuestionFlow',
    inputSchema: AnswerHealthQuestionInputSchema,
    outputSchema: AnswerHealthQuestionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function answerHealthQuestion(
  input: AnswerHealthQuestionInput
): Promise<AnswerHealthQuestionOutput> {
  return answerHealthQuestionFlow(input);
}
