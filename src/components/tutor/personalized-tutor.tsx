
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleGenerateQuestion, handleProvideFeedback, handleGenerateLearningContent, handleFindYoutubeVideo } from '@/app/actions';
import type { GenerateQuestionOutput } from '@/ai/flows/generate-question';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Sparkles, BrainCircuit, Lightbulb, ThumbsUp, XCircle, BookOpen, Video, RefreshCw, Mic, MicOff } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';

const TopicFormSchema = z.object({
  topic: z.string().min(3, 'Topic must be at least 3 characters long.'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  language: z.string().min(2, 'Please select a language.'),
});

const AnswerFormSchema = z.object({
  answer: z.string().min(1, 'Please enter an answer.'),
});

type QuestionState = GenerateQuestionOutput & { topic: string; difficulty: 'easy' | 'medium' | 'hard'; language: string; };
type LearningContentState = { notes: string };
type VideoState = { videoId: string | null };

export function PersonalizedTutor() {
  const [learningContent, setLearningContent] = useState<LearningContentState | null>(null);
  const [video, setVideo] = useState<VideoState | null>(null);
  const [seenVideoIds, setSeenVideoIds] = useState<string[]>([]);
  const [question, setQuestion] = useState<QuestionState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [currentStep, setCurrentStep] = useState<'topic' | 'content' | 'question'>('topic');
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'incorrect'; message: string } | null>(null);
  const { toast } = useToast();

  const topicForm = useForm<z.infer<typeof TopicFormSchema>>({
    resolver: zodResolver(TopicFormSchema),
    defaultValues: { topic: '', difficulty: 'easy', language: 'English' },
  });

  const answerForm = useForm<z.infer<typeof AnswerFormSchema>>({
    resolver: zodResolver(AnswerFormSchema),
    defaultValues: { answer: '' },
  });

  const { transcript: topicTranscript, isListening: isListeningTopic, startListening: startListeningTopic, stopListening: stopListeningTopic } = useSpeechRecognition();
  const { transcript: answerTranscript, isListening: isListeningAnswer, startListening: startListeningAnswer, stopListening: stopListeningAnswer } = useSpeechRecognition();

  useEffect(() => {
    if (topicTranscript) {
      topicForm.setValue('topic', topicTranscript);
    }
  }, [topicTranscript, topicForm]);
  
  useEffect(() => {
    if (answerTranscript) {
      answerForm.setValue('answer', answerTranscript);
    }
  }, [answerTranscript, answerForm]);

  async function onTopicSubmit(data: z.infer<typeof TopicFormSchema>) {
    setIsLoading(true);
    setLearningContent(null);
    setQuestion(null);
    setFeedback(null);
    setVideo(null);
    setSeenVideoIds([]);
    answerForm.reset();

    const response = await handleGenerateLearningContent(data);

    if (response.success) {
      setLearningContent(response.data);
      setCurrentStep('content');
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: response.error,
      });
    }

    setIsLoading(false);
  }
  
  async function onGenerateQuestion() {
    const topicData = topicForm.getValues();
    setIsLoading(true);
    setQuestion(null);
    setFeedback(null);
    answerForm.reset();

    const response = await handleGenerateQuestion(topicData);
    if (response.success) {
      setQuestion({ ...response.data, ...topicData });
      setCurrentStep('question');
    } else {
       toast({
        variant: "destructive",
        title: "Error",
        description: response.error,
      });
    }
    setIsLoading(false);
  }

  async function onFindVideo(isRefreshing = false) {
    const topicData = topicForm.getValues();
    setIsGeneratingVideo(true);
    if (!isRefreshing) {
        setVideo(null);
    }

    const response = await handleFindYoutubeVideo({ topic: topicData.topic, excludeIds: seenVideoIds });
    if (response.success) {
      if (response.data.videoId) {
        setVideo(response.data);
        setSeenVideoIds(prev => [...prev, response.data.videoId!]);
      } else {
        setVideo({ videoId: '' }); // Explicitly set to empty to show message
      }
    } else {
      toast({
        variant: "destructive",
        title: "Error Finding Video",
        description: response.error,
      });
    }
    setIsGeneratingVideo(false);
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
      language: question.language,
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

  function handleTryAnotherTopic() {
    setCurrentStep('topic');
    setLearningContent(null);
    setQuestion(null);
    setFeedback(null);
    setVideo(null);
    setSeenVideoIds([]);
    topicForm.reset({ topic: '', difficulty: 'easy', language: 'English' });
    answerForm.reset();
  }

  function handleNextQuestion() {
    if (!question) return;
    onGenerateQuestion();
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <Card className="shadow-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2"><BrainCircuit className="text-primary"/>Personalized Tutor</CardTitle>
          <CardDescription>Choose a topic, difficulty, and language to get personalized learning materials from our AI tutor.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...topicForm}>
            <form onSubmit={topicForm.handleSubmit(onTopicSubmit)} className="space-y-6">
              <fieldset disabled={isLoading || currentStep !== 'topic'} className="space-y-4">
                <FormField
                  control={topicForm.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input placeholder="e.g., Photosynthesis, World War II..." {...field} className="pr-12"/>
                           <Button 
                              type="button"
                              variant="ghost" 
                              size="icon" 
                              onClick={isListeningTopic ? stopListeningTopic : startListeningTopic}
                              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                            >
                            {isListeningTopic ? <MicOff className="h-5 w-5 text-destructive" /> : <Mic className="h-5 w-5 text-muted-foreground" />}
                            <span className="sr-only">Enter topic by voice</span>
                          </Button>
                        </div>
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
                <FormField
                  control={topicForm.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Language</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a language" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="English">English</SelectItem>
                          <SelectItem value="Spanish">Spanish</SelectItem>
                          <SelectItem value="French">French</SelectItem>
                          <SelectItem value="German">German</SelectItem>
                          <SelectItem value="Mandarin">Mandarin</SelectItem>
                          <SelectItem value="Hindi">Hindi</SelectItem>
                          <SelectItem value="Marathi">Marathi</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </fieldset>
              {currentStep === 'topic' && (
                <Button type="submit" className="w-full mt-6" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Get Study Notes
                </Button>
              )}
            </form>
          </Form>
           {currentStep !== 'topic' && (
              <Button onClick={handleTryAnotherTopic} variant="outline" className="w-full mt-4">Try Another Topic</Button>
            )}
        </CardContent>
      </Card>

      <div className="space-y-8">
        {isLoading && !learningContent && (
            <Card className="shadow-2xl animate-in fade-in-50 duration-500 min-h-[300px]">
                 <CardContent className="pt-6">
                    <div className="flex flex-col items-center justify-center h-48 space-y-4">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        <p className="text-muted-foreground">Generating your study materials...</p>
                    </div>
                 </CardContent>
            </Card>
        )}

        {learningContent && (
            <Card className="shadow-2xl animate-in fade-in-50 duration-500">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl flex items-center gap-2"><BookOpen className="text-accent"/>Study Notes: {topicForm.getValues('topic')}</CardTitle>
                    <CardDescription>Read through these notes, then test your knowledge or watch a video.</CardDescription>
                </CardHeader>
                <CardContent className="prose prose-sm dark:prose-invert max-w-none">
                   <ReactMarkdown>{learningContent.notes}</ReactMarkdown>
                </CardContent>
                <CardFooter className="flex flex-col sm:flex-row gap-2">
                    <Button onClick={() => onFindVideo(false)} className="w-full" disabled={isGeneratingVideo}>
                         {isGeneratingVideo && !video ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Video className="mr-2 h-4 w-4"/>}
                         {isGeneratingVideo && !video ? 'Finding Video...' : 'Watch a Video Explanation'}
                    </Button>
                    {currentStep === 'content' && (
                        <Button onClick={onGenerateQuestion} className="w-full" disabled={isLoading}>
                             {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                             I'm Ready, Give Me a Question!
                        </Button>
                    )}
                </CardFooter>
            </Card>
        )}
        
        {isGeneratingVideo && !video && (
          <Card className="shadow-2xl animate-in fade-in-50 duration-500">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center h-48 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">Finding a relevant video... This may take a moment.</p>
              </div>
            </CardContent>
          </Card>
        )}

        {video && video.videoId && (
            <Card className="shadow-2xl animate-in fade-in-50 duration-500">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="font-headline text-xl flex items-center gap-2"><Video className="text-accent"/>Video Explanation</CardTitle>
                    <Button variant="outline" size="sm" onClick={() => onFindVideo(true)} disabled={isGeneratingVideo}>
                        {isGeneratingVideo ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                        Find Another
                    </Button>
                </CardHeader>
                <CardContent>
                    <iframe
                        className="w-full aspect-video rounded-lg"
                        src={`https://www.youtube.com/embed/${video.videoId}`}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                </CardContent>
            </Card>
        )}
        
        {video && video.videoId === '' && (
             <Card className="shadow-2xl animate-in fade-in-50 duration-500">
                <CardHeader  className="flex flex-row items-center justify-between">
                    <CardTitle className="font-headline text-xl flex items-center gap-2"><Video className="text-accent"/>Video Explanation</CardTitle>
                    <Button variant="outline" size="sm" onClick={() => onFindVideo(true)} disabled={isGeneratingVideo}>
                        {isGeneratingVideo ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                        Try Again
                    </Button>
                </CardHeader>
                <CardContent>
                  <p>Sorry, I couldn't find a relevant YouTube video for this topic. Please try another topic or click 'Try Again'.</p>
                </CardContent>
            </Card>
        )}

        {isLoading && currentStep === 'content' && (
            <Card className="shadow-2xl animate-in fade-in-50 duration-500 min-h-[100px]">
                 <CardContent className="pt-6">
                    <div className="flex flex-col items-center justify-center h-24 space-y-4">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-muted-foreground">Generating your question...</p>
                    </div>
                 </CardContent>
            </Card>
        )}

        {question && currentStep === 'question' && (
           <Card className="shadow-2xl animate-in fade-in-50 duration-500">
              <CardHeader>
                <CardTitle className="font-headline text-xl flex items-center gap-2"><Sparkles className="text-accent" />Your Question</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-semibold text-lg">{question.question}</p>
                 <Form {...answerForm}>
                  <form onSubmit={answerForm.handleSubmit(onAnswerSubmit)} className="space-y-4 mt-4">
                    <FormField
                      control={answerForm.control}
                      name="answer"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="sr-only">Your Answer</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input placeholder="Type your answer here..." {...field} disabled={isLoading || !!feedback} className="pr-12"/>
                              <Button 
                                type="button"
                                variant="ghost" 
                                size="icon" 
                                onClick={isListeningAnswer ? stopListeningAnswer : startListeningAnswer}
                                className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                                disabled={isLoading || !!feedback}
                              >
                                {isListeningAnswer ? <MicOff className="h-5 w-5 text-destructive" /> : <Mic className="h-5 w-5 text-muted-foreground" />}
                                <span className="sr-only">Enter answer by voice</span>
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <CardFooter className="p-0 pt-2 flex justify-end gap-2">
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
              </CardContent>
            </Card>
        )}
        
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
