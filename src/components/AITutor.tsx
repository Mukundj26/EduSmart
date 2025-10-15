
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleGenerateLessonPlan } from '@/app/actions';
import type { GenerateLessonPlanOutput } from '@/ai/flows/generate-lesson-plan';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, BookOpen, Brain, Bot, FileText, CheckCircle, Youtube, Mic, MicOff, AlertTriangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

const FormSchema = z.object({
  topic: z.string().min(3, 'Topic must be at least 3 characters long.'),
});

type Video = {
  id: string;
  title: string;
  thumbnail: string;
};

export function AITutor() {
  const [lesson, setLesson] = useState<GenerateLessonPlanOutput | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { topic: '' },
  });
  
  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();

  useEffect(() => {
    if (transcript) {
      form.setValue('topic', transcript);
    }
  }, [transcript, form]);

  async function fetchVideos(topic: string) {
    setVideoError(null);
    try {
      const response = await fetch(`/api/youtube/search?q=${encodeURIComponent(topic)}`);
      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'YOUTUBE_API_KEY_MISSING') {
          setVideoError('A YouTube API key is required to search for videos. Please add it to your .env file.');
        } else {
          throw new Error(data.error || 'Failed to fetch videos');
        }
        return;
      }
      
      setVideos(data.videos || []);
      if (data.videos && data.videos.length > 0) {
        setActiveVideoId(data.videos[0].id);
      }
    } catch (error) {
      console.error("Video fetch error:", error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      setVideoError(errorMessage);
      toast({
        variant: "destructive",
        title: "Video Search Failed",
        description: "Could not fetch relevant YouTube videos.",
      });
    }
  }

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    setLesson(null);
    setVideos([]);
    setActiveVideoId(null);

    const response = await handleGenerateLessonPlan({ topic: data.topic });

    if (response.success) {
      setLesson(response.data);
      await fetchVideos(data.topic);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: response.error,
      });
    }

    setIsLoading(false);
  }

  return (
    <div className="space-y-8">
      <Card className="max-w-2xl mx-auto shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2"><Bot /> AI Tutor</CardTitle>
          <CardDescription>Enter any topic to generate a personalized lesson plan.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Topic</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input placeholder="e.g., Photosynthesis, The Cold War..." {...field} className="pr-10" />
                        <Button 
                          type="button"
                          variant="ghost" 
                          size="icon" 
                          onClick={isListening ? stopListening : startListening}
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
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
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Generate Lesson
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && <div className="text-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}

      {lesson && (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-3xl font-bold font-headline text-primary">{form.getValues('topic')}</h2>
            
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen/> Introduction</CardTitle></CardHeader>
              <CardContent><ReactMarkdown className="prose dark:prose-invert">{lesson.introduction}</ReactMarkdown></CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Brain/> Key Concepts</CardTitle></CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {lesson.keyConcepts.map((item, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                      <AccordionTrigger>{item.concept}</AccordionTrigger>
                      <AccordionContent><ReactMarkdown className="prose dark:prose-invert">{item.explanation}</ReactMarkdown></AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><FileText/> Example Problem</CardTitle></CardHeader>
              <CardContent>
                <ReactMarkdown className="prose dark:prose-invert font-semibold">{lesson.exampleProblem.problem}</ReactMarkdown>
                <div className="mt-4 p-4 bg-secondary/50 rounded-lg">
                  <p className="font-semibold mb-2">Solution:</p>
                  <ReactMarkdown className="prose dark:prose-invert">{lesson.exampleProblem.solution}</ReactMarkdown>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><CheckCircle/> Practice Problems</CardTitle></CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {lesson.practiceProblems.map((item, index) => (
                    <AccordionItem value={`practice-${index}`} key={index}>
                      <AccordionTrigger>{item.problem}</AccordionTrigger>
                      <AccordionContent>
                        <p className="font-semibold text-primary">Answer: {item.answer}</p>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </div>
          
          <div className="lg:col-span-1 space-y-4">
             <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Youtube/> Video Tutorials</CardTitle></CardHeader>
                <CardContent>
                    {videoError ? (
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Video Search Unavailable</AlertTitle>
                        <AlertDescription>{videoError}</AlertDescription>
                      </Alert>
                    ) : activeVideoId ? (
                        <div className="aspect-video rounded-lg overflow-hidden mb-4">
                            <iframe
                                width="100%"
                                height="100%"
                                src={`https://www.youtube.com/embed/${activeVideoId}`}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            ></iframe>
                        </div>
                    ) : null}
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                        {videos.map(video => (
                            <button key={video.id} onClick={() => setActiveVideoId(video.id)} className={`w-full text-left p-2 rounded-md flex items-center gap-3 ${activeVideoId === video.id ? 'bg-primary/10' : 'hover:bg-secondary/50'}`}>
                                <img src={video.thumbnail} alt={video.title} className="w-24 h-16 object-cover rounded-md" />
                                <p className="text-sm font-medium flex-1">{video.title}</p>
                            </button>
                        ))}
                    </div>
                </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
