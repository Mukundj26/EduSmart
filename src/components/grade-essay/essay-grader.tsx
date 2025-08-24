
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleGradeEssay } from '@/app/actions';
import type { GradeEssayOutput } from '@/ai/flows/grade-essay';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Loader2, Sparkles, Star, MessageSquareQuote, Mic, MicOff } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';

const FormSchema = z.object({
  essay: z.string().min(50, 'Essay must be at least 50 characters long.'),
});

export function EssayGrader() {
  const [result, setResult] = useState<GradeEssayOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition({ continuous: true });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { essay: '' },
  });

  useEffect(() => {
    if (transcript) {
      form.setValue('essay', form.getValues('essay') + ' ' + transcript);
    }
  }, [transcript, form]);


  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    setResult(null);

    const response = await handleGradeEssay({ essay: data.essay });

    if (response.success) {
      setResult(response.data);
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
    <div className="grid lg:grid-cols-2 gap-8">
      <Card className="shadow-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">AI Essay Grader</CardTitle>
          <CardDescription>Submit your essay or short answer below for an instant evaluation.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="essay"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-center">
                      <FormLabel>Your Essay</FormLabel>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm" 
                        onClick={isListening ? stopListening : startListening}
                        disabled={isLoading}
                      >
                          {isListening ? <MicOff className="mr-2 h-4 w-4 text-destructive" /> : <Mic className="mr-2 h-4 w-4" />}
                          {isListening ? 'Stop Dictating' : 'Dictate Essay'}
                      </Button>
                    </div>
                    <FormControl>
                      <Textarea
                        placeholder="Paste or write your essay here... or use the dictate button!"
                        className="min-h-[300px] resize-y"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Grade My Essay
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <div className="space-y-8">
        <Card className="shadow-2xl animate-in fade-in-50 duration-500">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><Sparkles className="text-accent" />Grading Results</CardTitle>
            <CardDescription>Your score and feedback will appear here once you submit your essay.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-48 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">Our AI is carefully reading your work...</p>
              </div>
            )}
            {result && !isLoading && (
              <div className="space-y-6">
                <div className="text-center">
                    <p className="text-muted-foreground text-sm">Overall Score</p>
                    <p className="text-6xl font-bold text-primary">{result.score}</p>
                    <Progress value={result.score} className="mt-2 h-2" />
                </div>
                
                <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
                  <AccordionItem value="item-1">
                    <AccordionTrigger className="font-semibold text-lg"><MessageSquareQuote className="mr-2"/>Constructive Feedback</AccordionTrigger>
                    <AccordionContent>
                      <p className="prose prose-sm dark:prose-invert whitespace-pre-wrap">{result.feedback}</p>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            )}
            {!result && !isLoading && (
                 <div className="flex flex-col items-center justify-center h-48 text-center border-2 border-dashed rounded-lg p-4">
                    <p className="text-muted-foreground">Waiting for submission...</p>
                 </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
