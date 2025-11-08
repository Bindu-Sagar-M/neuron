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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { getExplanationAction, generatePracticeExamAction } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { debounce } from '@/lib/utils';
import {
  generateFlashcards,
  type Flashcard,
} from '@/ai/flows/generate-flashcards';
import { generateQuiz, type QuizQuestion } from '@/ai/flows/generate-quiz';
import { generateFaqs, type FAQ } from '@/ai/flows/generate-faqs';
import { generateRapidQuestions, type RapidQuestion } from '@/ai/flows/generate-rapid-questions';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogClose,
} from '@/components/ui/dialog';
import { ScrollArea } from '../ui/scroll-area';
import { type ExamQuestion } from '@/ai/flows/generate-practice-exam';


interface ExplanationViewProps {
  topic: string;
  initialExplanation: string;
}

function FlashcardsDialog({ topic }: { topic: string }) {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flippedCard, setFlippedCard] = useState<number | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setFlashcards([]);
    try {
      const result = await generateFlashcards({ topic });
      setFlashcards(result.flashcards);
    } catch (e) {
      setError('Failed to generate flashcards. Please try again.');
      console.error(e);
    }
    setIsLoading(false);
  };

  return (
    <Dialog onOpenChange={(open) => !open && setFlashcards([])}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <BookCopy className="mr-2" /> Flashcards
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Flashcards for: {topic}</DialogTitle>
          <DialogDescription>
            Click on a card to flip it. Click the button to generate new cards.
          </DialogDescription>
        </DialogHeader>
        <Button onClick={handleGenerate} disabled={isLoading}>
          {isLoading ? 'Generating...' : 'Generate Flashcards'}
        </Button>
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        )}
        {error && <p className="text-destructive">{error}</p>}
        {flashcards.length > 0 && (
          <ScrollArea className="h-96">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-1">
              {flashcards.map((card, index) => (
                <div
                  key={index}
                  className="relative h-40 cursor-pointer"
                  onClick={() =>
                    setFlippedCard(flippedCard === index ? null : index)
                  }
                >
                  <div
                    className={`absolute w-full h-full p-4 border rounded-lg flex items-center justify-center text-center transition-transform duration-500 backface-hidden ${
                      flippedCard === index ? 'rotate-y-180' : ''
                    }`}
                  >
                    <p>{card.front}</p>
                  </div>
                  <div
                    className={`absolute w-full h-full p-4 border rounded-lg flex items-center justify-center text-center transition-transform duration-500 backface-hidden rotate-y-180 ${
                      flippedCard === index ? 'rotate-y-0' : ''
                    } bg-secondary`}
                  >
                    <p>{card.back}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
        <style jsx>{`
          .backface-hidden {
            -webkit-backface-visibility: hidden;
            backface-visibility: hidden;
          }
          .rotate-y-180 {
            transform: rotateY(180deg);
          }
          .rotate-y-0 {
            transform: rotateY(0deg);
          }
          .relative {
            perspective: 1000px;
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}

function QuizDialog({ topic }: { topic: string }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setQuestions([]);
    try {
      const result = await generateQuiz({ topic });
      setQuestions(result.questions);
    } catch (e) {
      setError('Failed to generate quiz. Please try again.');
      console.error(e);
    }
    setIsLoading(false);
  };

  return (
    <Dialog onOpenChange={(open) => !open && setQuestions([])}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <ListChecks className="mr-2" /> Create Quiz
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Quiz on: {topic}</DialogTitle>
          <DialogDescription>
            Test your knowledge. Generate a new quiz at any time.
          </DialogDescription>
        </DialogHeader>
        <Button onClick={handleGenerate} disabled={isLoading}>
          {isLoading ? 'Generating...' : 'Generate Quiz'}
        </Button>
        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        )}
        {error && <p className="text-destructive">{error}</p>}
        {questions.length > 0 && (
          <ScrollArea className="h-96">
            <div className="space-y-6">
              {questions.map((q, index) => (
                <div key={index}>
                  <p className="font-semibold">
                    {index + 1}. {q.text}
                  </p>
                  <ul className="list-disc pl-5 mt-2 space-y-1">
                    {q.incorrectAnswers.concat(q.correctAnswer).sort().map((ans, i) => (
                      <li key={i}>{ans}</li>
                    ))}
                  </ul>
                   <p className="text-sm text-primary mt-2">Correct Answer: {q.correctAnswer}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}

function FaqsDialog({ topic }: { topic: string }) {
    const [faqs, setFaqs] = useState<FAQ[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        setFaqs([]);
        try {
            const result = await generateFaqs({ topic });
            setFaqs(result.faqs);
        } catch (e) {
            setError('Failed to generate FAQs. Please try again.');
            console.error(e);
        }
        setIsLoading(false);
    };

    return (
        <Dialog onOpenChange={(open) => !open && setFaqs([])}>
            <DialogTrigger asChild>
                <Button variant="outline">
                    <MessageSquareQuote className="mr-2" /> FAQs
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>FAQs for: {topic}</DialogTitle>
                    <DialogDescription>
                        Frequently asked questions about this topic.
                    </DialogDescription>
                </DialogHeader>
                <Button onClick={handleGenerate} disabled={isLoading}>
                    {isLoading ? 'Generating...' : 'Generate FAQs'}
                </Button>
                {isLoading && (
                    <div className="space-y-4">
                        <Skeleton className="h-16" />
                        <Skeleton className="h-16" />
                    </div>
                )}
                {error && <p className="text-destructive">{error}</p>}
                {faqs.length > 0 && (
                    <ScrollArea className="h-96">
                        <div className="space-y-4">
                            {faqs.map((faq, index) => (
                                <div key={index}>
                                    <p className="font-semibold">{faq.question}</p>
                                    <p className="text-muted-foreground">{faq.answer}</p>
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                )}
            </DialogContent>
        </Dialog>
    );
}

function RapidQuestionsDialog({ topic }: { topic: string }) {
  const [questions, setQuestions] = useState<RapidQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [visibleAnswer, setVisibleAnswer] = useState<number | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setQuestions([]);
    setVisibleAnswer(null);
    try {
      const result = await generateRapidQuestions({ topic });
      setQuestions(result.questions);
    } catch (e) {
      setError('Failed to generate questions. Please try again.');
      console.error(e);
    }
    setIsLoading(false);
  };

  return (
    <Dialog onOpenChange={(open) => !open && setQuestions([])}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <FileQuestion className="mr-2" /> Rapid Questions
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rapid Questions for: {topic}</DialogTitle>
          <DialogDescription>
            Test your quick recall. Click a question to reveal the answer.
          </DialogDescription>
        </DialogHeader>
        <Button onClick={handleGenerate} disabled={isLoading}>
          {isLoading ? 'Generating...' : 'Generate New Questions'}
        </Button>
        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        )}
        {error && <p className="text-destructive">{error}</p>}
        {questions.length > 0 && (
          <ScrollArea className="h-96">
            <div className="space-y-2">
              {questions.map((q, index) => (
                <div key={index} className="rounded-lg border p-3">
                  <p
                    className="font-semibold cursor-pointer"
                    onClick={() =>
                      setVisibleAnswer(visibleAnswer === index ? null : index)
                    }
                  >
                    {q.question}
                  </p>
                  {visibleAnswer === index && (
                    <p className="text-primary mt-2">{q.answer}</p>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}


function PracticeExamDialog({
  topic,
  description,
  isGenerating,
  onGenerate,
  questions,
  error,
}: {
  topic: string;
  description: string;
  isGenerating: boolean;
  onGenerate: () => void;
  questions: ExamQuestion[];
  error: string | null;
}) {
  return (
    <Dialog onOpenChange={(open) => !open && onGenerate()}>
      <DialogTrigger asChild>
        <Button onClick={onGenerate} disabled={isGenerating || !description}>
          {isGenerating ? 'Generating...' : 'Generate Exam'}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Custom Practice Exam on: {topic}</DialogTitle>
          <DialogDescription>
            Here is your custom-generated exam based on your instructions.
          </DialogDescription>
        </DialogHeader>
        {isGenerating && (
          <div className="space-y-4">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        )}
        {error && <p className="text-destructive">{error}</p>}
        {questions.length > 0 && (
          <ScrollArea className="h-96">
            <div className="space-y-6">
              {questions.map((q, index) => (
                <div key={index}>
                  <p className="font-semibold">
                    {index + 1}. {q.text}
                  </p>
                  <ul className="list-disc pl-5 mt-2 space-y-1">
                    {q.incorrectAnswers.concat(q.correctAnswer).sort().map((ans, i) => (
                      <li key={i}>{ans}</li>
                    ))}
                  </ul>
                  <p className="text-sm text-primary mt-2">Correct Answer: {q.correctAnswer}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}


export function ExplanationView({
  topic,
  initialExplanation,
}: ExplanationViewProps) {
  const [difficulty, setDifficulty] = useState(5);
  const [explanation, setExplanation] = useState(initialExplanation);
  const [isPending, startTransition] = useTransition();

  const [examDescription, setExamDescription] = useState('');
  const [examQuestions, setExamQuestions] = useState<ExamQuestion[]>([]);
  const [isGeneratingExam, setIsGeneratingExam] = useState(false);
  const [examError, setExamError] = useState<string | null>(null);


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

  const debouncedUpdate = useCallback(debounce(updateExplanation, 500), [
    updateExplanation,
  ]);

  const handleSliderChange = (value: number[]) => {
    setDifficulty(value[0]);
    debouncedUpdate(value[0]);
  };
  
  const handleGenerateExam = async () => {
    if (!examDescription) return;
    setIsGeneratingExam(true);
    setExamError(null);
    setExamQuestions([]);
    try {
      const result = await generatePracticeExamAction({
        topic,
        description: examDescription,
      });
      if (result.questions.length === 0) {
        setExamError('Failed to generate exam. The AI could not create questions based on your request. Please try again with a different description.');
      } else {
        setExamQuestions(result.questions);
      }
    } catch (e) {
      setExamError('Failed to generate exam. Please try again.');
      console.error(e);
    }
    setIsGeneratingExam(false);
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl text-primary">
            {topic}
          </CardTitle>
          <CardDescription>
            Here's a simple breakdown. Adjust the difficulty to your comfort
            level.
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
              dangerouslySetInnerHTML={{
                __html: explanation.replace(/\n/g, '<br />'),
              }}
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
          <FlashcardsDialog topic={topic} />
          <QuizDialog topic={topic} />
          <RapidQuestionsDialog topic={topic} />
          <FaqsDialog topic={topic} />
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
            value={examDescription}
            onChange={(e) => setExamDescription(e.target.value)}
          />
          <PracticeExamDialog
            topic={topic}
            description={examDescription}
            isGenerating={isGeneratingExam}
            onGenerate={handleGenerateExam}
            questions={examQuestions}
            error={examError}
          />
        </CardContent>
      </Card>
    </div>
  );
}
