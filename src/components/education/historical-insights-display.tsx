'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { History } from 'lucide-react';
import { Button } from '../ui/button';
import { useRouter } from 'next/navigation';

interface HistoricalInsightsDisplayProps {
  subject: string;
  history: string[];
}

export function HistoricalInsightsDisplay({
  subject,
  history,
}: HistoricalInsightsDisplayProps) {
  const router = useRouter();

  const handleHistoryClick = (topic: string) => {
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.set('topic', encodeURIComponent(topic));
    router.push(currentUrl.toString());
  };

  return (
    <Card className="sticky top-20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <History className="w-6 h-6 text-primary" />
          Your History in {subject}
        </CardTitle>
        <CardDescription>
            Previously searched topics. Click to revisit.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {history.length > 0 ? (
          <ul className="space-y-2">
            {history.map((item, index) => (
              <li key={index}>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-base text-muted-foreground hover:text-primary"
                  onClick={() => handleHistoryClick(item)}
                >
                  {item}
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            No history found for this subject yet. Start searching to build your history!
          </p>
        )}
      </CardContent>
    </Card>
  );
}
