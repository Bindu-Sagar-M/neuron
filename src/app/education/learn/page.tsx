import { Suspense } from 'react';
import { getHistoricalInsights } from '@/ai/flows/historical-insights.ts';
import { explainTopic } from '@/ai/flows/ai-powered-explanations.ts';
import { ExplanationView } from '@/components/education/explanation-view';
import { HistoricalInsightsDisplay } from '@/components/education/historical-insights-display';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const dynamic = 'force-dynamic';

function ExplanationSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-3/4" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}

function HistorySkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
            </CardContent>
        </Card>
    )
}

export default async function LearnPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const topic = searchParams.topic ? decodeURIComponent(searchParams.topic as string) : 'a topic';
  const subject = searchParams.subject ? decodeURIComponent(searchParams.subject as string) : 'a subject';

  if (!searchParams.topic) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p>Please search for a topic to start learning.</p>
      </div>
    );
  }

  const initialExplanationPromise = explainTopic({
    topic,
    difficultyLevel: 5,
  });

  return (
    <div className="flex-1 grid md:grid-cols-[1fr_320px] lg:grid-cols-[1fr_380px] gap-8 p-4 md:p-6">
      <main>
        <Suspense fallback={<ExplanationSkeleton />}>
          <ExplanationLoader
            topic={topic}
            initialExplanationPromise={initialExplanationPromise}
          />
        </Suspense>
      </main>
      <aside className="hidden md:block space-y-6">
        <Suspense fallback={<HistorySkeleton />}>
            <HistoryLoader subject={subject} />
        </Suspense>
      </aside>
    </div>
  );
}

async function ExplanationLoader({
  topic,
  initialExplanationPromise,
}: {
  topic: string;
  initialExplanationPromise: ReturnType<typeof explainTopic>;
}) {
  const initialExplanation = await initialExplanationPromise;
  return (
    <ExplanationView
      topic={topic}
      initialExplanation={initialExplanation.explanation}
    />
  );
}

async function HistoryLoader({ subject }: { subject: string }) {
    const historicalData = await getHistoricalInsights({
        subject,
        userId: 'dummyUser123',
      });
    return <HistoricalInsightsDisplay subject={subject} history={historicalData.topicHistory} />;
}
