
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleGenerateCareerRoadmap } from '@/app/actions';
import type { GenerateCareerRoadmapOutput } from '@/ai/flows/generate-career-roadmap';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Map, Briefcase, Sparkles, School, Info, ListPlus } from 'lucide-react';
import Link from 'next/link';

type Task = {
  id: number;
  text: string;
  completed: boolean;
};

const FormSchema = z.object({
  jobRole: z.string().min(3, 'Job role must be at least 3 characters long.'),
});

export function CareerMapper() {
  const [roadmap, setRoadmap] = useState<GenerateCareerRoadmapOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { jobRole: '' },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    setRoadmap(null);

    const response = await handleGenerateCareerRoadmap({ jobRole: data.jobRole });

    if (response.success) {
      setRoadmap(response.data);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: response.error,
      });
    }

    setIsLoading(false);
  }

  const addSkillsToGoals = () => {
    if (!roadmap) return;

    try {
      const existingTasks: Task[] = JSON.parse(localStorage.getItem('study-goals') || '[]');
      const newTasks: Task[] = roadmap.skills.map(skill => ({
        id: Date.now() + Math.random(), // Add randomness to avoid collision
        text: `Learn: ${skill.name}`,
        completed: false,
      }));
      
      const allTasks = [...newTasks.reverse(), ...existingTasks];
      localStorage.setItem('study-goals', JSON.stringify(allTasks));
      
      toast({
        title: "Success!",
        description: `${roadmap.skills.length} skills have been added to your Study Goals.`,
      });

    } catch (error) {
       toast({
        variant: "destructive",
        title: "Error",
        description: "Could not save skills to your study goals.",
      });
    }
  }


  return (
    <div className="space-y-8">
        <Card className="max-w-2xl mx-auto shadow-lg">
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><Briefcase /> Career Mapper</CardTitle>
                <CardDescription>Enter a job role to generate a learning roadmap.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="jobRole"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Job Role</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., Data Scientist" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            Generate Roadmap
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>

        {isLoading && (
            <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground mt-2">Building your roadmap...</p>
            </div>
        )}

        {roadmap && (
            <div className="mt-8 animate-in fade-in-50 duration-500">
                 <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold font-headline">Your Roadmap to Becoming a <span className="text-primary">{form.getValues('jobRole')}</span></h2>
                    <Button onClick={addSkillsToGoals} className="mt-4">
                        <ListPlus className="mr-2 h-4 w-4" />
                        Add All Skills to Study Goals
                    </Button>
                 </div>
                 
                 <div className="space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Essential Skills</CardTitle></CardHeader>
                        <CardContent>
                           <ul className="space-y-2">
                            {roadmap.skills.map((skill, index) => (
                                <li key={index} className="p-2 bg-secondary/30 rounded-md">{skill.name}: {skill.description}</li>
                            ))}
                           </ul>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader><CardTitle>Recommended Courses</CardTitle></CardHeader>
                        <CardContent>
                           <ul className="space-y-2">
                            {roadmap.courses.map((course, index) => (
                                <li key={index} className="p-2 bg-secondary/30 rounded-md">
                                    <Link href={course.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                                        {course.title}
                                    </Link> by {course.provider}
                                </li>
                            ))}
                           </ul>
                        </CardContent>
                    </Card>
                 </div>
            </div>
        )}
    </div>
  );
}
