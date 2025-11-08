'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BrainCircuit, Calendar, Dumbbell, Sparkles } from "lucide-react";
import { generateWorkout, type GeneratedWorkout } from '@/ai/flows/generate-workout';
import { generateDietPlan, type GeneratedDietPlan } from '@/ai/flows/generate-diet-plan';
import { Skeleton } from '@/components/ui/skeleton';

function WorkoutScheduler() {
    const [goal, setGoal] = useState('');
    const [workout, setWorkout] = useState<GeneratedWorkout | null>(null);
    const [isPending, startTransition] = useTransition();

    const handleGenerateWorkout = () => {
        if (!goal) return;
        startTransition(async () => {
            setWorkout(null);
            const result = await generateWorkout({ description: goal });
            setWorkout(result);
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                    <Dumbbell className="w-6 h-6 text-primary" />
                    AI Workout Generator
                </CardTitle>
                <CardDescription>
                    Describe your fitness goal, available time, and any preferences. Our AI will create a workout for you.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Textarea
                    placeholder="e.g., 'A 30-minute full-body workout for beginners at home, no equipment needed.' or 'A one-hour gym session focused on leg strength.'"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    rows={3}
                />
                <Button onClick={handleGenerateWorkout} disabled={isPending || !goal}>
                    {isPending ? 'Generating Workout...' : 'Generate My Workout'}
                </Button>

                {isPending && (
                    <div className="space-y-4 pt-4">
                        <Skeleton className="h-8 w-1/3" />
                        <div className="space-y-2">
                            <Skeleton className="h-6 w-full" />
                            <Skeleton className="h-6 w-5/6" />
                        </div>
                    </div>
                )}

                {workout && (
                    <div className="pt-6">
                        <h3 className="text-2xl font-bold font-headline">{workout.workoutName}</h3>
                        <p className="text-muted-foreground mb-4">{workout.workoutDescription}</p>
                        <div className="space-y-4">
                            {workout.exercises.map((ex, index) => (
                                <Card key={index} className="p-4">
                                    <h4 className="font-bold">{ex.exerciseName}</h4>
                                    <p className="text-sm text-muted-foreground">{ex.sets} x {ex.reps}</p>
                                    <p className="mt-2">{ex.instructions}</p>
                                </Card>
                            ))}
                        </div>
                         <Button className="mt-6">
                            <Calendar className="mr-2" />
                            Add to My Schedule (Coming Soon)
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function DietPlanner() {
    const [prefs, setPrefs] = useState('');
    const [dietPlan, setDietPlan] = useState<GeneratedDietPlan | null>(null);
    const [isPending, startTransition] = useTransition();

    const handleGeneratePlan = () => {
        if (!prefs) return;
        startTransition(async () => {
            setDietPlan(null);
            const result = await generateDietPlan({ description: prefs });
            setDietPlan(result);
        });
    };
    
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                    <BrainCircuit className="w-6 h-6 text-primary" />
                    AI Diet Planner
                </CardTitle>
                <CardDescription>
                    Tell us about your workout routine and dietary needs. Our AI will suggest a diet plan.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Textarea
                    placeholder="e.g., 'I do strength training 4 times a week and prefer a vegetarian diet. I need a high-protein plan to build muscle.'"
                    value={prefs}
                    onChange={(e) => setPrefs(e.target.value)}
                    rows={3}
                />
                <Button onClick={handleGeneratePlan} disabled={isPending || !prefs}>
                    {isPending ? 'Analyzing Needs...' : 'Generate My Diet Plan'}
                </Button>

                {isPending && (
                     <div className="space-y-4 pt-4">
                        <Skeleton className="h-8 w-1/3" />
                        <div className="space-y-2">
                            <Skeleton className="h-6 w-full" />
                            <Skeleton className="h-6 w-5/6" />
                        </div>
                    </div>
                )}

                {dietPlan && (
                    <div className="pt-6">
                        <h3 className="text-2xl font-bold font-headline">{dietPlan.planName}</h3>
                        <p className="text-muted-foreground mb-4">{dietPlan.planDescription}</p>
                        <div className="space-y-4">
                            {dietPlan.meals.map((meal, index) => (
                                <Card key={index} className="p-4">
                                    <h4 className="font-bold">{meal.mealName}</h4>
                                    <p className="text-sm text-muted-foreground">{meal.description}</p>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}


export default function FitnessPage() {
  return (
    <div className="container mx-auto py-8 px-4 flex-1">
       <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">Your Fitness Path</h1>
        <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
          Intelligent tools to help you schedule workouts and plan your diet effectively.
        </p>
      </header>

      <Tabs defaultValue="schedule" className="w-full max-w-4xl mx-auto">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="schedule">
            <Dumbbell className="mr-2"/> Schedule-OOO
          </TabsTrigger>
          <TabsTrigger value="diet">
            <Sparkles className="mr-2"/> AI Diet Planner
          </TabsTrigger>
        </TabsList>
        <TabsContent value="schedule" className="py-6">
          <WorkoutScheduler />
        </TabsContent>
        <TabsContent value="diet" className="py-6">
          <DietPlanner />
        </TabsContent>
      </Tabs>
    </div>
  );
}
