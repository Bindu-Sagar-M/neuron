import { Suspense } from 'react';
import { explainTopic } from '@/ai/flows/ai-powered-explanations.ts';
import { ExplanationView } from '@/components/education/explanation-view';
import { ResourceHub } from '@/components/education/resource-hub';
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

export default async function LearnPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const topic = searchParams.topic ? decodeURIComponent(searchParams.topic as string) : 'a topic';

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
    <div className="flex-1 flex justify-center p-4 md:p-6">
      <main className="w-full max-w-4xl space-y-8">
        <Suspense fallback={<ExplanationSkeleton />}>
          <ExplanationLoader
            topic={topic}
            initialExplanationPromise={initialExplanationPromise}
          />
        </Suspense>
        <ResourceHub topic={topic} />
      </main>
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
