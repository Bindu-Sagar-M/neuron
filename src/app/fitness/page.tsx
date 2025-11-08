'use client';

import { useState, useTransition, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CalendarIcon, Dumbbell, UtensilsCrossed, CheckCircle, XCircle } from "lucide-react";
import { generateWorkout, type GeneratedWorkout } from '@/ai/flows/generate-workout';
import { generateDietPlan, type GeneratedDietPlan } from '@/ai/flows/generate-diet-plan';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp, setDoc, doc, deleteDoc, where, query, getDocs } from 'firebase/firestore';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import type { WithId, Workout, Availability } from '@/lib/types';


function WorkoutScheduler() {
    const [goal, setGoal] = useState('');
    const [workout, setWorkout] = useState<GeneratedWorkout | null>(null);
    const [isPending, startTransition] = useTransition();
    const [date, setDate] = useState<Date | undefined>(new Date());
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();

    const workoutsQuery = useMemoFirebase(() => {
        if (!user) return null;
        return collection(firestore, 'users', user.uid, 'workouts');
    }, [firestore, user]);

    const availabilityQuery = useMemoFirebase(() => {
        if (!user) return null;
        return collection(firestore, 'users', user.uid, 'availability');
    }, [firestore, user]);

    const { data: scheduledWorkouts } = useCollection<Workout>(workoutsQuery);
    const { data: availabilityData, isLoading: isAvailabilityLoading } = useCollection<Availability>(availabilityQuery);

    const scheduledDays = useMemo(() => {
        return scheduledWorkouts?.map(w => new Date(w.date + 'T00:00:00')) || [];
    }, [scheduledWorkouts]);
    
    const freeDays = useMemo(() => {
        return availabilityData?.filter(a => a.status === 'free').map(a => new Date(a.date + 'T00:00:00')) || [];
    }, [availabilityData]);
    
    const busyDays = useMemo(() => {
        return availabilityData?.filter(a => a.status === 'busy').map(a => new Date(a.date + 'T00:00:00')) || [];
    }, [availabilityData]);


    const handleGenerateWorkout = () => {
        if (!goal) return;
        startTransition(async () => {
            setWorkout(null);
            const result = await generateWorkout({ description: goal });
            setWorkout(result);
        });
    };

    const handleAddToSchedule = async () => {
        if (!workout || !user || !date) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'You must be logged in, have a workout generated, and a date selected.',
            });
            return;
        }

        try {
            await addDoc(workoutsQuery!, {
                userId: user.uid,
                workoutName: workout.workoutName,
                date: format(date, 'yyyy-MM-dd'),
                exercises: workout.exercises,
                completed: false,
                createdAt: serverTimestamp(),
            });
            toast({
                title: 'Workout Scheduled!',
                description: `${workout.workoutName} has been added to your schedule for ${format(date, 'PPP')}.`,
            });
            setWorkout(null);
        } catch (error) {
            console.error("Error adding workout to schedule: ", error);
            toast({
                variant: 'destructive',
                title: 'Scheduling Failed',
                description: 'There was a problem adding the workout to your schedule. Please try again.',
            });
        }
    };
    
    const setAvailability = async (status: 'free' | 'busy') => {
        if (!date || !user || !availabilityQuery) return;

        const dateString = format(date, 'yyyy-MM-dd');
        
        try {
             // Check if a record for this date already exists
            const q = query(availabilityQuery, where("date", "==", dateString));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                // Update existing record
                const docToUpdate = querySnapshot.docs[0];
                if (docToUpdate.data().status === status) {
                     // If the status is the same, treat it as a toggle to remove
                    await deleteDoc(docToUpdate.ref);
                     toast({
                        title: 'Availability Cleared',
                        description: `Your availability for ${format(date, 'PPP')} has been cleared.`,
                    });
                } else {
                    await setDoc(docToUpdate.ref, { status }, { merge: true });
                     toast({
                        title: 'Availability Updated',
                        description: `You've marked ${format(date, 'PPP')} as ${status}.`,
                    });
                }
            } else {
                // Add new record
                const docId = `${user.uid}_${dateString}`;
                await setDoc(doc(availabilityQuery, docId), {
                    userId: user.uid,
                    date: dateString,
                    status: status,
                });
                toast({
                    title: 'Availability Set',
                    description: `You've marked ${format(date, 'PPP')} as ${status}.`,
                });
            }
        } catch (error) {
             console.error("Error setting availability: ", error);
            toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: 'Could not update your availability. Please try again.',
            });
        }
    }


    return (
        <Card className="w-full">
            <CardHeader>
                <div className="flex justify-center mb-4">
                    <Dumbbell className="w-16 h-16 text-accent" />
                </div>
                <CardTitle className="font-headline text-3xl text-center">
                    AI Workout Scheduler
                </CardTitle>
                <CardDescription className="text-center">
                    Generate a workout and add it to your calendar. Mark days as free or busy to plan your week.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <Textarea
                        placeholder="e.g., 'A 30-minute full-body workout for beginners at home, no equipment needed.' or 'A one-hour gym session focused on leg strength.'"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        rows={3}
                    />
                    <Button onClick={handleGenerateWorkout} disabled={isPending || !goal} className="w-full">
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
                                    <Card key={index} className="p-4 bg-background/50">
                                        <h4 className="font-bold">{ex.exerciseName}</h4>
                                        <p className="text-sm text-muted-foreground">{ex.sets} x {ex.reps}</p>
                                        <p className="mt-2 text-sm">{ex.instructions}</p>
                                    </Card>
                                ))}
                            </div>
                             <div className="mt-6 space-y-4">
                                <p className="text-sm text-center text-muted-foreground">Select a date on the calendar to schedule this workout.</p>
                                <Button onClick={handleAddToSchedule} disabled={!user || !date} className="w-full">
                                    <CalendarIcon className="mr-2" />
                                    Add to My Schedule
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
                 <div className="flex flex-col items-center gap-4">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        className="rounded-md border"
                        modifiers={{ 
                            scheduled: scheduledDays,
                            free: freeDays,
                            busy: busyDays
                        }}
                        modifiersClassNames={{
                            scheduled: 'bg-primary/30 text-primary-foreground font-bold',
                            free: 'bg-green-500/30 text-green-800 font-bold',
                            busy: 'bg-red-500/30 text-red-800 line-through'
                        }}
                    />
                     <div className="flex gap-4">
                        <Button variant="outline" onClick={() => setAvailability('free')} disabled={!date || !user}>
                           <CheckCircle className="text-green-600 mr-2" /> Mark as Free
                        </Button>
                        <Button variant="outline" onClick={() => setAvailability('busy')} disabled={!date || !user}>
                            <XCircle className="text-red-600 mr-2" /> Mark as Busy
                        </Button>
                    </div>
                    <div className='flex flex-col gap-2 text-sm text-muted-foreground'>
                        <div className='flex items-center gap-2'><span className='w-4 h-4 rounded-full bg-primary/30'></span>Scheduled Workout</div>
                        <div className='flex items-center gap-2'><span className='w-4 h-4 rounded-full bg-green-500/30'></span>Free Day</div>
                        <div className='flex items-center gap-2'><span className='w-4 h-4 rounded-full bg-red-500/30'></span>Busy Day</div>
                    </div>
                </div>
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
        <Card className="w-full">
            <CardHeader>
                 <div className="flex justify-center mb-4">
                    <UtensilsCrossed className="w-16 h-16 text-accent" />
                </div>
                <CardTitle className="font-headline text-3xl text-center">
                    AI Diet Planner
                </CardTitle>
                <CardDescription className="text-center">
                    Tell us about your workout routine and dietary needs. Our AI will suggest a personalized diet plan.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Textarea
                    placeholder="e.g., 'I do strength training 4 times a week and prefer a vegetarian diet. I need a high-protein plan to build muscle.'"
                    value={prefs}
                    onChange={(e) => setPrefs(e.target.value)}
                    rows={3}
                />
                <Button onClick={handleGeneratePlan} disabled={isPending || !prefs} className="w-full">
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
                                <Card key={index} className="p-4 bg-background/50">
                                    <h4 className="font-bold">{meal.mealName}</h4>
                                    <p className="mt-1 text-sm">{meal.description}</p>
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
          Intelligent tools to help you generate workouts and diet plans effectively.
        </p>
      </header>

      <div className="flex flex-col gap-8 max-w-7xl mx-auto">
        <WorkoutScheduler />
        <DietPlanner />
      </div>
    </div>
  );
}
