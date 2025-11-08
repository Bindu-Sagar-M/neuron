
'use client';

import { useState, useTransition, useEffect } from 'react';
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

  useEffect(() => {
    handleGetExplanation();
  }, [topic]);

  const handleGetExplanation = () => {
    startTransition(async () => {
      setExplanation('');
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
        Need a different perspective? Here our AI breaks it down for you step-by-step.
      </CardDescription>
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

  useEffect(() => {
    handleFind();
  }, [topic]);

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
      {isPending && <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>}
      {error && <p className="text-destructive">{error}</p>}
      {!isPending && videos.length === 0 && !error && (
        <p className="text-muted-foreground">No videos found for this topic.</p>
      )}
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
                 <a href={video.url} target="_blank" rel="noopener noreferrer">
                    <Button variant="secondary">Watch Video</Button>
                 </a>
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

  useEffect(() => {
    handleFind();
  }, [topic]);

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
      {isPending && <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>}
      {error && <p className="text-destructive">{error}</p>}
      {!isPending && articles.length === 0 && !error && (
          <p className="text-muted-foreground">No articles found for this topic.</p>
      )}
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
                    <a href={article.url} target="_blank" rel="noopener noreferrer">
                        <Button variant="secondary">Read Article</Button>
                    </a>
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

  useEffect(() => {
    handleFind();
  }, [topic]);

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
      {isPending && <div className="space-y-4 mt-4"><Skeleton className="h-20" /><Skeleton className="h-20" /></div>}
      {error && <p className="text-destructive">{error}</p>}
      {!isPending && examples.length === 0 && !error && (
        <p className="text-muted-foreground">No examples found for this topic.</p>
      )}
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
  const [activeTab, setActiveTab] = useState("ai-explainer");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Resource Hub</CardTitle>
        <CardDescription>
          Explore different materials to master {`'${topic}'`}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="ai-explainer" onValueChange={setActiveTab}>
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
            {activeTab === 'ai-explainer' && <AiExplainer topic={topic} />}
          </TabsContent>
          <TabsContent value="videos" className="py-4">
            {activeTab === 'videos' && <VideosTab topic={topic} />}
          </TabsContent>
          <TabsContent value="articles" className="py-4">
            {activeTab === 'articles' && <ArticlesTab topic={topic} />}
          </TabsContent>
           <TabsContent value="examples" className="py-4">
            {activeTab === 'examples' && <ExamplesTab topic={topic} />}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
