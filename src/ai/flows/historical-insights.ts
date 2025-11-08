'use server';
/**
 * @fileOverview Provides a history of topics searched for each subject.
 *
 * - getHistoricalInsights - A function that retrieves the search history for a given subject.
 * - HistoricalInsightsInput - The input type for the getHistoricalInsights function.
 * - HistoricalInsightsOutput - The return type for the getHistoricalInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getFirestore, collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore/lite';
import { initializeServerAdmin } from '@/firebase/server-admin';


const HistoricalInsightsInputSchema = z.object({
  subject: z.string().describe('The subject for which to retrieve search history.'),
  userId: z.string().describe('The ID of the user.'),
});
export type HistoricalInsightsInput = z.infer<typeof HistoricalInsightsInputSchema>;

const HistoricalInsightsOutputSchema = z.object({
  topicHistory: z.array(z.string()).describe('A list of previously searched topics for the subject.'),
});
export type HistoricalInsightsOutput = z.infer<typeof HistoricalInsightsOutputSchema>;

async function getTopicHistoryFromDB(userId: string, subject: string): Promise<string[]> {
    const { firestore } = initializeServerAdmin();
    const topicsRef = collection(firestore, `users/${userId}/educationTopics`);
    const q = query(
        topicsRef, 
        where("subject", "==", subject),
        orderBy("searchDate", "desc"),
        limit(5)
    );

    const querySnapshot = await getDocs(q);
    const topics: string[] = [];
    querySnapshot.forEach((doc) => {
        topics.push(doc.data().topicName);
    });
    // Remove duplicates
    return [...new Set(topics)];
}


const historicalInsightsFlow = ai.defineFlow(
  {
    name: 'historicalInsightsFlow',
    inputSchema: HistoricalInsightsInputSchema,
    outputSchema: HistoricalInsightsOutputSchema,
  },
  async ({ userId, subject }) => {
    const topicHistory = await getTopicHistoryFromDB(userId, subject);
    
    const prompt = ai.definePrompt({
        name: 'historicalInsightsPrompt',
        prompt: `You are a helpful assistant. Based on the user's recent search history for the subject "${subject}", you can see what they've been studying.
        
        Recent topics:
        ${topicHistory.length > 0 ? topicHistory.map(t => `- ${t}`).join('\n') : "No recent topics found."}
        
        Return the list of topics provided.`,
        output: { schema: HistoricalInsightsOutputSchema },
    });

    const { output } = await prompt({ userId, subject });
    // If there is no history, the LLM might return an empty object, so we ensure topicHistory is always an array
    if (!output?.topicHistory) {
      return { topicHistory: topicHistory };
    }
    return output!;
  }
);


export async function getHistoricalInsights(input: HistoricalInsightsInput): Promise<HistoricalInsightsOutput> {
  return historicalInsightsFlow(input);
}
