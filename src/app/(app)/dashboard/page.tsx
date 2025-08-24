import { Award, Book, Lightbulb, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ProgressChart from '@/components/dashboard/progress-chart';
import Link from 'next/link';

const suggestedLessons = [
  { title: "Introduction to Polynomials", subject: "Algebra", icon: Target },
  { title: "Mastering Fractions", subject: "Arithmetic", icon: Book },
  { title: "The Pythagorean Theorem", subject: "Geometry", icon: Award },
];

const badges = [
  { name: "Algebra Adept", icon: Award },
  { name: "Perfect Week", icon: Target },
  { name: "Quick Learner", icon: Lightbulb },
  { name: "5-Day Streak", icon: Book },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Welcome back, Mukund!</h1>
          <p className="text-muted-foreground mt-1">
            You've improved 15% this week – keep up the great work!
          </p>
        </div>
        <Link href="/learn">
          <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
            Start Learning Session
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Your Progress</CardTitle>
            <CardDescription>Performance in different subjects this month.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProgressChart />
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Suggested Lessons</CardTitle>
            <CardDescription>What you should focus on next.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {suggestedLessons.map((lesson, index) => (
              <div key={index} className="flex items-center p-3 rounded-lg bg-secondary/50">
                <div className="p-2 bg-primary/10 rounded-md mr-4">
                  <lesson.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{lesson.title}</p>
                  <p className="text-sm text-muted-foreground">{lesson.subject}</p>
                </div>
                <Button variant="ghost" size="sm">Start</Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
         <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Your Badges</CardTitle>
            <CardDescription>Celebrating your learning milestones.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            {badges.map((badge, index) => (
              <div key={index} className="flex flex-col items-center gap-2" title={badge.name}>
                <div className="p-4 bg-accent/20 rounded-full border-2 border-accent">
                   <badge.icon className="w-8 h-8 text-accent" />
                </div>
                <Badge variant="outline" className="font-semibold">{badge.name}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
        
        <Card className="shadow-lg bg-gradient-to-br from-primary to-accent text-primary-foreground">
          <CardHeader>
            <Lightbulb className="w-8 h-8 mb-2" />
            <CardTitle className="font-headline text-primary-foreground">Motivational Nudge</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-medium">
              "The beautiful thing about learning is that no one can take it away from you." – B.B. King
            </p>
            <CardDescription className="text-primary-foreground/80 mt-2">
              Keep pushing your boundaries!
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
