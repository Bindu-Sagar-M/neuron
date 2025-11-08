
'use server';

import { redirect } from 'next/navigation';
import { explainTopic, type ExplainTopicInput } from '@/ai/flows/ai-powered-explanations';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getFirestore, serverTimestamp } from 'firebase/firestore';
import { generatePracticeExam, type GeneratePracticeExamInput, type GeneratePracticeExamOutput } from '@/ai/flows/generate-practice-exam';


export async function searchTopicAction(formData: FormData) {
  const topic = formData.get('topic') as string;
  const subject = formData.get('subject') as string;
  const grade = formData.get('grade') as string;

  if (topic && subject) {
    const searchParams = new URLSearchParams({
      topic: encodeURIComponent(topic),
      subject: encodeURIComponent(subject),
      grade: encodeURIComponent(grade),
    });
    redirect(`/education/learn?${searchParams.toString()}`);
  }
}

export async function getExplanationAction(
  input: ExplainTopicInput
): Promise<string> {
  try {
    const result = await explainTopic(input);
    return result.explanation;
  } catch (error) {
    console.error('Error getting explanation:', error);
    return 'Sorry, I was unable to generate an explanation for this topic. Please try again.';
  }
}

export async function generatePracticeExamAction(
  input: GeneratePracticeExamInput
): Promise<GeneratePracticeExamOutput> {
  try {
    const result = await generatePracticeExam(input);
    return result;
  } catch (error) {
    console.error('Error generating practice exam:', error);
    // Returning a structured error or an empty question array
    return { questions: [] };
  }
}

