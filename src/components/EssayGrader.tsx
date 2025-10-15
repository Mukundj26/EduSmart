
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleGradeEssay } from '@/app/actions';
import type { GradeEssayOutput } from '@/ai/flows/grade-essay';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, ThumbsUp, ThumbsDown, BookCheck, ClipboardCopy, Mic, MicOff } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import ReactMarkdown from 'react-markdown';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';

const FormSchema = z.object({
  essay: z.string().min(50, 'Essay must be at least 50 characters long.'),
});

export function EssayGrader() {
  const [result, setResult] = useState<GradeEssayOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { essay: '' },
  });

  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition({continuous: true});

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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied!', description: 'The enhanced essay has been copied to your clipboard.' });
  };

  return (
    <div className="space-y-8">
      <Card className="max-w-4xl mx-auto shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline">AI Essay Grader</CardTitle>
          <CardDescription>Paste your essay below to receive a score, feedback, and an enhanced version.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="essay"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Essay</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <Textarea
                                placeholder="Paste your essay here..."
                                className="min-h-[250px] text-base"
                                {...field}
                            />
                             <Button 
                                type="button"
                                variant={isListening ? 'destructive' : 'outline'} 
                                size="icon" 
                                onClick={isListening ? stopListening : startListening} 
                                className="absolute bottom-3 right-3"
                                >
                                {isListening ? <MicOff /> : <Mic />}
                                <span className="sr-only">{isListening ? 'Stop dictating' : 'Start dictating'}</span>
                            </Button>
                        </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Grade My Essay
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && <div className="text-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}

      {result && (
        <div className="space-y-8 max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Your Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center space-y-2">
                <p className="text-muted-foreground">Overall Score</p>
                <p className={`text-6xl font-bold ${result.score > 70 ? 'text-green-500' : 'text-orange-500'}`}>{result.score}</p>
                <Progress value={result.score} className="w-full" />
              </div>
              <div>
                <p className="font-semibold">Summary:</p>
                <p className="text-muted-foreground">{result.feedbackSummary}</p>
              </div>
            </CardContent>
          </Card>
          
          <div className="grid md:grid-cols-2 gap-8">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><ThumbsUp/> Strengths</CardTitle></CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-1">
                  {result.strengths.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><ThumbsDown/> Areas for Improvement</CardTitle></CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-1">
                  {result.improvements.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2"><BookCheck/> Enhanced Version</CardTitle>
                    <Button variant="ghost" size="icon" onClick={() => copyToClipboard(result.enhancedVersion)}>
                        <ClipboardCopy />
                    </Button>
                </div>
                <CardDescription>Here's an improved version of your essay crafted by AI.</CardDescription>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none p-4 bg-secondary/30 rounded-lg">
              <ReactMarkdown>{result.enhancedVersion}</ReactMarkdown>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
