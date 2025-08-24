
"use client";

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleSolveImageProblem } from '@/app/actions';
import type { SolveImageProblemOutput } from '@/ai/flows/solve-image-problem';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Wand, Upload, Check, Info, Mic, MicOff } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';


const FormSchema = z.object({
  prompt: z.string().optional(),
  image: z.any()
    .refine((files) => files?.length === 1, "Image is required.")
    .refine((files) => files?.[0]?.size <= 5000000, `Max file size is 5MB.`)
    .refine(
      (files) => ["image/jpeg", "image/png", "image/webp"].includes(files?.[0]?.type),
      "Only .jpg, .png, and .webp formats are supported."
    ),
});

const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});

export function ImageSolver() {
  const [result, setResult] = useState<SolveImageProblemOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { prompt: '' },
  });
  
  const watchedImage = form.watch("image");
  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();

  useEffect(() => {
    if (transcript) {
      form.setValue('prompt', transcript);
    }
  }, [transcript, form]);

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    setResult(null);

    const file = data.image[0];
    const photoDataUri = await toBase64(file);

    const response = await handleSolveImageProblem({ photoDataUri, prompt: data.prompt });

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
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      form.setValue("image", e.target.files);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <Card className="shadow-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2"><Wand className="text-primary"/>Image Problem Solver</CardTitle>
          <CardDescription>Upload an image of a problem and our AI will solve it for you.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Problem Image</FormLabel>
                    <FormControl>
                      <div 
                        className="relative flex justify-center items-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50"
                        onClick={() => fileInputRef.current?.click()}
                      >
                         <Input
                          type="file"
                          ref={fileInputRef}
                          className="hidden"
                          onChange={handleImageChange}
                          accept="image/png, image/jpeg, image/webp"
                        />
                        {preview ? (
                          <img src={preview} alt="Problem preview" className="h-full w-full object-contain rounded-lg" />
                        ) : (
                          <div className="text-center text-muted-foreground">
                            <Upload className="mx-auto h-12 w-12"/>
                            <p>Click to upload or drag and drop</p>
                            <p className="text-xs">PNG, JPG, WEBP up to 5MB</p>
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Prompt (Optional)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input placeholder="e.g., 'Explain it like I'm 10' or 'Focus on the algebra'" {...field} className="pr-12"/>
                          <Button 
                            type="button"
                            variant="ghost" 
                            size="icon" 
                            onClick={isListening ? stopListening : startListening}
                            className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                            >
                            {isListening ? <MicOff className="h-5 w-5 text-destructive" /> : <Mic className="h-5 w-5 text-muted-foreground" />}
                            <span className="sr-only">Add prompt by voice</span>
                          </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading || !watchedImage}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Solve Problem
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <div className="space-y-8">
        <Card className="shadow-2xl animate-in fade-in-50 duration-500">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><Sparkles className="text-accent" />AI Solution</CardTitle>
            <CardDescription>The solution from our AI tutor will appear here.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-48 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">Our AI is analyzing the problem...</p>
              </div>
            )}
            {result && !isLoading && (
              <div className="space-y-6">
                 <Alert>
                    <Check className="h-4 w-4" />
                    <AlertTitle className="font-headline">Final Answer</AlertTitle>
                    <AlertDescription className="text-lg font-semibold">
                      {result.answer}
                    </AlertDescription>
                  </Alert>

                <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                  <h3 className="font-headline text-lg">Step-by-step Solution</h3>
                  <ReactMarkdown>{result.solution}</ReactMarkdown>
                </div>
              </div>
            )}
            {!result && !isLoading && (
                 <div className="flex flex-col items-center justify-center h-48 text-center border-2 border-dashed rounded-lg p-4">
                    <Info className="h-8 w-8 text-muted-foreground mb-2"/>
                    <p className="text-muted-foreground">Waiting for problem submission...</p>
                 </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
