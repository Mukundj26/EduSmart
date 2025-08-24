"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleGenerateQuestion, handleProvideFeedback } from '@/app/actions';
import type { GenerateQuestionOutput } from '@/ai/flows/generate-question';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Sparkles, BrainCircuit, Lightbulb, ThumbsUp, XCircle } from 'lucide-react';

const TopicFormSchema = z.object({
  topic: z.string().min(3, 'Topic must be at least 3 characters long.'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
});

const AnswerFormSchema = z.object({
  answer: z.string().min(1, 'Please enter an answer.'),
});

type QuestionState = GenerateQuestionOutput & { topic: string, difficulty: 'easy' | 'medium' | 'hard' };

export function PersonalizedTutor() {
  const [question, setQuestion] = useState<QuestionState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'incorrect'; message: string } | null>(null);
  const { toast } = useToast();

  const topicForm = useForm<z.infer<typeof TopicFormSchema>>({
    resolver: zodResolver(TopicFormSchema),
    defaultValues: { topic: '', difficulty: 'easy' },
  });

  const answerForm = useForm<z.infer<typeof AnswerFormSchema>>({
    resolver: zodResolver(AnswerFormSchema),
    defaultValues: { answer: '' },
  });

  async function onTopicSubmit(data: z.infer<typeof TopicFormSchema>) {
    setIsLoading(true);
    setQuestion(null);
    setFeedback(null);
    answerForm.reset();

    const response = await handleGenerateQuestion(data);

    if (response.success) {
      setQuestion({ ...response.data, topic: data.topic, difficulty: data.difficulty });
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: response.error,
      });
    }

    setIsLoading(false);
  }

  async function onAnswerSubmit(data: z.infer<typeof AnswerFormSchema>) {
    if (!question) return;
    setIsLoading(true);
    setFeedback(null);
    
    const isCorrect = data.answer.trim().toLowerCase() === question.answer.toLowerCase();
    
    const result = await handleProvideFeedback({
      question: question.question,
      answer: data.answer,
      isCorrect: isCorrect,
    });
    
    if(result.success) {
        setFeedback({
            type: isCorrect ? 'correct' : 'incorrect',
            message: result.data.feedback,
        });
    } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.error,
        });
    }
    
    setIsLoading(false);
  }

  function handleNextQuestion() {
    if (!question) return;
    onTopicSubmit({ topic: question.topic, difficulty: question.difficulty });
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <Card className="shadow-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2"><BrainCircuit className="text-primary"/>Personalized Tutor</CardTitle>
          <CardDescription>Choose a topic and difficulty to get a personalized question from our AI tutor.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...topicForm}>
            <form onSubmit={topicForm.handleSubmit(onTopicSubmit)} className="space-y-6">
              <FormField
                control={topicForm.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Topic</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Photosynthesis, World War II, React hooks" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={topicForm.control}
                name="difficulty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Difficulty</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a difficulty" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Question
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <div className="space-y-8">
        <Card className="shadow-2xl animate-in fade-in-50 duration-500 min-h-[300px]">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><Sparkles className="text-accent" />Your Question</CardTitle>
            <CardDescription>The AI-generated question will appear below.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && !question && (
              <div className="flex flex-col items-center justify-center h-48 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">Generating your question...</p>
              </div>
            )}
            {question && (
              <div className="space-y-4">
                <p className="font-semibold text-lg">{question.question}</p>
                 <Form {...answerForm}>
                  <form onSubmit={answerForm.handleSubmit(onAnswerSubmit)} className="space-y-4">
                    <FormField
                      control={answerForm.control}
                      name="answer"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="sr-only">Your Answer</FormLabel>
                          <FormControl>
                            <Input placeholder="Type your answer here..." {...field} disabled={isLoading || !!feedback} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <CardFooter className="p-0 flex justify-end gap-2">
                        {!feedback && (
                          <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Submit Answer
                          </Button>
                        )}
                        {feedback && (
                          <Button onClick={handleNextQuestion} disabled={isLoading}>
                             {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Next Question
                          </Button>
                        )}
                    </CardFooter>
                  </form>
                </Form>
              </div>
            )}
            {!question && !isLoading && (
                 <div className="flex flex-col items-center justify-center h-48 text-center border-2 border-dashed rounded-lg p-4">
                    <p className="text-muted-foreground">Choose a topic to begin!</p>
                 </div>
            )}
          </CardContent>
        </Card>
         {feedback && (
            <Alert variant={feedback.type === 'correct' ? 'default' : 'destructive'} className="shadow-lg animate-in fade-in-50">
                {feedback.type === 'correct' ? <ThumbsUp className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              <AlertTitle className="font-headline flex items-center gap-2">
                <Lightbulb className="h-5 w-5"/>
                Instant Feedback
              </AlertTitle>
              <AlertDescription className="prose prose-sm dark:prose-invert">
                {feedback.message}
              </AlertDescription>
            </Alert>
          )}
      </div>
    </div>
  );
}
