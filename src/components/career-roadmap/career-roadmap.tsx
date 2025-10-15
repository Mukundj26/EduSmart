
"use client";

import { useState, useEffect } from 'react';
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
import { Loader2, Map, Briefcase, Sparkles, School, Info, ListPlus, Mic, MicOff, BookCopy, Code, Brain } from 'lucide-react';
import Link from 'next/link';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';

type Task = {
  id: number;
  text: string;
  completed: boolean;
};

const FormSchema = z.object({
  jobRole: z.string().min(3, 'Job role must be at least 3 characters long.'),
});

const popularRoles = [
    "Full-Stack Developer",
    "Data Scientist",
    "UI/UX Designer",
    "Digital Marketer",
    "Product Manager",
    "Cybersecurity Analyst",
];

const skillIcons = [BookCopy, Code, Brain, School, Sparkles];

export function CareerRoadmap() {
  const [roadmap, setRoadmap] = useState<GenerateCareerRoadmapOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { jobRole: '' },
  });

  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();

  useEffect(() => {
    if (transcript) {
      form.setValue('jobRole', transcript);
    }
  }, [transcript, form]);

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

  const handlePopularRoleClick = (role: string) => {
    form.setValue('jobRole', role);
    onSubmit({ jobRole: role });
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
        <div className="text-center p-8 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10">
            <Map className="w-12 h-12 text-primary mx-auto mb-4"/>
            <h1 className="text-4xl font-bold font-headline tracking-tight text-primary">
                AI-Powered Career Roadmap
            </h1>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-lg">
                Enter your desired job role, and our AI will generate a personalized step-by-step guide to help you achieve your career goals.
            </p>
        </div>

        <Card className="max-w-2xl mx-auto shadow-2xl">
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><Briefcase /> What's Your Dream Job?</CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="jobRole"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel className="sr-only">Job Role</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <Input placeholder="e.g., Software Engineer, Graphic Designer..." {...field} className="pr-12 h-12 text-lg"/>
                                     <Button 
                                      type="button"
                                      variant="ghost" 
                                      size="icon" 
                                      onClick={isListening ? stopListening : startListening} 
                                      className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                                      >
                                      {isListening ? <MicOff className="h-5 w-5 text-destructive" /> : <Mic className="h-5 w-5 text-muted-foreground" />}
                                      <span className="sr-only">Search by voice</span>
                                    </Button>
                                  </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button type="submit" size="lg" className="w-full text-lg" disabled={isLoading}>
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            Generate My Roadmap
                        </Button>
                    </form>
                </Form>
                 <div className="mt-6 text-center">
                    <p className="text-sm text-muted-foreground mb-3">Or, select a popular role:</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                        {popularRoles.map(role => (
                            <Button key={role} variant="outline" size="sm" onClick={() => handlePopularRoleClick(role)} disabled={isLoading}>
                                {role}
                            </Button>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>

        {isLoading && (
            <div className="flex flex-col items-center justify-center text-center space-y-4 pt-10">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground text-lg">Building your personalized roadmap...</p>
                <p className="text-sm text-muted-foreground">This may take a moment. Great careers aren't built in a day!</p>
            </div>
        )}

        {roadmap && (
            <div className="mt-8 animate-in fade-in-50 duration-500">
                 <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold font-headline">Your Roadmap to Becoming a <span className="text-primary">{form.getValues('jobRole')}</span></h2>
                    <Button onClick={addSkillsToGoals} className="mt-4" size="lg">
                        <ListPlus className="mr-2 h-5 w-5" />
                        Add All Skills to My Study Goals
                    </Button>
                 </div>
                 <div className="relative pl-8 before:absolute before:inset-y-0 before:left-3 before:w-1 before:bg-primary/20">
                    <div className="space-y-10">
                        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 ml-8">
                          <CardHeader>
                              <CardTitle className="font-headline text-2xl flex items-center gap-3">
                                  <div className="p-2 bg-accent/20 rounded-lg">
                                    <Sparkles className="w-6 h-6 text-accent" />
                                  </div>
                                  Essential Skills
                              </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <ul className="grid md:grid-cols-2 gap-4">
                                {roadmap.skills.map((skill, index) => {
                                    const Icon = skillIcons[index % skillIcons.length];
                                    return (
                                    <li key={index} className="p-4 bg-background rounded-lg border">
                                        <h4 className="font-semibold flex items-center gap-2 mb-1"><Icon className="w-4 h-4 text-primary"/>{skill.name}</h4>
                                        <p className="text-sm text-muted-foreground">{skill.description}</p>
                                    </li>
                                    )
                                })}
                            </ul>
                          </CardContent>
                      </Card>
                      <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 ml-8">
                          <CardHeader>
                              <CardTitle className="font-headline text-2xl flex items-center gap-3">
                                  <div className="p-2 bg-accent/20 rounded-lg">
                                    <School className="w-6 h-6 text-accent" />
                                  </div>
                                  Recommended Courses
                              </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                              <p className="text-muted-foreground leading-relaxed">Here are some real online courses to get you started.</p>
                               <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                                  {roadmap.courses.map((course, index) => (
                                    <Link key={index} href={course.url} target="_blank" rel="noopener noreferrer" className="block p-4 rounded-lg border bg-background hover:bg-secondary/50 transition-colors">
                                        <h4 className="font-semibold text-primary">{course.title}</h4>
                                        <p className="text-sm text-muted-foreground">{course.provider}</p>
                                    </Link>
                                  ))}
                               </div>
                          </CardContent>
                      </Card>
                    </div>
                 </div>
            </div>
        )}
        
        {!isLoading && !roadmap && (
            <div className="text-center text-muted-foreground py-16">
                <Info className="mx-auto h-16 w-16 text-muted-foreground/30 mb-6" />
                <p className="text-xl font-semibold">Your roadmap awaits!</p>
                <p className="mt-1">Enter a job role above to get started on your professional journey.</p>
            </div>
        )}
    </div>
  );
}
