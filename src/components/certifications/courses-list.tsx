"use client";

import { Award, Brain, Code, Palette, Rocket } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const courses = [
  {
    title: "AI Fundamentals",
    provider: "Google AI Academy",
    description: "Master the basics of Artificial Intelligence, from machine learning models to neural networks.",
    progress: 75,
    icon: Brain,
    tags: ["AI", "Machine Learning"],
  },
  {
    title: "Web Development Pro",
    provider: "Tech-Ed Institute",
    description: "A comprehensive course on full-stack web development with React, Node.js, and more.",
    progress: 40,
    icon: Code,
    tags: ["Web Dev", "Full-Stack"],
  },
  {
    title: "UI/UX Design Masterclass",
    provider: "Design Hub",
    description: "Learn the principles of user-centric design to create intuitive and beautiful interfaces.",
    progress: 90,
    icon: Palette,
    tags: ["Design", "UI/UX"],
  },
  {
    title: "Digital Marketing Rockstar",
    provider: "MarketPro University",
    description: "Unlock the secrets of SEO, social media marketing, and content strategy to grow any business.",
    progress: 20,
    icon: Rocket,
    tags: ["Marketing", "SEO"],
  },
];

export function CoursesList() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Certification Courses</h1>
        <p className="text-muted-foreground mt-1 max-w-2xl mx-auto">
          Build credibility and grow your career with industry-recognized certificates.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {courses.map((course, index) => (
          <Card key={index} className="shadow-lg flex flex-col">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="p-3 bg-primary/10 rounded-md">
                   <course.icon className="w-8 h-8 text-primary" />
                </div>
                <div className="flex gap-1">
                  {course.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                </div>
              </div>
              <CardTitle className="font-headline pt-4">{course.title}</CardTitle>
              <CardDescription className="text-xs text-muted-foreground !mt-0">by {course.provider}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm text-muted-foreground">{course.description}</p>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4">
                <div>
                    <p className="text-sm font-medium mb-1">Progress: {course.progress}%</p>
                    <Progress value={course.progress} className="h-2" />
                </div>
              <Button className="w-full">
                {course.progress === 100 ? 'View Certificate' : course.progress > 0 ? 'Continue Learning' : 'Start Course'}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
