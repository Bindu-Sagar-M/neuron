'use client';

import { useState, useTransition } from 'react';
import { BookOpen, Clapperboard, Newspaper, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getExplanationAction } from '@/app/actions';

interface ResourceHubProps {
  topic: string;
}

function AiExplainer({ topic }: { topic: string }) {
  const [explanation, setExplanation] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleGetExplanation = () => {
    startTransition(async () => {
      const result = await getExplanationAction({
        topic,
        difficultyLevel: 3, // Start with a simpler explanation
      });
      // A simple way to format into steps
      const steps = result.split('\n').filter(s => s.trim().length > 0).map((step, index) => `<p><strong>Step ${index + 1}:</strong> ${step}</p>`).join('');
      setExplanation(steps);
    });
  };

  return (
    <div className="space-y-4">
      <CardDescription>
        Need a different perspective? Let our AI break it down for you step-by-step.
      </CardDescription>
      <Button onClick={handleGetExplanation} disabled={isPending}>
        <Sparkles className="mr-2" />
        {isPending ? 'Generating...' : 'Explain it to me step-by-step'}
      </Button>
      {isPending && (
        <div className="space-y-4 mt-4">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-4/5" />
        </div>
      )}
      {explanation && (
        <div
          className="prose prose-lg max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: explanation }}
        />
      )}
    </div>
  );
}


export function ResourceHub({ topic }: ResourceHubProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Resource Hub</CardTitle>
        <CardDescription>
          Explore different materials to master {`'${topic}'`}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="ai-explainer">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="ai-explainer">
              <Sparkles className="mr-2" /> AI Explainer
            </TabsTrigger>
            <TabsTrigger value="videos" disabled>
              <Clapperboard className="mr-2" /> Videos
            </TabsTrigger>
            <TabsTrigger value="articles" disabled>
              <Newspaper className="mr-2" /> Articles
            </TabsTrigger>
            <TabsTrigger value="examples" disabled>
              <BookOpen className="mr-2" /> Examples
            </TabsTrigger>
          </TabsList>
          <TabsContent value="ai-explainer" className="py-4">
            <AiExplainer topic={topic} />
          </TabsContent>
          <TabsContent value="videos" className="py-4">
            <p className="text-muted-foreground">
              Video resources are coming soon!
            </p>
          </TabsContent>
          <TabsContent value="articles" className="py-4">
            <p className="text-muted-foreground">
              In-depth articles are coming soon!
            </p>
          </TabsContent>
           <TabsContent value="examples" className="py-4">
            <p className="text-muted-foreground">
              Practical examples are coming soon!
            </p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
