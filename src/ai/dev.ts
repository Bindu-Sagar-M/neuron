'use server';

import { config } from 'dotenv';
config();

import '@/ai/flows/historical-insights.ts';
import '@/ai/flows/ai-powered-explanations.ts';
import '@/ai/flows/generate-flashcards.ts';
import '@/ai/flows/generate-quiz.ts';
import '@/ai/flows/generate-faqs.ts';
import '@/ai/flows/generate-practice-exam.ts';
import '@/ai/flows/find-videos.ts';
import '@/ai/flows/find-articles.ts';
import '@/ai/flows/find-examples.ts';
import '@/ai/flows/generate-rapid-questions.ts';
import '@/ai/flows/generate-game-challenge.ts';
import '@/ai/flows/generate-workout.ts';
import '@/ai/flows/generate-diet-plan.ts';
import '@/ai/flows/generate-yoga-poses.ts';
import '@/ai/flows/generate-yoga-audio.ts';
import '@/ai/flows/generate-home-workout.ts';
import '@/ai/flows/answer-health-question.ts';
import '@/ai/flows/find-competitions.ts';
import '@/ai/flows/find-animated-videos.ts';
import '@/ai/flows/generate-meditation.ts';
import '@/ai/flows/generate-breathing-exercise.ts';
import '@/ai/flows/suggest-books.ts';
import '@/ai/flows/suggest-music.ts';
import '@/ai/flows/generate-audio-from-text.ts';
