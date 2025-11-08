'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BrainCircuit, Wind, Sparkles, Loader2 } from "lucide-react";
import { generateMeditation, type GeneratedMeditation } from '@/ai/flows/generate-meditation';
import { generateBreathingExercise, type GeneratedBreathingExercise } from '@/ai/flows/generate-breathing-exercise';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

function GuidedMeditation() {
    const [theme, setTheme] = useState('');
    const [meditation, setMeditation] = useState<GeneratedMeditation | null>(null);
    const [isPending, startTransition] = useTransition();

    const handleGenerateMeditation = () => {
        if (!theme) return;
        startTransition(async () => {
            setMeditation(null);
            const result = await generateMeditation({ theme });
            setMeditation(result);
        });
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <div className="flex justify-center mb-4">
                    <Sparkles className="w-16 h-16 text-accent" />
                </div>
                <CardTitle className="font-headline text-3xl text-center">
                    AI-Generated Guided Meditation
                </CardTitle>
                <CardDescription className="text-center">
                    Select a theme and let our AI create a unique guided meditation script for you.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Select onValueChange={setTheme} value={theme}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a meditation theme..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="stress relief">Stress Relief</SelectItem>
                        <SelectItem value="finding focus">Finding Focus</SelectItem>
                        <SelectItem value="gratitude">Gratitude</SelectItem>
                        <SelectItem value="deep sleep">Preparing for Deep Sleep</SelectItem>
                        <SelectItem value="morning energy">Morning Energy</SelectItem>
                    </SelectContent>
                </Select>
                <Button onClick={handleGenerateMeditation} disabled={isPending || !theme} className="w-full">
                    {isPending ? 'Generating Script...' : 'Generate My Meditation'}
                </Button>

                {isPending && (
                    <div className="space-y-4 pt-4">
                        <Skeleton className="h-8 w-1/3" />
                        <div className="space-y-2">
                            <Skeleton className="h-6 w-full" />
                            <Skeleton className="h-6 w-5/6" />
                            <Skeleton className="h-6 w-full" />
                        </div>
                    </div>
                )}

                {meditation && (
                    <div className="pt-6">
                        <h3 className="text-2xl font-bold font-headline">{meditation.title}</h3>
                        <p className="text-muted-foreground mb-4">Duration: {meditation.durationMinutes} minutes</p>
                        <div
                            className="prose dark:prose-invert max-w-none"
                            dangerouslySetInnerHTML={{ __html: meditation.script.replace(/\n/g, '<br />') }}
                        />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function MindfulBreathing() {
    const [exercise, setExercise] = useState<GeneratedBreathingExercise | null>(null);
    const [isPending, startTransition] = useTransition();

    const handleGenerateExercise = () => {
        startTransition(async () => {
            setExercise(null);
            const result = await generateBreathingExercise();
            setExercise(result);
        });
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <div className="flex justify-center mb-4">
                    <Wind className="w-16 h-16 text-accent" />
                </div>
                <CardTitle className="font-headline text-3xl text-center">
                    Mindful Breathing Exercise
                </CardTitle>
                <CardDescription className="text-center">
                    Press the button for a simple, guided breathing technique to calm your mind.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-center">
                <Button onClick={handleGenerateExercise} disabled={isPending} className="w-1/2">
                    {isPending ? 'Generating...' : 'Start Exercise'}
                </Button>

                {isPending && <Skeleton className="h-40 w-full" />}

                {exercise && (
                    <div className="pt-6 text-left">
                        <h3 className="text-2xl font-bold font-headline">{exercise.name}</h3>
                        <p className="text-muted-foreground mb-4">{exercise.description}</p>
                        <div className="space-y-4">
                            {exercise.steps.map((step, index) => (
                                <Card key={index} className="p-4 bg-background/50 text-left">
                                    <h4 className="font-bold">Step {index + 1}</h4>
                                    <p className="mt-1 text-sm">{step}</p>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default function MentalHealthPage() {
  return (
    <main className="container mx-auto py-8 px-4 flex-1">
      <header className="text-center mb-12">
        <div className="flex justify-center mb-4">
            <BrainCircuit className="w-16 h-16 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">Mental Wellness Hub</h1>
        <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
          Tools and resources to help you find balance and peace.
        </p>
      </header>

      <div className="flex flex-col gap-8 max-w-4xl mx-auto">
        <GuidedMeditation />
        <MindfulBreathing />
      </div>
    </main>
  );
}
