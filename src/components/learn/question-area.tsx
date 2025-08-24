
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleProvideFeedback } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Lightbulb, Loader2, ThumbsUp, XCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const mockQuestions = [
  {
    id: 1,
    subject: "Algebra",
    question: "If 3x - 7 = 5, what is the value of x?",
    correctAnswer: "4",
  },
  {
    id: 2,
    subject: "History",
    question: "In which year did the Titanic sink?",
    correctAnswer: "1912",
  },
  {
    id: 3,
    subject: "Science",
    question: "What is the chemical symbol for Gold?",
    correctAnswer: "Au",
  },
  {
    id: 4,
    subject: 'Geography',
    question: 'What is the capital of Japan?',
    correctAnswer: 'Tokyo',
  },
  {
    id: 5,
    subject: 'Literature',
    question: 'Who wrote "To Kill a Mockingbird"?',
    correctAnswer: 'Harper Lee',
  },
  {
    id: 6,
    subject: 'Art',
    question: 'Who painted the Mona Lisa?',
    correctAnswer: 'Leonardo da Vinci',
  },
  {
    id: 7,
    subject: 'Biology',
    question: 'What is the powerhouse of the cell?',
    correctAnswer: 'Mitochondria',
  },
  {
    id: 8,
    subject: 'Physics',
    question: 'What is the formula for calculating force?',
    correctAnswer: 'F=ma',
  },
  {
    id: 9,
    subject: 'Computer Science',
    question: 'What does HTML stand for?',
    correctAnswer: 'HyperText Markup Language',
  },
  {
    id: 10,
    subject: 'Mythology',
    question: 'Who is the Greek god of the sea?',
    correctAnswer: 'Poseidon',
  },
];

const FormSchema = z.object({
  answer: z.string().min(1, 'Please enter an answer.'),
});

export function QuestionArea() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'incorrect'; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const currentQuestion = mockQuestions[currentQuestionIndex];

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { answer: '' },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    setFeedback(null);
    const isCorrect = data.answer.trim().toLowerCase() === currentQuestion.correctAnswer.toLowerCase();
    
    const result = await handleProvideFeedback({
      question: currentQuestion.question,
      answer: data.answer,
      isCorrect: isCorrect,
      language: 'English',
    });
    
    if(result.success) {
        setFeedback({
            type: isCorrect ? 'correct' : 'incorrect',
            message: result.data.feedback,
        });
    } else {
        // Handle error case, maybe show a toast
        console.error(result.error);
    }
    
    setIsLoading(false);
  }
  
  function handleNextQuestion() {
    setFeedback(null);
    form.reset({ answer: '' });
    setCurrentQuestionIndex((prev) => (prev + 1) % mockQuestions.length);
  }

  return (
    <div className="space-y-6">
      <Progress value={(currentQuestionIndex + 1) / mockQuestions.length * 100} className="w-full" />
      <Card className="shadow-2xl">
        <CardHeader>
          <CardDescription className="font-semibold text-primary">{currentQuestion.subject}</CardDescription>
          <CardTitle className="text-2xl font-headline">{currentQuestion.question}</CardTitle>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent>
              <FormField
                control={form.control}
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
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
                {!feedback && (
                  <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Submit Answer
                  </Button>
                )}
                {feedback && (
                  <Button onClick={handleNextQuestion}>
                    Next Question
                  </Button>
                )}
            </CardFooter>
          </form>
        </Form>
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
  );
}
