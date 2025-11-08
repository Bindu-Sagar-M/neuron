'use client';

import { useState, useTransition, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BrainCircuit, Wind, Sparkles, BookHeart, Music, Loader2, Play, Pause, Volume2 } from "lucide-react";
import { generateMeditation, type GeneratedMeditation } from '@/ai/flows/generate-meditation';
import { generateBreathingExercise, type GeneratedBreathingExercise } from '@/ai/flows/generate-breathing-exercise';
import { suggestBooks, type BookSuggestion } from '@/ai/flows/suggest-books';
import { suggestMusic, type MusicSuggestion } from '@/ai/flows/suggest-music';
import { generateAudioFromText } from '@/ai/flows/generate-audio-from-text';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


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

function BookSuggestions() {
    const [theme, setTheme] = useState('');
    const [books, setBooks] = useState<BookSuggestion[]>([]);
    const [isPending, startTransition] = useTransition();

    const handleSuggestBooks = () => {
        if (!theme) return;
        startTransition(async () => {
            setBooks([]);
            const result = await suggestBooks({ theme });
            setBooks(result.books);
        });
    };

    return (
        <div className="space-y-4">
            <Select onValueChange={setTheme} value={theme}>
                <SelectTrigger>
                    <SelectValue placeholder="Select a theme for book suggestions..." />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="managing anxiety">Managing Anxiety</SelectItem>
                    <SelectItem value="practicing mindfulness">Practicing Mindfulness</SelectItem>
                    <SelectItem value="building resilience">Building Resilience</SelectItem>
                    <SelectItem value="finding happiness">Finding Happiness</SelectItem>
                </SelectContent>
            </Select>
            <Button onClick={handleSuggestBooks} disabled={isPending || !theme} className="w-full">
                {isPending ? 'Finding Books...' : 'Suggest Books'}
            </Button>
            {isPending && <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4"><Skeleton className="h-32" /><Skeleton className="h-32" /></div>}
            {books.length > 0 && (
                <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {books.map((book, index) => (
                        <Card key={index} className="p-4">
                            <h4 className="font-bold text-lg">{book.title}</h4>
                            <p className="text-sm text-muted-foreground italic">by {book.author}</p>
                            <p className="text-sm mt-2">{book.summary}</p>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}

function MusicSuggestions() {
    const [theme, setTheme] = useState('');
    const [music, setMusic] = useState<MusicSuggestion[]>([]);
    const [isSuggesting, startSuggestionTransition] = useTransition();

    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [isAudioLoading, setIsAudioLoading] = useState(false);
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);
    const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    
    const handleSuggestMusic = () => {
        if (!theme) return;
        startSuggestionTransition(async () => {
            setMusic([]);
            const result = await suggestMusic({ theme });
            setMusic(result.suggestions);
        });
    };

    const handlePlayAudio = async (suggestion: MusicSuggestion) => {
        if (currentlyPlaying === suggestion.title) {
            if (audioRef.current) {
                isAudioPlaying ? audioRef.current.pause() : audioRef.current.play();
                setIsAudioPlaying(!isAudioPlaying);
            }
            return;
        }

        setIsAudioLoading(true);
        setCurrentlyPlaying(suggestion.title);
        setAudioUrl(null);
        setIsAudioPlaying(false);

        try {
            const audioResult = await generateAudioFromText({
                textToSpeak: `Here is a suggestion for ${theme} music. Title: ${suggestion.title}. Genre: ${suggestion.artistOrGenre}. It is recommended because: ${suggestion.reason}`,
                voice: 'algenib'
            });
            setAudioUrl(audioResult.audioUrl);
        } catch (error) {
            console.error("Failed to generate audio:", error);
            setCurrentlyPlaying(null);
        } finally {
            setIsAudioLoading(false);
        }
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
        <div className="space-y-4">
            <Select onValueChange={setTheme} value={theme}>
                <SelectTrigger>
                    <SelectValue placeholder="Select a mood for music suggestions..." />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="calm and relaxing">Calm & Relaxing</SelectItem>
                    <SelectItem value="instrumental focus">Instrumental Focus</SelectItem>
                    <SelectItem value="uplifting and positive">Uplifting & Positive</SelectItem>
                    <SelectItem value="nature sounds">Nature Sounds</SelectItem>
                </SelectContent>
            </Select>
            <Button onClick={handleSuggestMusic} disabled={isSuggesting || !theme} className="w-full">
                {isSuggesting ? 'Finding Music...' : 'Suggest Music'}
            </Button>

            {isSuggesting && <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4"><Skeleton className="h-24" /><Skeleton className="h-24" /></div>}
            
            {music.length > 0 && (
                <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {music.map((item, index) => (
                        <Card key={index} className="p-4 flex flex-col">
                            <div className="flex-grow">
                                <h4 className="font-bold text-lg">{item.title}</h4>
                                <p className="text-sm text-muted-foreground">{item.artistOrGenre}</p>
                                <p className="text-sm mt-2">{item.reason}</p>
                            </div>
                            <div className="mt-4">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handlePlayAudio(item)}
                                    disabled={isAudioLoading && currentlyPlaying !== item.title}
                                >
                                    {isAudioLoading && currentlyPlaying === item.title ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        (isAudioPlaying && currentlyPlaying === item.title) ? <Pause className="mr-2" /> : <Play className="mr-2" />
                                    )}
                                    {currentlyPlaying === item.title ? (isAudioPlaying ? 'Pause' : 'Play') : 'Listen'}
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
             {audioUrl && <audio ref={audioRef} src={audioUrl} autoPlay onPlay={() => setIsAudioPlaying(true)} onPause={() => setIsAudioPlaying(false)} onEnded={() => {setIsAudioPlaying(false); setCurrentlyPlaying(null);}} />}
        </div>
    );
}

function SoothingSuggestions() {
    return (
        <Card className="w-full">
            <CardHeader>
                <div className="flex justify-center mb-4">
                    <BookHeart className="w-16 h-16 text-accent inline-block mr-4" />
                    <Music className="w-16 h-16 text-accent inline-block" />
                </div>
                <CardTitle className="font-headline text-3xl text-center">
                    Soothing Suggestions
                </CardTitle>
                <CardDescription className="text-center">
                    Discover books and music to calm your mind and lift your spirits.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="books">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="books"><BookHeart className='mr-2' /> Books</TabsTrigger>
                        <TabsTrigger value="music"><Music className='mr-2' /> Music</TabsTrigger>
                    </TabsList>
                    <TabsContent value="books" className="py-4">
                        <BookSuggestions />
                    </TabsContent>
                    <TabsContent value="music" className="py-4">
                        <MusicSuggestions />
                    </TabsContent>
                </Tabs>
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
        <SoothingSuggestions />
      </div>
    </main>
  );
}
