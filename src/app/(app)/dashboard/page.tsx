
import { Award, Book, Lightbulb, Target, Camera, Map, ListTodo, BookOpen, Video } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ProgressChart from '@/components/dashboard/progress-chart';
import Link from 'next/link';

const quickActions = [
  { href: "/learn", label: "Learning Session", icon: BookOpen, description: "Get AI-powered notes & quizzes" },
  { href: "/image-solver", label: "Image Solver", icon: Camera, description: "Solve problems from photos" },
  { href: "/career-roadmap", label: "Career Roadmap", icon: Map, description: "Plan your future career path" },
  { href: "/classroom", label: "Live Classroom", icon: Video, description: "Join live lectures & sessions" },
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
      <Card className="shadow-lg bg-gradient-to-br from-primary to-accent text-primary-foreground p-6 md:p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold font-headline tracking-tight text-primary-foreground">Welcome back, Mukund!</h1>
            <p className="text-primary-foreground/80 mt-2 max-w-xl">
              You've improved 15% this week – let's keep the momentum going. What will you learn today?
            </p>
          </div>
          <Link href="/learn">
            <Button size="lg" variant="secondary" className="shadow-lg text-lg py-6 px-8">
              Start Learning Session
            </Button>
          </Link>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((action) => (
          <Link key={action.href} href={action.href} passHref>
            <Card className="shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all h-full group">
              <CardHeader className="items-center text-center">
                 <div className="p-3 bg-primary/10 rounded-full mb-2 transition-colors group-hover:bg-primary/20">
                  <action.icon className="w-8 h-8 text-primary transition-transform group-hover:scale-110" />
                </div>
                <CardTitle className="font-headline text-lg">{action.label}</CardTitle>
              </CardHeader>
              <CardContent className="text-center text-sm text-muted-foreground -mt-4">
                <p>{action.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
      <div className="grid gap-6 lg:grid-cols-3">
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
            <CardTitle className="font-headline">Your Badges</CardTitle>
            <CardDescription>Celebrating your learning milestones.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            {badges.map((badge, index) => (
              <div key={index} className="flex flex-col items-center gap-2 text-center p-4 rounded-lg bg-accent/10 border border-accent/20 hover:bg-accent/20 hover:shadow-md transition-all" title={badge.name}>
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full opacity-50 blur"></div>
                  <div className="relative p-3 bg-gradient-to-br from-accent/80 to-yellow-400/80 rounded-full border-2 border-white/50">
                    <badge.icon className="w-8 h-8 text-white" />
                  </div>
                </div>
                 <p className="text-sm font-semibold text-muted-foreground mt-2">{badge.name}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
