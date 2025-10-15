
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleGeneratePracticeQuestion, handleDynamicallyAdjustDifficulty } from '@/app/actions';
import type { GeneratePracticeQuestionOutput } from '@/ai/flows/generate-practice-question';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, GraduationCap, Check, X, Star, BarChart } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { usePerformance } from '@/hooks/use-performance';
import Link from 'next/link';

const FormSchema = z.object({
  subject: z.string().min(2, 'Subject must be at least 2 characters long.'),
});

type QuestionState = GeneratePracticeQuestionOutput & { userAnswer?: string; isCorrect?: boolean; startTime: number; timeTaken?: number; };

const SESSION_LENGTH = 10;

export function PracticeSession() {
  const [subject, setSubject] = useState('');
  const [questions, setQuestions] = useState<QuestionState[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { saveSession } = usePerformance();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { subject: '' },
  });

  const currentQuestion = questions[currentQuestionIndex];

  const startNewSession = async (data: z.infer<typeof FormSchema>) => {
    setIsLoading(true);
    setSubject(data.subject);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setIsSessionActive(false);

    const response = await handleGeneratePracticeQuestion({
      subject: data.subject,
      difficulty: 'easy',
    });

    if (response.success) {
      setQuestions([{ ...response.data, startTime: Date.now() }]);
      setIsSessionActive(true);
    } else {
      toast({ variant: "destructive", title: "Error", description: response.error });
    }
    setIsLoading(false);
  };
  
  const handleAnswerSubmit = async () => {
    if (!selectedOption || !currentQuestion) return;
    setIsSubmitting(true);
    const endTime = Date.now();
    const timeTaken = (endTime - currentQuestion.startTime) / 1000;
    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    
    // Update current question state
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex] = { ...currentQuestion, userAnswer: selectedOption, isCorrect, timeTaken };
    setQuestions(updatedQuestions);

    // After showing feedback, move to next question or end session
    setTimeout(async () => {
      setSelectedOption(undefined);
      setIsSubmitting(false);

      if (currentQuestionIndex < SESSION_LENGTH - 1) {
        // Generate next question
        const difficultyResponse = await handleDynamicallyAdjustDifficulty({
            currentDifficulty: currentQuestion.difficulty,
            wasCorrect: isCorrect,
            timeTaken,
        });

        if (difficultyResponse.success) {
            const nextQuestionResponse = await handleGeneratePracticeQuestion({
                subject,
                difficulty: difficultyResponse.data.nextDifficulty,
                previousPerformance: difficultyResponse.data.performanceSummary,
            });
            if (nextQuestionResponse.success) {
                setQuestions(prev => [...prev, { ...nextQuestionResponse.data, startTime: Date.now() }]);
                setCurrentQuestionIndex(prev => prev + 1);
            } else {
                 toast({ variant: "destructive", title: "Error", description: nextQuestionResponse.error });
            }
        } else {
            toast({ variant: "destructive", title: "Error", description: difficultyResponse.error });
        }
      } else {
        // End of session
        const score = updatedQuestions.filter(q => q.isCorrect).length / SESSION_LENGTH * 100;
        saveSession({ subject, score });
        setIsSessionActive(false);
      }

    }, 2000); // 2 second delay to show feedback
  };

  if (!isSessionActive && questions.length === SESSION_LENGTH) {
    // Session summary view
    const score = questions.filter(q => q.isCorrect).length;
    return (
        <Card className="w-full shadow-lg">
            <CardHeader className="text-center">
                <CardTitle className="font-headline text-3xl">Session Complete!</CardTitle>
                <CardDescription>Subject: {subject}</CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
                <p className="text-6xl font-bold text-primary">{score * 10}%</p>
                <p className="text-muted-foreground">You answered {score} out of {SESSION_LENGTH} questions correctly.</p>
                <div className="flex justify-center gap-4">
                    <Button onClick={() => startNewSession({ subject })}>
                        <Sparkles className="mr-2 h-4 w-4" /> Try Again
                    </Button>
                    <Button asChild variant="outline">
                        <Link href="/dashboard"><BarChart className="mr-2 h-4 w-4"/> View Progress</Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
  }

  if (!isSessionActive) {
    return (
      <Card className="max-w-md mx-auto shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2"><GraduationCap /> Practice Session</CardTitle>
          <CardDescription>Choose a subject to start a {SESSION_LENGTH}-question quiz.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(startNewSession)} className="space-y-4">
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Algebra, World History..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Start Session'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    );
  }

  if (isLoading || !currentQuestion) {
    return <div className="text-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }
  
  const getOptionClass = (option: string) => {
    if (!isSubmitting) return '';
    if (option === currentQuestion.correctAnswer) return 'bg-green-100 dark:bg-green-900 border-green-500';
    if (option === selectedOption) return 'bg-red-100 dark:bg-red-900 border-red-500';
    return '';
  }
  
  const getOptionIcon = (option: string) => {
    if (!isSubmitting) return null;
    if (option === currentQuestion.correctAnswer) return <Check className="h-5 w-5 text-green-500"/>;
    if (option === selectedOption) return <X className="h-5 w-5 text-red-500"/>;
    return null;
  }

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <div className="flex justify-between items-center">
            <CardTitle className="font-headline">{subject}</CardTitle>
            <div className="flex items-center gap-2">
                <Star className="text-yellow-400"/>
                <span className="font-semibold">{currentQuestion.difficulty}</span>
            </div>
        </div>
        <Progress value={(currentQuestionIndex + 1) / SESSION_LENGTH * 100} className="mt-2"/>
        <CardDescription>Question {currentQuestionIndex + 1} of {SESSION_LENGTH}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-lg font-semibold mb-6">{currentQuestion.question}</p>
        <RadioGroup
            value={selectedOption}
            onValueChange={setSelectedOption}
            disabled={isSubmitting}
        >
            {currentQuestion.options.map((option, index) => (
                <div key={index} className={`flex items-center space-x-3 rounded-lg border p-4 transition-all ${getOptionClass(option)}`}>
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">{option}</Label>
                    {getOptionIcon(option)}
                </div>
            ))}
        </RadioGroup>
      </CardContent>
      <CardFooter>
        <Button onClick={handleAnswerSubmit} className="w-full" disabled={!selectedOption || isSubmitting}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Submit Answer'}
        </Button>
      </CardFooter>
    </Card>
  );
}
