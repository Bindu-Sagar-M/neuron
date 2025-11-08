import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
            <div className="flex justify-center mb-4">
                <Settings className="w-12 h-12 text-accent" />
            </div>
          <CardTitle className="font-headline text-3xl">Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This page is under construction. Soon you'll be able to manage your app preferences here.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
