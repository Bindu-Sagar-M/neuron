'use client';

import { useState, useTransition, useMemo, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CalendarIcon, Dumbbell, UtensilsCrossed, CheckCircle, XCircle, Heart, Sparkles, HelpCircle, Trophy, Flag, Mountain, GraduationCap, Volume2, Loader2, Play, Pause } from "lucide-react";
import { generateWorkout, type GeneratedWorkout } from '@/ai/flows/generate-workout';
import { generateDietPlan, type GeneratedDietPlan } from '@/ai/flows/generate-diet-plan';
import { generateYogaPoses, type GeneratedYogaPose } from '@/ai/flows/generate-yoga-poses';
import { generateYogaAudio } from '@/ai/flows/generate-yoga-audio';
import { generateHomeWorkout, type GeneratedHomeWorkout } from '@/ai/flows/generate-home-workout';
import { answerHealthQuestion, type AnswerHealthQuestionOutput } from '@/ai/flows/answer-health-question';
import { findCompetitions, type Competition } from '@/ai/flows/find-competitions';
import { findAnimatedFitnessVideos, type AnimatedVideo } from '@/ai/flows/find-animated-videos';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, doc, where, query, getDocs, writeBatch } from 'firebase/firestore';
import { Calendar } from '@/components/ui/calendar';
import { format, isToday } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import type { WithId, Workout, Availability } from '@/lib/types';
import { addDocumentNonBlocking, setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';

function FitnessJourney({ workouts }: { workouts: WithId<Workout>[] }) {
    const completedWorkouts = useMemo(() => workouts.filter(w => w.completed).length, [workouts]);
    const workoutsPerLevel = 5;
    const level = Math.floor(completedWorkouts / workoutsPerLevel) + 1;
    const progressInLevel = (completedWorkouts % workoutsPerLevel) / workoutsPerLevel * 100;
  
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="font-headline text-3xl text-center flex items-center justify-center gap-2">
            <Mountain className="w-8 h-8 text-accent" />
            Your Fitness Journey
          </CardTitle>
          <CardDescription className="text-center">
            Complete workouts to advance on your path and level up!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
            <div className="flex justify-between items-center text-lg font-bold">
                <span className="text-primary">Level {level}</span>
                <span className="text-muted-foreground">{completedWorkouts} Workouts Completed</span>
            </div>
            <div className="relative h-10">
                <div className="absolute top-1/2 left-0 right-0 h-2 bg-muted rounded-full -translate-y-1/2" />
                <div 
                    className="absolute top-1/2 left-0 h-2 bg-primary rounded-full -translate-y-1/2" 
                    style={{ width: `${progressInLevel}%` }}
                />
                <Dumbbell 
                    className="absolute top-1/2 w-8 h-8 bg-background p-1 border-2 border-primary rounded-full text-primary transition-all duration-500 -translate-y-1/2" 
                    style={{ left: `calc(${progressInLevel}% - 1rem)`}}
                />
                 <Flag className="absolute top-1/2 right-0 w-6 h-6 text-green-600 -translate-y-1/2" />
            </div>
             <p className="text-sm text-muted-foreground mt-2">
                Complete {workoutsPerLevel - (completedWorkouts % workoutsPerLevel)} more workout(s) to reach Level {level + 1}.
            </p>
        </CardContent>
      </Card>
    );
  }

