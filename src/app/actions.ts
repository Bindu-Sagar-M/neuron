
'use server';

import { redirect } from 'next/navigation';
import { explainTopic, type ExplainTopicInput } from '@/ai/flows/ai-powered-explanations';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getFirestore, serverTimestamp, collection, addDoc } from 'firebase/firestore';
import { generatePracticeExam, type GeneratePracticeExamInput, type GeneratePracticeExamOutput } from '@/ai/flows/generate-practice-exam';


export async function searchTopicAction(formData: FormData) {
  const topic = formData.get('topic') as string;
  const subject = formData.get('subject') as string;
  const grade = formData.get('grade') as string;
  const userId = formData.get('userId') as string | null;

  if (userId) {
    try {
        const firestore = getFirestore(initializeFirebase());
        if (firestore && userId) {
            const educationTopicsRef = collection(firestore, 'users', userId, 'educationTopics');
            await addDoc(educationTopicsRef, {
                userId: userId,
                subject: subject,
                topicName: topic,
                difficultyLevel: 5, // default
                searchDate: serverTimestamp()
            });
        }
    } catch (error) {
        console.error("Failed to save topic history:", error);
    }
  }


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


// Duplicating initializeFirebase here to avoid module boundary issues with 'use client'
import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp } from 'firebase/app';

function initializeFirebase() {
  if (!getApps().length) {
     return initializeApp(firebaseConfig);
  }
  return getApp();
}

