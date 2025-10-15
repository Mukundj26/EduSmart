
"use client";

import { BrainCircuit, Camera, GraduationCap, Map, ClipboardCheck, FileText, Languages, Users, Award, MoveRight, Quote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ProgressChart from '@/components/dashboard/progress-chart';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import quotes from '@/lib/motivational-quotes.json';

const quickActions = [
  { href: "/tutor", label: "AI Tutor", icon: BrainCircuit, description: "Get a personalized lesson plan" },
  { href: "/solver", label: "Problem Solver", icon: Camera, description: "Solve problems from text or photos" },
  { href: "/practice", label: "Practice", icon: GraduationCap, description: "Take an adaptive quiz" },
  { href: "/career-roadmap", label: "Career Roadmap", icon: Map, description: "Plan your future career path" },
  { href: "/goals", label: "Study Goals", icon: ClipboardCheck, description: "Track your learning tasks" },
  { href: "/grade-essay", label: "Essay Grader", icon: FileText, description: "Get instant writing feedback" },
  { href: "/language", label: "Language Tutor", icon: Languages, description: "Translate or correct grammar" },
  { href: "/virtual-classroom", label: "Classroom", icon: Users, description: "Join a live virtual session" },
];

const badges = [
  { name: "Quick Learner", icon: "🚀", description: "Completed a practice session in under 5 minutes." },
  { name: "Perfect Score", icon: "🎯", description: "Achieved 100% on a practice quiz." },
  { name: "Scribe", icon: "✍️", description: "Had 5 essays graded." },
  { name: "Trailblazer", icon: "🗺️", description: "Generated your first career roadmap." },
];

type Quote = {
  quote: string;
  author: string;
};

export default function DashboardPage() {
  const [quote, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    // Select a random quote when the component mounts
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(randomQuote);
  }, []);

  return (
    <div className="space-y-8">
      {quote && (
        <Card className="bg-accent/50 border-accent/30 text-center">
            <CardContent className="p-6">
                <Quote className="mx-auto h-8 w-8 text-accent mb-4" />
                <p className="text-base font-medium text-foreground/90">"{quote.quote}"</p>
                <p className="text-muted-foreground mt-2">- {quote.author}</p>
            </CardContent>
        </Card>
      )}

      <Card className="shadow-lg bg-gradient-to-r from-primary to-blue-400 text-primary-foreground p-6 md:p-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold font-headline tracking-tight text-primary-foreground">Welcome back, Mukund!</h1>
            <p className="text-primary-foreground/90 mt-2 max-w-xl">
              Your personalized learning journey continues here. What will you master today?
            </p>
          </div>
          <Link href="/practice">
            <Button size="lg" variant="secondary" className="shadow-lg text-lg py-6 px-8 rounded-full group">
              Start a Practice Session <MoveRight className="ml-2 transition-transform group-hover:translate-x-1"/>
            </Button>
          </Link>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((action) => (
          <Link key={action.href} href={action.href} passHref>
            <Card className="shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all h-full group border-2 border-transparent hover:border-primary">
              <CardHeader className="items-center text-center">
                 <div className="p-4 bg-secondary rounded-full mb-3 transition-colors group-hover:bg-primary/10">
                  <action.icon className="w-8 h-8 text-primary transition-transform group-hover:scale-110" />
                </div>
                <CardTitle className="font-headline text-lg">{action.label}</CardTitle>
              </CardHeader>
              <CardContent className="text-center text-sm text-muted-foreground -mt-4 pb-4">
                <p>{action.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline">Your Progress</CardTitle>
            <CardDescription>Performance across different subjects from your practice sessions.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProgressChart />
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader>
             <CardTitle className="font-headline flex items-center gap-2">
                <Award />
                Recent Badges
             </CardTitle>
             <CardDescription>Achievements from your learning activities.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {badges.map(badge => (
                <div key={badge.name} className="flex items-start gap-4 p-3 rounded-lg bg-secondary">
                    <div className="text-3xl mt-1">{badge.icon}</div>
                    <div>
                        <p className="font-semibold">{badge.name}</p>
                        <p className="text-sm text-muted-foreground">{badge.description}</p>
                    </div>
                </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
