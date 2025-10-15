
"use client";

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleSolveProblem } from '@/app/actions';
import type { SolveProblemOutput } from '@/ai/flows/solve-problem';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Camera, Upload, Trash2, Wand, Mic, MicOff } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from 'next/image';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const FormSchema = z.object({
  problemText: z.string().optional(),
  imageFile: z.instanceof(File).optional()
    .refine(file => !file || file.size <= MAX_FILE_SIZE, `Max image size is 4MB.`)
    .refine(
      file => !file || ACCEPTED_IMAGE_TYPES.includes(file.type),
      "Only .jpg, .jpeg, .png and .webp formats are supported."
    ),
});

export function Solver() {
  const [solution, setSolution] = useState<SolveProblemOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'text' | 'image'>('text');
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { problemText: '', imageFile: undefined },
  });

  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();
  
  useEffect(() => {
    if (transcript) {
      form.setValue('problemText', form.getValues('problemText') + ' ' + transcript);
    }
  }, [transcript, form]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('imageFile', file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  };

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    setSolution(null);
    let photoDataUri: string | undefined = undefined;

    if (mode === 'image' && data.imageFile) {
        try {
            photoDataUri = await fileToDataUri(data.imageFile);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Could not process image file." });
            setIsLoading(false);
            return;
        }
    }
    
    if (!data.problemText && !photoDataUri) {
        toast({ variant: "destructive", title: "Input Required", description: "Please provide a problem as text or an image." });
        setIsLoading(false);
        return;
    }

    const response = await handleSolveProblem({
      problemText: data.problemText,
      photoDataUri,
    });

    if (response.success) {
      setSolution(response.data);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: response.error,
      });
    }
    setIsLoading(false);
  }
  
  const clearImage = () => {
    setPreview(null);
    form.setValue('imageFile', undefined);
    if(fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-8">
      <Card className="max-w-2xl mx-auto shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2"><Wand/> Problem Solver</CardTitle>
          <CardDescription>Get step-by-step solutions by typing your problem or uploading a photo.</CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs value={mode} onValueChange={(value) => setMode(value as 'text' | 'image')} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="text">Text Problem</TabsTrigger>
                    <TabsTrigger value="image">Image Problem</TabsTrigger>
                </TabsList>
            </Tabs>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                {mode === 'text' ? (
                     <FormField
                        control={form.control}
                        name="problemText"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Problem Description</FormLabel>
                            <FormControl>
                                <div className="relative">
                                <Textarea placeholder="Type or paste your problem here..." {...field} className="min-h-[150px]"/>
                                 <Button 
                                    type="button"
                                    variant={isListening ? 'destructive' : 'outline'} 
                                    size="icon" 
                                    onClick={isListening ? stopListening : startListening} 
                                    className="absolute bottom-2 right-2"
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
                ) : (
                    <FormField
                        control={form.control}
                        name="imageFile"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Problem Image</FormLabel>
                            <FormControl>
                                {preview ? (
                                    <div className="relative group">
                                        <Image src={preview} alt="Problem preview" width={400} height={300} className="rounded-lg w-full object-contain border" />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button variant="destructive" size="icon" onClick={clearImage} type="button">
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div
                                        className="border-2 border-dashed border-muted-foreground/50 rounded-lg p-10 text-center cursor-pointer hover:bg-secondary/50"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <Camera className="mx-auto h-12 w-12 text-muted-foreground/80"/>
                                        <p className="mt-2 text-sm text-muted-foreground">Click to upload or drag and drop</p>
                                        <p className="text-xs text-muted-foreground/70">PNG, JPG, WEBP up to 4MB</p>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            className="hidden"
                                            accept={ACCEPTED_IMAGE_TYPES.join(',')}
                                            onChange={handleFileChange}
                                        />
                                    </div>
                                )}
                            </FormControl>
                             <FormMessage />
                        </FormItem>
                        )}
                    />
                )}
                
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Solve Problem
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && <div className="text-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}

      {solution && (
         <Card className="max-w-2xl mx-auto shadow-lg">
            <CardHeader>
                <CardTitle className="font-headline">Solution</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div>
                        <h3 className="font-semibold text-lg">Step-by-Step Solution</h3>
                        <div className="prose dark:prose-invert mt-2">
                            <ReactMarkdown>{solution.solution}</ReactMarkdown>
                        </div>
                    </div>
                     <div className="p-4 bg-green-100 dark:bg-green-900 rounded-lg">
                        <h3 className="font-semibold text-lg text-green-800 dark:text-green-200">Final Answer</h3>
                        <p className="text-xl font-bold mt-1 text-green-900 dark:text-green-100">{solution.answer}</p>
                    </div>
                </div>
            </CardContent>
         </Card>
      )}
    </div>
  );
}
