import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User } from "lucide-react";

export default function AccountPage() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
            <div className="flex justify-center mb-4">
                <User className="w-12 h-12 text-accent" />
            </div>
          <CardTitle className="font-headline text-3xl">My Account</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This page is under construction. Soon you'll be able to manage your personal details here.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
