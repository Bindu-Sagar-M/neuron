import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TopicSearchForm } from '@/components/education/topic-search-form';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

export default function EducationPage() {
  return (
    <div className="container mx-auto py-8 px-4 flex-1">
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">Education Hub</h1>
        <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
          Your personalized learning command center. Connect your portal or search for topics to get started.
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
            <Button size="lg" disabled>
              Connect Portal (Coming Soon)
            </Button>
          </CardContent>
        </Card>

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
