import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HeartPulse } from "lucide-react";

export default function FitnessPage() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
            <div className="flex justify-center mb-4">
                <HeartPulse className="w-12 h-12 text-accent" />
            </div>
          <CardTitle className="font-headline text-3xl">Fitness Path</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This feature is coming soon! Get ready to build a personalized fitness journey.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
