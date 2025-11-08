import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowRight, BookOpen, BrainCircuit, HeartPulse } from 'lucide-react';

const paths = [
  {
    href: '/education',
    icon: <BookOpen className="w-12 h-12 text-accent" />,
    title: 'Education',
    description: 'Forge your personalized learning journey.',
  },
  {
    href: '/fitness',
    icon: <HeartPulse className="w-12 h-12 text-accent" />,
    title: 'Fitness',
    description: 'Build a stronger, healthier you, step by step.',
  },
  {
    href: '/mental-health',
    icon: <BrainCircuit className="w-12 h-12 text-accent" />,
    title: 'Mental Health',
    description: 'Cultivate wellness and resilience from within.',
  },
];

const ShootingStars = () => {
  const stars = Array.from({ length: 15 }).map((_, i) => {
    const style = {
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      width: `${Math.random() * 2 + 100}px`,
      animationDuration: `${Math.random() * 2 + 1}s`, // 1 to 3 seconds
      animationDelay: `${Math.random() * 3}s`,
    };
    return <div key={i} className="shooting-star" style={style} />;
  });

  return <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">{stars}</div>;
};


export default function Home() {
  return (
    <main className="relative flex-1 flex flex-col items-center justify-center p-4 md:p-8 galaxy-bg overflow-hidden">
      <ShootingStars />
      <div className="text-center mb-12 relative z-10">
        <h1 className="text-4xl md:text-6xl font-headline font-bold text-primary tracking-tight">
          Welcome to IntelliWell
        </h1>
        <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Your personalized guide to a balanced life. Choose your path to begin.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl relative z-10">
        {paths.map((path) => (
          <Link
            href={path.href}
            key={path.title}
            className="group"
          >
            <Card className="h-full flex flex-col text-center items-center justify-center p-8 transition-all duration-300 ease-in-out hover:shadow-2xl hover:border-accent hover:-translate-y-2 bg-background/80 backdrop-blur-sm">
              <CardHeader className="items-center">
                {path.icon}
                <CardTitle className="mt-4 text-2xl font-headline font-bold">
                  {path.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  {path.description}
                </CardDescription>
              </CardContent>
              <div className="mt-auto">
                <ArrowRight className="w-6 h-6 text-muted-foreground transition-transform duration-300 group-hover:text-accent group-hover:translate-x-1" />
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
