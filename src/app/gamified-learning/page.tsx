import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Swords } from "lucide-react";

export default function GamifiedLearningPage() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
            <div className="flex justify-center mb-4">
                <Swords className="w-12 h-12 text-accent" />
            </div>
          <CardTitle className="font-headline text-3xl">Gamified Learning</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This feature is coming soon! Get ready for an interactive and amusing learning adventure.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
