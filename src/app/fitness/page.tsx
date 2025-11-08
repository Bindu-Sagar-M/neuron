'use client';

import { useState, useTransition, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CalendarIcon, Dumbbell, UtensilsCrossed, CheckCircle, XCircle, Heart, Sparkles, HelpCircle, Trophy } from "lucide-react";
import { generateWorkout, type GeneratedWorkout } from '@/ai/flows/generate-workout';
import { generateDietPlan, type GeneratedDietPlan } from '@/ai/flows/generate-diet-plan';
import { generateYogaPoses, type GeneratedYogaPose } from '@/ai/flows/generate-yoga-poses';
import { generateHomeWorkout, type GeneratedHomeWorkout } from '@/ai/flows/generate-home-workout';
import { answerHealthQuestion, type AnswerHealthQuestionOutput } from '@/ai/flows/answer-health-question';
import { findCompetitions, type Competition } from '@/ai/flows/find-competitions';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, doc, where, query, getDocs } from 'firebase/firestore';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import type { WithId, Workout, Availability } from '@/lib/types';
import { addDocumentNonBlocking, setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Input } from '@/components/ui/input';
import Link from 'next/link';


function WorkoutScheduler() {
    const [goal, setGoal] = useState('');
    const [workout, setWorkout] = useState<GeneratedWorkout | null>(null);
    const [isPending, startTransition] = useTransition();
    const [date, setDate] = useState<Date | undefined>(new Date());
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();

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

        if (!workoutsQuery) return;
        
        addDocumentNonBlocking(workoutsQuery, {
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
        });
        toast({
            title: 'Workout Scheduled!',
            description: `${workout.workoutName} has been added to your schedule for ${format(date, 'PPP')}.`,
        });
        setWorkout(null);
    };
    
    const setAvailability = async (status: 'free' | 'busy') => {
        if (!date || !user || !availabilityQuery) return;
    
        const dateString = format(date, 'yyyy-MM-dd');
    
        try {
            const q = query(availabilityQuery, where("date", "==", dateString));
            const querySnapshot = await getDocs(q);
    
            if (!querySnapshot.empty) {
                const docToUpdate = querySnapshot.docs[0];
                if (docToUpdate.data().status === status) {
                    deleteDocumentNonBlocking(docToUpdate.ref);
                    toast({
                        title: 'Availability Cleared',
                        description: `Your availability for ${format(date, 'PPP')} has been cleared.`,
                    });
                } else {
                    updateDocumentNonBlocking(docToUpdate.ref, { status });
                    toast({
                        title: 'Availability Updated',
                        description: `You've marked ${format(date, 'PPP')} as ${status}.`,
                    });
                }
            } else {
                const docId = `${user.uid}_${dateString}`;
                const newAvailability = {
                    userId: user.uid,
                    date: dateString,
                    status: status,
                };
                // Ensure id field is set if your schema/types require it. 
                // Firestore generates the ID, but your local type might want it.
                // Let's assume non-blocking call handles it or you adjust the type.
                // For example: setDocumentNonBlocking(doc(availabilityQuery.firestore, availabilityQuery.path, docId), { ...newAvailability, id: docId });
                setDocumentNonBlocking(doc(availabilityQuery.firestore, availabilityQuery.path, docId), newAvailability, { merge: true });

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
                        modifiersStyles={{
                          selected: {
                            backgroundColor: 'hsl(var(--primary))',
                            color: 'hsl(var(--primary-foreground))',
                            borderRadius: '0.375rem',
                          },
                          today: {
                            color: 'hsl(var(--primary))',
                            fontWeight: 'bold',
                          },
                          scheduled: { 
                            backgroundColor: 'hsl(var(--accent))',
                            color: 'hsl(var(--accent-foreground))',
                          },
                          free: {
                            backgroundColor: 'hsl(120 70% 90%)',
                            color: 'hsl(120 100% 20%)',
                          },
                          busy: {
                            backgroundColor: 'hsl(0 70% 90%)',
                            color: 'hsl(0 100% 20%)',
                            textDecoration: 'line-through'
                          }
                        }}
                    />
                     <div className="flex gap-4">
                        <Button variant="outline" onClick={() => setAvailability('free')} disabled={!date || !user || isUserLoading}>
                           <CheckCircle className="text-green-600 mr-2" /> Mark as Free
                        </Button>
                        <Button variant="outline" onClick={() => setAvailability('busy')} disabled={!date || !user || isUserLoading}>
                            <XCircle className="text-red-600 mr-2" /> Mark as Busy
                        </Button>
                    </div>
                    <div className='flex flex-col gap-2 text-sm text-muted-foreground'>
                        <div className='flex items-center gap-2'><span className='w-4 h-4 rounded-full' style={{backgroundColor: 'hsl(var(--accent))'}}></span>Scheduled Workout</div>
                        <div className='flex items-center gap-2'><span className='w-4 h-4 rounded-full' style={{backgroundColor: 'hsl(120 70% 90%)'}}></span>Free Day</div>
                        <div className='flex items-center gap-2'><span className='w-4 h-4 rounded-full' style={{backgroundColor: 'hsl(0 70% 90%)'}}></span>Busy Day</div>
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

function YogaAndHomeWorkout() {
    const [age, setAge] = useState('');
    const [constraints, setConstraints] = useState('');
    const [yogaPoses, setYogaPoses] = useState<GeneratedYogaPose | null>(null);
    const [homeWorkout, setHomeWorkout] = useState<GeneratedHomeWorkout | null>(null);
    const [isYogaPending, startYogaTransition] = useTransition();
    const [isWorkoutPending, startWorkoutTransition] = useTransition();

    const handleGenerateYoga = () => {
        if (!age) return;
        startYogaTransition(async () => {
            setYogaPoses(null);
            const result = await generateYogaPoses({ age: parseInt(age), constraints });
            setYogaPoses(result);
        });
    };

    const handleGenerateHomeWorkout = () => {
        startWorkoutTransition(async () => {
            setHomeWorkout(null);
            const result = await generateHomeWorkout();
            setHomeWorkout(result);
        });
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
                    <h3 className="text-2xl font-bold font-headline flex items-center gap-2"><Sparkles className="text-accent" /> AI Yoga Assistant</h3>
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
                    {isYogaPending && <Skeleton className="h-40 w-full" />}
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
                    <Button asChild variant="link" className="p-0 h-auto">
                        <Link href={comp.url} target="_blank" rel="noopener noreferrer">
                            More Info & Registration
                        </Link>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

const navLinks = [
    { name: 'Scheduler', href: '#scheduler' },
    { name: 'Yoga & Home', href: '#yoga-home' },
    { name: 'Diet Planner', href: '#diet-planner' },
    { name: 'Health Q&A', href: '#health-qna' },
    { name: 'Body Arena', href: '#body-arena' },
  ];
  
function FitnessNav() {
return (
    <nav className="sticky top-[65px] z-40 bg-background/80 backdrop-blur-md border-b">
    <div className="container mx-auto flex justify-center items-center p-2">
        <div className="flex space-x-4">
        {navLinks.map((link) => (
            <Button key={link.name} variant="ghost" asChild>
            <Link href={link.href} onClick={(e) => {
                e.preventDefault();
                document.querySelector(link.href)?.scrollIntoView({
                    behavior: 'smooth'
                });
            }}>
                {link.name}
            </Link>
            </Button>
        ))}
        </div>
    </div>
    </nav>
);
}

export default function FitnessPage() {
  return (
    <>
    <FitnessNav />
    <div className="container mx-auto py-8 px-4 flex-1">
       <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">Your Fitness Path</h1>
        <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
          Intelligent tools to help you generate workouts and diet plans effectively.
        </p>
      </header>

      <div className="flex flex-col gap-8 max-w-7xl mx-auto">
        <section id="scheduler">
            <WorkoutScheduler />
        </section>
        <section id="yoga-home">
            <YogaAndHomeWorkout />
        </section>
        <section id="diet-planner">
            <DietPlanner />
        </section>
        <section id="health-qna">
            <HealthQnA />
        </section>
        <section id="body-arena">
            <BodyArena />
        </section>
      </div>
    </div>
    </>
  );
}