function WorkoutScheduler() {
    const [goal, setGoal] = useState('');
    const [workout, setWorkout] = useState<GeneratedWorkout | null>(null);
    const [isPending, startTransition] = useTransition();
    const [date, setDate] = useState<Date | undefined>(new Date());
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    
    const [localAvailability, setLocalAvailability] = useState<WithId<Availability>[]>([]);
    const [localWorkouts, setLocalWorkouts] = useState<WithId<Workout>[]>([]);


    const workoutsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'workouts');
    }, [firestore, user]);

    const availabilityQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'availability');
    }, [firestore, user]);

    const { data: scheduledWorkouts } = useCollection<Workout>(workoutsQuery);
    const { data: availabilityData } = useCollection<Availability>(availabilityQuery);
    
    useEffect(() => {
        if (availabilityData) {
            setLocalAvailability(availabilityData);
        }
    }, [availabilityData]);

    useEffect(() => {
        if (scheduledWorkouts) {
            setLocalWorkouts(scheduledWorkouts);
        }
    }, [scheduledWorkouts]);

    const todaysWorkouts = useMemo(() => {
        if (!localWorkouts) return [];
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        return localWorkouts.filter(w => w.date === todayStr);
    }, [localWorkouts]);

    const scheduledDays = useMemo(() => {
        return localWorkouts?.map(w => new Date(w.date + 'T00:00:00')) || [];
    }, [localWorkouts]);
    
    const freeDays = useMemo(() => {
        return localAvailability?.filter(a => a.status === 'free').map(a => new Date(a.date + 'T00:00:00')) || [];
    }, [localAvailability]);
    
    const busyDays = useMemo(() => {
        return localAvailability?.filter(a => a.status === 'busy').map(a => new Date(a.date + 'T00:00:00')) || [];
    }, [localAvailability]);


    const handleGenerateWorkout = () => {
        if (!goal) return;
        startTransition(async () => {
            setWorkout(null);
            const result = await generateWorkout({ description: goal });
            setWorkout(result);
        });
    };

    const handleAddToSchedule = async () => {
        if (!workout || !user || !date || !firestore) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'You must be logged in, have a workout generated, and a date selected.',
            });
            return;
        }

        const newWorkout: Omit<Workout, 'id'> = {
            userId: user.uid,
            workoutName: workout.workoutName,
            date: format(date, 'yyyy-MM-dd'),
            exercises: workout.exercises.map(ex => ({
                exerciseName: ex.exerciseName,
                sets: ex.sets,
                reps: ex.reps,
                instructions: ex.instructions,
            })),
            completed: false,
        };
        
        try {
            const workoutsCollection = collection(firestore, 'users', user.uid, 'workouts');
            const docRef = await addDoc(workoutsCollection, newWorkout);
            setLocalWorkouts(prev => [...prev, { ...newWorkout, id: docRef.id }]);
            toast({
                title: 'Workout Scheduled!',
                description: `${workout.workoutName} has been added to your schedule for ${format(date, 'PPP')}.`,
            });
            setWorkout(null);
        } catch (error) {
            console.error("Error adding workout: ", error);
            toast({ variant: 'destructive', title: 'Scheduling Failed' });
        }
    };
    
    const handleToggleComplete = (workout: WithId<Workout>) => {
        if (!user || !firestore) return;
        
        setLocalWorkouts(prev => prev.map(w => w.id === workout.id ? { ...w, completed: !w.completed } : w));

        const workoutRef = doc(firestore, 'users', user.uid, 'workouts', workout.id);
        updateDocumentNonBlocking(workoutRef, { completed: !workout.completed });
        toast({
            title: `Workout ${workout.completed ? 'Marked Incomplete' : 'Completed!'}`,
            description: `Great job on ${workout.workoutName}!`,
        });
    };
    
    const setAvailability = async (status: 'free' | 'busy') => {
        if (!date || !user || !firestore) return;
    
        const dateString = format(date, 'yyyy-MM-dd');
        const existing = localAvailability.find(a => a.date === dateString);

        const availabilityCollection = collection(firestore, 'users', user.uid, 'availability');

        if (existing) {
             if (existing.status === status) {
                 // Remove it
                 setLocalAvailability(prev => prev.filter(a => a.id !== existing.id));
                 deleteDocumentNonBlocking(doc(availabilityCollection, existing.id));
                 toast({ title: 'Availability Cleared' });
             } else {
                 // Update it
                 setLocalAvailability(prev => prev.map(a => a.id === existing.id ? {...a, status } : a));
                 updateDocumentNonBlocking(doc(availabilityCollection, existing.id), { status });
                 toast({ title: 'Availability Updated' });
             }
        } else {
             // Add it
             const docId = `${user.uid}_${dateString}`;
             const newAvailability: Availability = {
                 id: docId,
                 userId: user.uid,
                 date: dateString,
                 status: status,
             };
             setLocalAvailability(prev => [...prev, newAvailability]);
             setDocumentNonBlocking(doc(availabilityCollection, docId), newAvailability, { merge: true });
             toast({ title: 'Availability Set' });
        }
    };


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
                    {user && localWorkouts && <FitnessJourney workouts={localWorkouts} />}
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
                                <Button onClick={handleAddToSchedule} disabled={!user || !date || isUserLoading} className="w-full">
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
                            today: 'bg-primary/20 rounded-full',
                            selected: 'bg-primary text-primary-foreground rounded-full',
                            scheduled: 'bg-accent/20 rounded-full',
                            free: 'bg-green-500/20 rounded-full',
                            busy: 'bg-red-500/20 rounded-full line-through',
                        }}
                    />
                     <div className="flex gap-4">
                        <Button variant="outline" onClick={() => setAvailability('free')} disabled={!date || isUserLoading || !user}>
                           <CheckCircle className="text-green-600 mr-2" /> Mark as Free
                        </Button>
                        <Button variant="outline" onClick={() => setAvailability('busy')} disabled={!date || isUserLoading || !user}>
                            <XCircle className="text-red-600 mr-2" /> Mark as Busy
                        </Button>
                    </div>
                    <div className='flex flex-col gap-2 text-sm text-muted-foreground'>
                        <div className='flex items-center gap-2'><span className='w-4 h-4 rounded-full bg-accent/20'></span>Scheduled Workout</div>
                        <div className='flex items-center gap-2'><span className='w-4 h-4 rounded-full bg-green-500/20'></span>Free Day</div>
                        <div className='flex items-center gap-2'><span className='w-4 h-4 rounded-full bg-red-500/20'></span>Busy Day</div>
                    </div>
                     {todaysWorkouts.length > 0 && (
                        <div className="w-full pt-4 mt-4 border-t">
                            <h3 className="text-xl font-bold font-headline text-center mb-2">Today's Workouts</h3>
                            <div className="space-y-2">
                                {todaysWorkouts.map(w => (
                                    <Card key={w.id} className="p-3 flex justify-between items-center">
                                        <div>
                                            <p className="font-semibold">{w.workoutName}</p>
                                            <p className={`text-sm ${w.completed ? 'text-green-600' : 'text-muted-foreground'}`}>
                                                {w.completed ? 'Completed!' : 'Pending'}
                                            </p>
                                        </div>
                                        <Button
                                            variant={w.completed ? 'outline' : 'default'}
                                            size="sm"
                                            onClick={() => handleToggleComplete(w)}
                                        >
                                            {w.completed ? <XCircle /> : <CheckCircle />}
                                        </Button>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}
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

function YogaAndHomeWorkout() {
    const [age, setAge] = useState('');
    const [constraints, setConstraints] = useState('');
    const [yogaPoses, setYogaPoses] = useState<GeneratedYogaPose | null>(null);
    const [homeWorkout, setHomeWorkout] = useState<GeneratedHomeWorkout | null>(null);
    const [isYogaPending, startYogaTransition] = useTransition();
    const [isWorkoutPending, startWorkoutTransition] = useTransition();
    const [isAudioLoading, startAudioTransition] = useTransition();

    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);


    const handleGenerateYoga = () => {
        if (!age) return;
        startYogaTransition(async () => {
            setYogaPoses(null);
            setAudioUrl(null);
            const result = await generateYogaPoses({ age: parseInt(age), constraints });
            setYogaPoses(result);
        });
    };

    const handleGenerateAudio = () => {
        if (!yogaPoses) return;
        startAudioTransition(async () => {
             const textToSpeak = yogaPoses.poses.map(p => `Pose: ${p.poseName}. ${p.description} Benefits: ${p.benefits}`).join(' ');
            const audioResult = await generateYogaAudio({ textToSpeak });
            setAudioUrl(audioResult.audioUrl);
        });
    };

    const handleGenerateHomeWorkout = () => {
        startWorkoutTransition(async () => {
            setHomeWorkout(null);
            const result = await generateHomeWorkout();
            setHomeWorkout(result);
        });
    };
    
    const toggleAudio = () => {
        if (audioRef.current) {
            if (isAudioPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
            setIsAudioPlaying(!isAudioPlaying);
        }
    };


    return (
        <Card className="w-full">
            <CardHeader>
                 <div className="flex justify-center mb-4">
                    <Heart className="w-16 h-16 text-accent" />
                </div>
                <CardTitle className="font-headline text-3xl text-center">
                    Yoga &amp; Home Workout
                </CardTitle>
                <CardDescription className="text-center">
                    Quick wellness sessions for your busy days. Get personalized yoga poses or a 20-minute home workout.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                     <div className="flex justify-between items-center">
                        <h3 className="text-2xl font-bold font-headline flex items-center gap-2">
                            <Sparkles className="text-accent" /> AI Yoga Assistant
                        </h3>
                        <div className="flex items-center gap-2">
                            {isAudioLoading && <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />}
                            {audioUrl && !isAudioLoading && (
                                <Button variant="ghost" size="icon" onClick={toggleAudio}>
                                    {isAudioPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                                </Button>
                            )}
                            <Button variant="ghost" size="icon" onClick={handleGenerateAudio} disabled={!yogaPoses || isAudioLoading}>
                                <Volume2 className={`w-6 h-6 ${yogaPoses ? 'text-accent' : 'text-muted-foreground'}`} />
                            </Button>
                        </div>
                    </div>
                    <Input 
                        type="number" 
                        placeholder="Your age" 
                        value={age} 
                        onChange={(e) => setAge(e.target.value)} 
                    />
                    <Textarea 
                        placeholder="e.g., 'Bad knees', 'Tight hamstrings', 'Limited flexibility'" 
                        value={constraints}
                        onChange={(e) => setConstraints(e.target.value)}
                        rows={2}
                    />
                    <Button onClick={handleGenerateYoga} disabled={isYogaPending || !age} className="w-full">
                        {isYogaPending ? 'Suggesting Poses...' : 'Suggest Yoga Poses'}
                    </Button>
                    {isYogaPending && !yogaPoses && <Skeleton className="h-40 w-full" />}
                    {yogaPoses && (
                        <div className="pt-4 space-y-4">
                            {yogaPoses.poses.map((pose, index) => (
                                <Card key={index} className="p-4 bg-background/50">
                                    <h4 className="font-bold">{pose.poseName}</h4>
                                    <p className="text-sm mt-1">{pose.description}</p>
                                    <p className="text-sm text-primary mt-2"><strong>Benefits:</strong> {pose.benefits}</p>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    <h3 className="text-2xl font-bold font-headline flex items-center gap-2"><Sparkles className="text-accent" /> 20-Min Home Workout</h3>
                     <CardDescription>
                        No equipment needed. Just press the button to get a quick and effective workout.
                    </CardDescription>
                    <Button onClick={handleGenerateHomeWorkout} disabled={isWorkoutPending} className="w-full">
                        {isWorkoutPending ? 'Generating Workout...' : 'Generate 20-Min Workout'}
                    </Button>
                    {isWorkoutPending && <Skeleton className="h-40 w-full" />}
                    {homeWorkout && (
                         <div className="pt-4 space-y-4">
                             <h4 className="text-xl font-bold font-headline">{homeWorkout.workoutName}</h4>
                            {homeWorkout.exercises.map((ex, index) => (
                                <Card key={index} className="p-4 bg-background/50">
                                    <h5 className="font-bold">{ex.exerciseName}</h5>
                                    <p className="text-sm text-muted-foreground">{ex.duration}</p>
                                    <p className="mt-2 text-sm">{ex.instructions}</p>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </CardContent>
            {audioUrl && <audio ref={audioRef} src={audioUrl} onEnded={() => setIsAudioPlaying(false)} />}
        </Card>
    );
}

function HealthQnA() {
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState<AnswerHealthQuestionOutput | null>(null);
    const [isPending, startTransition] = useTransition();

    const handleAskQuestion = () => {
        if (!question) return;
        startTransition(async () => {
            setAnswer(null);
            const result = await answerHealthQuestion({ question });
            setAnswer(result);
        });
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <div className="flex justify-center mb-4">
                    <HelpCircle className="w-16 h-16 text-accent" />
                </div>
                <CardTitle className="font-headline text-3xl text-center">
                    Health & Fitness Q&A
                </CardTitle>
                <CardDescription className="text-center">
                    Ask our AI anything about health, fitness, and nutrition.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Textarea
                    placeholder="e.g., 'What are the benefits of intermittent fasting?' or 'How can I improve my running stamina?'"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    rows={3}
                />
                <Button onClick={handleAskQuestion} disabled={isPending || !question} className="w-full">
                    {isPending ? 'Finding Answer...' : 'Ask AI Expert'}
                </Button>

                {isPending && (
                    <div className="space-y-4 pt-4">
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-5/6" />
                    </div>
                )}

                {answer && (
                    <div className="pt-6">
                        <div
                            className="prose dark:prose-invert max-w-none"
                            dangerouslySetInnerHTML={{ __html: answer.answer.replace(/\n/g, '<br />') }}
                        />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function BodyArena() {
    const [query, setQuery] = useState('');
    const [competitions, setCompetitions] = useState<Competition[]>([]);
    const [isPending, startTransition] = useTransition();
  
    const handleFindCompetitions = () => {
      if (!query) return;
      startTransition(async () => {
        setCompetitions([]);
        const result = await findCompetitions({ query });
        setCompetitions(result.competitions);
      });
    };
  
    return (
      <Card className="w-full">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <Trophy className="w-16 h-16 text-accent" />
          </div>
          <CardTitle className="font-headline text-3xl text-center">
            Body Arena
          </CardTitle>
          <CardDescription className="text-center">
            Find bodybuilding and lifting competitions. Search by location,
            federation, or name.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Input
              placeholder="e.g., 'Powerlifting meets in California' or 'IFBB Pro shows'"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button onClick={handleFindCompetitions} disabled={isPending || !query}>
              {isPending ? 'Searching...' : 'Find Competitions'}
            </Button>
          </div>
  
          {isPending && (
            <div className="space-y-4 pt-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          )}
  
          {competitions.length > 0 && (
            <div className="pt-6 space-y-4">
              {competitions.map((comp, index) => (
                <Card key={index} className="p-4 bg-background/50">
                  <CardTitle className="text-xl font-bold">{comp.name}</CardTitle>
                  <CardDescription>
                    {comp.date} | {comp.location}
                  </CardDescription>
                  <div className="mt-4 space-y-2 text-sm">
                    <p>{comp.description}</p>
                    {comp.prizePool && <p><strong>Prize Pool:</strong> {comp.prizePool}</p>}
                    <p><strong>Rules/Categories:</strong> {comp.rulesSummary}</p>
                  </div>
                  <div className="mt-4">
                    <a href={comp.url} target="_blank" rel="noopener noreferrer">
                        <Button variant="link" className="p-0 h-auto">
                            More Info & Registration
                        </Button>
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

function BeginnerFitness() {
    const [topic, setTopic] = useState('');
    const [videos, setVideos] = useState<AnimatedVideo[]>([]);
    const [isPending, startTransition] = useTransition();

    const handleFindVideos = () => {
        if (!topic) return;
        startTransition(async () => {
            setVideos([]);
            const result = await findAnimatedFitnessVideos({ topic });
            setVideos(result.videos);
        });
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <div className="flex justify-center mb-4">
                    <GraduationCap className="w-16 h-16 text-accent" />
                </div>
                <CardTitle className="font-headline text-3xl text-center">
                    Fitness for Beginners
                </CardTitle>
                <CardDescription className="text-center">
                    New to fitness? Learn the basics with AI-suggested animated videos.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex gap-4">
                    <Input
                        placeholder="e.g., 'How to do a squat', 'Beginner yoga'"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                    />
                    <Button onClick={handleFindVideos} disabled={isPending || !topic}>
                        {isPending ? 'Searching...' : 'Find Videos'}
                    </Button>
                </div>
                {isPending && <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>}
                {videos.length > 0 && (
                     <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {videos.map((video, index) => (
                             <Card key={index}>
                                <CardHeader>
                                    <CardTitle className='text-base'>{video.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">{video.description}</p>
                                </CardContent>
                                <CardFooter>
                                    <a href={video.url} target="_blank" rel="noopener noreferrer">
                                        <Button variant="secondary">Watch Video</Button>
                                    </a>
                                </CardFooter>
                             </Card>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

const navLinks = [
    { name: 'Scheduler', id: 'scheduler' },
    { name: 'Yoga & Home', id: 'yoga-home' },
    { name: 'Diet Planner', id: 'diet-planner' },
    { name: 'Health Q&A', id: 'health-qna' },
    { name: 'Body Arena', id: 'body-arena' },
    { name: 'Beginner Fitness', id: 'beginner-fitness' },
  ];
  
function FitnessNav({ activeSection, setActiveSection }: { activeSection: string, setActiveSection: (id: string) => void }) {
    return (
        <nav className="sticky top-[65px] z-40 bg-background/80 backdrop-blur-md border-b">
            <div className="container mx-auto flex justify-center items-center p-2 overflow-x-auto">
                <div className="flex space-x-4">
                    {navLinks.map((link) => (
                        <Button 
                            key={link.id} 
                            variant={activeSection === link.id ? 'secondary' : 'ghost'} 
                            onClick={() => setActiveSection(link.id)}
                            className="whitespace-nowrap"
                        >
                            {link.name}
                        </Button>
                    ))}
                </div>
            </div>
        </nav>
    );
}

export default function FitnessPage() {
  const [activeSection, setActiveSection] = useState('scheduler');

  const renderSection = () => {
    switch (activeSection) {
        case 'scheduler':
            return <WorkoutScheduler />;
        case 'yoga-home':
            return <YogaAndHomeWorkout />;
        case 'diet-planner':
            return <DietPlanner />;
        case 'health-qna':
            return <HealthQnA />;
        case 'body-arena':
            return <BodyArena />;
        case 'beginner-fitness':
            return <BeginnerFitness />;
        default:
            return <WorkoutScheduler />;
    }
  }

  return (
    <>
    <FitnessNav activeSection={activeSection} setActiveSection={setActiveSection} />
    <main className="container mx-auto py-8 px-4 flex-1">
       <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">Your Fitness Path</h1>
        <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
          Intelligent tools to help you generate workouts and diet plans effectively.
        </p>
      </header>

      <div className="flex flex-col gap-8 max-w-7xl mx-auto">
        {renderSection()}
      </div>
    </main>
    </>
  );
}
