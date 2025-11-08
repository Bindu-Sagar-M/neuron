'use client';

import { useState, useTransition, useCallback, useEffect } from 'react';
import {
  BookCopy,
  FileQuestion,
  Lightbulb,
  ListChecks,
  MessageSquareQuote,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { getExplanationAction } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { debounce } from '@/lib/utils';

interface ExplanationViewProps {
  topic: string;
  initialExplanation: string;
}

export function ExplanationView({
  topic,
  initialExplanation,
}: ExplanationViewProps) {
  const [difficulty, setDifficulty] = useState(5);
  const [explanation, setExplanation] = useState(initialExplanation);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setExplanation(initialExplanation);
  }, [initialExplanation]);

  const updateExplanation = useCallback(
    (level: number) => {
      startTransition(async () => {
        const newExplanation = await getExplanationAction({
          topic,
          difficultyLevel: level,
        });
        setExplanation(newExplanation);
      });
    },
    [topic]
  );

  const debouncedUpdate = useCallback(debounce(updateExplanation, 500), [updateExplanation]);

  const handleSliderChange = (value: number[]) => {
    setDifficulty(value[0]);
    debouncedUpdate(value[0]);
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl text-primary">
            {topic}
          </CardTitle>
          <CardDescription>
            Here's a simple breakdown. Adjust the difficulty to your comfort level.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <Label htmlFor="difficulty" className="mb-2 block">
              Difficulty Level: {difficulty}
            </Label>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Simple</span>
              <Slider
                id="difficulty"
                min={1}
                max={10}
                step={1}
                value={[difficulty]}
                onValueChange={handleSliderChange}
                disabled={isPending}
              />
              <span className="text-sm font-medium">Complex</span>
            </div>
          </div>
          {isPending ? (
            <div className="space-y-4 mt-4">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-4/5" />
            </div>
          ) : (
            <div
              className="prose prose-lg max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: explanation.replace(/\n/g, '<br />') }}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-accent" />
            Study Tools
          </CardTitle>
          <CardDescription>
            Reinforce your learning with these AI-powered tools.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button variant="outline" disabled>
            <BookCopy className="mr-2" /> Flashcards
          </Button>
          <Button variant="outline" disabled>
            <ListChecks className="mr-2" /> Create Quiz
          </Button>
          <Button variant="outline" disabled>
            <FileQuestion className="mr-2" /> Rapid Questions
          </Button>
          <Button variant="outline" disabled>
            <MessageSquareQuote className="mr-2" /> FAQs
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-accent" />
            Custom Practice Exam
          </CardTitle>
          <CardDescription>
            Describe your ideal practice exam, and let our AI create it for you.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="e.g., 'Create a 10-question multiple-choice quiz on the Krebs cycle, focusing on the enzymes involved. Include 2 challenging questions.'"
            rows={4}
            disabled
          />
          <Button disabled>Generate Exam (Coming Soon)</Button>
        </CardContent>
      </Card>
    </div>
  );
}
