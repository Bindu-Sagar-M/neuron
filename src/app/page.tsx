'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowRight, BookOpen, BrainCircuit, HeartPulse } from 'lucide-react';
import React, { useRef, useEffect } from 'react';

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

const ParticleNetwork = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particlesArray: Particle[];
    const numberOfParticles = 100;
    const connectDistance = 120;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();

    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;

      constructor(x: number, y: number, size: number, speedX: number, speedY: number) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.speedX = speedX;
        this.speedY = speedY;
      }

      draw() {
        if (!ctx) return;
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fill();
      }

      update() {
        if (this.x > canvas.width || this.x < 0) {
          this.speedX = -this.speedX;
        }
        if (this.y > canvas.height || this.y < 0) {
          this.speedY = -this.speedY;
        }
        this.x += this.speedX;
        this.y += this.speedY;
        this.draw();
      }
    }

    const init = () => {
      particlesArray = [];
      for (let i = 0; i < numberOfParticles; i++) {
        const size = Math.random() * 1.5 + 1;
        const x = Math.random() * (canvas.width - size * 2) + size;
        const y = Math.random() * (canvas.height - size * 2) + size;
        const speedX = Math.random() * 0.4 - 0.2;
        const speedY = Math.random() * 0.4 - 0.2;
        particlesArray.push(new Particle(x, y, size, speedX, speedY));
      }
    };

    const connect = () => {
      if (!ctx) return;
      let opacityValue = 1;
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          const distance =
            ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x)) +
            ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
          if (distance < (connectDistance * connectDistance)) {
            opacityValue = 1 - (distance / (connectDistance * connectDistance));
            const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
            const [h, s] = primaryColor.split(' ').map(parseFloat);
            ctx.strokeStyle = `hsla(${h}, ${s}%, 50%, ${opacityValue})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    };
    
    let animationFrameId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
      }
      connect();
      animationFrameId = requestAnimationFrame(animate);
    };

    init();
    animate();
    
    window.addEventListener('resize', resizeCanvas);
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };

  }, []);

  return <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full -z-10 bg-background" />;
};


export default function Home() {
  return (
    <main className="relative flex-1 flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden">
      <ParticleNetwork />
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
