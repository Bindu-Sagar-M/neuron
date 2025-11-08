'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TopicSearchForm } from '@/components/education/topic-search-form';
import { Button } from '@/components/ui/button';
import { ExternalLink, History } from 'lucide-react';
import { PortalLinker } from '@/components/education/portal-linker';
import { useUser } from '@/firebase';
import { useEffect, useState } from 'react';
import { getHistoricalInsights } from '@/ai/flows/historical-insights';

function RecentActivity() {
  const { user } = useUser();
  const [history, setHistory] = useState<Record<string, string[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  const subjects = ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'Computer Science', 'History'];

  useEffect(() => {
    async function fetchHistory() {
      if (!user) {
        setIsLoading(false);
        return;
      }
      
      setIsLoading(true);
      const historyPromises = subjects.map(subject => 
        getHistoricalInsights({ userId: user.uid, subject })
      );
      const results = await Promise.all(historyPromises);
      
      const newHistory: Record<string, string[]> = {};
      subjects.forEach((subject, index) => {
        if (results[index].topicHistory.length > 0) {
          newHistory[subject] = results[index].topicHistory;
        }
      });

      setHistory(newHistory);
      setIsLoading(false);
    }
    fetchHistory();
  }, [user]);

  if (!user) {
    return null; // Don't show recent activity if not logged in
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <History className="w-6 h-6 text-primary" />
            Recent Activity
          </CardTitle>
          <CardDescription>
            Loading your learning history...
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-24 w-full bg-muted animate-pulse rounded-md" />
        </CardContent>
      </Card>
    );
  }

  if (Object.keys(history).length === 0) {
    return (
        <Card>
            <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
                <History className="w-6 h-6 text-primary" />
                Recent Activity
            </CardTitle>
            <CardDescription>
                Your recent learning activity will appear here once you start exploring topics.
            </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-sm">No activity yet.</p>
            </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <History className="w-6 h-6 text-primary" />
          Recent Activity
        </CardTitle>
        <CardDescription>
          Jump back into your recent topics.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(history).map(([subject, topics]) => (
          <div key={subject}>
            <h4 className="font-semibold text-sm">{subject}</h4>
            <div className="flex flex-wrap gap-2 mt-2">
              {topics.map((topic, i) => (
                <Button key={i} variant="secondary" size="sm" asChild>
                  <Link href={`/education/learn?subject=${encodeURIComponent(subject)}&topic=${encodeURIComponent(topic)}`}>
                    {topic}
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}


export default function EducationPage() {
  const { user } = useUser();
  return (
    <div className="container mx-auto py-8 px-4 flex-1">
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">Education Hub</h1>
        <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
          Your personalized learning command center. {user ? `Welcome back, ${user.displayName || 'learner'}!` : 'Connect your portal or search for topics to get started.'}
        </p>
        <div className="mt-4">
            <Button asChild variant="link">
                <Link href="/gamified-learning">
                    Try Gamified Learning ✨
                </Link>
            </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
        <div className="flex flex-col gap-8">
            <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                <ExternalLink className="w-6 h-6 text-primary" />
                Link Your School Portal
                </CardTitle>
                <CardDescription>
                Connect your school or college portal to automatically sync your syllabus and topics.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex items-center justify-center">
                <PortalLinker />
            </CardContent>
            </Card>

            {user && <RecentActivity />}

        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Find a Topic</CardTitle>
            <CardDescription>
              Don't have a portal? No problem. Search for any topic you want to learn.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TopicSearchForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
