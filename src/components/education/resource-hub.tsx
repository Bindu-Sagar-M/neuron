'use client';

import { useState, useTransition } from 'react';
import { BookOpen, Clapperboard, Newspaper, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getExplanationAction } from '@/app/actions';
import { findVideos, type Video } from '@/ai/flows/find-videos';
import { findArticles, type Article } from '@/ai/flows/find-articles';
import { findExamples, type Example } from '@/ai/flows/find-examples';
import Link from 'next/link';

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

function VideosTab({ topic }: { topic: string }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleFind = () => {
    startTransition(async () => {
      setError(null);
      setVideos([]);
      try {
        const result = await findVideos({ topic });
        setVideos(result.videos);
      } catch (e) {
        setError('Failed to find videos. Please try again.');
        console.error(e);
      }
    });
  };

  return (
    <div className="space-y-4">
      <CardDescription>
        Watch videos to learn more about the topic.
      </CardDescription>
      <Button onClick={handleFind} disabled={isPending}>
        <Clapperboard className="mr-2" />
        {isPending ? 'Finding Videos...' : 'Find Videos'}
      </Button>
      {isPending && <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>}
      {error && <p className="text-destructive">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {videos.map((video, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className='text-base'>{video.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{video.description}</p>
              </CardContent>
              <CardFooter>
                 <Button asChild variant="secondary">
                    <Link href={video.url} target="_blank">Watch Video</Link>
                 </Button>
              </CardFooter>
            </Card>
        ))}
      </div>
    </div>
  );
}

function ArticlesTab({ topic }: { topic: string }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleFind = () => {
    startTransition(async () => {
      setError(null);
      setArticles([]);
      try {
        const result = await findArticles({ topic });
        setArticles(result.articles);
      } catch (e) {
        setError('Failed to find articles. Please try again.');
        console.error(e);
      }
    });
  };

  return (
    <div className="space-y-4">
      <CardDescription>
        Read articles to get in-depth knowledge.
      </CardDescription>
      <Button onClick={handleFind} disabled={isPending}>
        <Newspaper className="mr-2" />
        {isPending ? 'Finding Articles...' : 'Find Articles'}
      </Button>
      {isPending && <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>}
      {error && <p className="text-destructive">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {articles.map((article, index) => (
            <Card key={index}>
                 <CardHeader>
                    <CardTitle className='text-base'>{article.title}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">{article.summary}</p>
                </CardContent>
                <CardFooter>
                    <Button asChild variant="secondary">
                        <Link href={article.url} target="_blank">Read Article</Link>
                    </Button>
                </CardFooter>
            </Card>
        ))}
      </div>
    </div>
  );
}

function ExamplesTab({ topic }: { topic: string }) {
  const [examples, setExamples] = useState<Example[]>([]);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleFind = () => {
    startTransition(async () => {
        setError(null);
        setExamples([]);
        try {
            const result = await findExamples({ topic });
            setExamples(result.examples);
        } catch (e) {
            setError('Failed to find examples. Please try again.');
            console.error(e);
        }
    });
  };

  return (
    <div className="space-y-4">
      <CardDescription>
        Explore practical examples to understand the topic better.
      </CardDescription>
      <Button onClick={handleFind} disabled={isPending}>
        <BookOpen className="mr-2" />
        {isPending ? 'Finding Examples...' : 'Find Examples'}
      </Button>
      {isPending && <div className="space-y-4 mt-4"><Skeleton className="h-20" /><Skeleton className="h-20" /></div>}
      {error && <p className="text-destructive">{error}</p>}
      <div className="space-y-4">
        {examples.map((example, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle className='text-base'>{example.title}</CardTitle>
              {example.source && <CardDescription>{example.source}</CardDescription>}
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{example.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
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
            <TabsTrigger value="videos">
              <Clapperboard className="mr-2" /> Videos
            </TabsTrigger>
            <TabsTrigger value="articles">
              <Newspaper className="mr-2" /> Articles
            </TabsTrigger>
            <TabsTrigger value="examples">
              <BookOpen className="mr-2" /> Examples
            </TabsTrigger>
          </TabsList>
          <TabsContent value="ai-explainer" className="py-4">
            <AiExplainer topic={topic} />
          </TabsContent>
          <TabsContent value="videos" className="py-4">
            <VideosTab topic={topic} />
          </TabsContent>
          <TabsContent value="articles" className="py-4">
            <ArticlesTab topic={topic} />
          </TabsContent>
           <TabsContent value="examples" className="py-4">
            <ExamplesTab topic={topic} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
