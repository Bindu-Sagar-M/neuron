'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { generateGameChallenge } from '@/ai/flows/generate-game-challenge';
import { Gamepad2, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const topicSchema = z.object({
  topic: z.string().min(3, { message: 'Please enter a topic to start.' }),
});

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function GamifiedLearningPage() {
  const [challenge, setChallenge] = useState<{ term: string; hint: string } | null>(null);
  const [gameState, setGameState] = useState<'idle' | 'loading' | 'playing' | 'won' | 'lost'>('idle');
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [incorrectGuesses, setIncorrectGuesses] = useState(0);
  const [score, setScore] = useState(0);
  
  const MAX_INCORRECT_GUESSES = 6;

  const form = useForm<z.infer<typeof topicSchema>>({
    resolver: zodResolver(topicSchema),
    defaultValues: { topic: '' },
  });

  const termToGuess = useMemo(() => challenge?.term.toUpperCase() ?? '', [challenge]);

  const displayedWord = useMemo(() => {
    if (!termToGuess) return '';
    return termToGuess.split('').map(letter => (letter === ' ' || guessedLetters.includes(letter) ? letter : '_')).join(' ');
  }, [termToGuess, guessedLetters]);

  useEffect(() => {
    if (termToGuess && displayedWord.replace(/ /g, '') === termToGuess.replace(/ /g, '')) {
      setGameState('won');
      setScore(prev => prev + (100 - incorrectGuesses * 10));
    }
  }, [displayedWord, termToGuess, incorrectGuesses]);

  useEffect(() => {
    if (incorrectGuesses >= MAX_INCORRECT_GUESSES) {
      setGameState('lost');
    }
  }, [incorrectGuesses]);

  const handleStartGame = async (values: z.infer<typeof topicSchema>) => {
    setGameState('loading');
    setGuessedLetters([]);
    setIncorrectGuesses(0);
    setChallenge(null);

    try {
      const result = await generateGameChallenge({ topic: values.topic });
      // Sanitize term: allow only letters and spaces
      const sanitizedTerm = result.term.replace(/[^a-zA-Z\s]/g, '').trim();
      if (sanitizedTerm.length === 0) {
        // handle case where AI returns non-alphabetic term
         throw new Error("AI returned an invalid term.");
      }
      setChallenge({ ...result, term: sanitizedTerm });
      setGameState('playing');
    } catch (error) {
      console.error('Failed to generate game challenge:', error);
      setGameState('idle');
      // Here you could add a toast to inform the user of the error
    }
  };

  const handleGuess = (letter: string) => {
    if (gameState !== 'playing' || guessedLetters.includes(letter)) {
      return;
    }

    setGuessedLetters(prev => [...prev, letter]);

    if (!termToGuess.includes(letter)) {
      setIncorrectGuesses(prev => prev + 1);
    }
  };

  const renderGameContent = () => {
    switch (gameState) {
      case 'loading':
        return <Skeleton className="h-48 w-full" />;
      case 'playing':
      case 'won':
      case 'lost':
        return (
          <div className="space-y-6 text-center">
            <Card className="bg-background/50">
              <CardHeader>
                <CardDescription className="flex items-center justify-center gap-2"><Lightbulb className="text-accent"/> Hint</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="italic text-lg">"{challenge?.hint}"</p>
              </CardContent>
            </Card>

            <p className="text-4xl font-bold tracking-widest font-mono">{displayedWord}</p>

            {gameState === 'won' && <p className="text-2xl font-bold text-green-500">You won! 🎉</p>}
            {gameState === 'lost' && <p className="text-2xl font-bold text-red-500">You lost! The word was: {termToGuess}</p>}
            
            <div className="flex flex-wrap gap-2 justify-center max-w-lg mx-auto py-4">
              {ALPHABET.map(letter => (
                <Button
                  key={letter}
                  variant="outline"
                  size="icon"
                  onClick={() => handleGuess(letter)}
                  disabled={guessedLetters.includes(letter) || gameState !== 'playing'}
                  className={cn(
                    'font-bold',
                    guessedLetters.includes(letter) && termToGuess.includes(letter) && 'bg-green-500/20 border-green-500',
                    guessedLetters.includes(letter) && !termToGuess.includes(letter) && 'bg-red-500/20 border-red-500 text-muted-foreground'
                  )}
                >
                  {letter}
                </Button>
              ))}
            </div>

            <div className="font-semibold">
              Incorrect Guesses: {incorrectGuesses} / {MAX_INCORRECT_GUESSES}
            </div>

             {(gameState === 'won' || gameState === 'lost') && (
                <Button onClick={() => form.handleSubmit(handleStartGame)()} className="mt-4">
                    Play Again with Same Topic
                </Button>
            )}
          </div>
        );
      case 'idle':
      default:
        return <p className="text-muted-foreground text-center py-10">Enter a topic above to start a game!</p>;
    }
  };

  return (
    <main className="flex-1 flex flex-col items-center p-4 container mx-auto">
      <Card className="w-full max-w-3xl text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <Gamepad2 className="w-12 h-12 text-accent" />
          </div>
          <CardTitle className="font-headline text-3xl">Gamified Learning: Word Guesser</CardTitle>
          <CardDescription>Enter a topic and press start. Guess the secret word based on the hint!</CardDescription>
           <p className="font-bold text-lg">Score: {score}</p>
        </CardHeader>
        <CardContent className="space-y-8">
            <Form {...form}>
                 <form onSubmit={form.handleSubmit(handleStartGame)} className="flex flex-col sm:flex-row items-start gap-4 justify-center">
                    <FormField
                    control={form.control}
                    name="topic"
                    render={({ field }) => (
                        <FormItem className="w-full">
                        <FormLabel className="sr-only">Topic</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., Photosynthesis, American Revolution" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <Button type="submit" disabled={gameState === 'loading'}>
                        {gameState === 'loading' ? 'Starting...' : 'Start New Game'}
                    </Button>
                </form>
            </Form>

            {renderGameContent()}
        </CardContent>
      </Card>
    </main>
  );
}
