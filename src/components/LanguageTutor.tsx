
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleLanguageTutor } from '@/app/actions';
import type { LanguageTutorOutput } from '@/ai/flows/language-tutor';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Languages, ArrowRight, BookCheck, Mic, MicOff } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';

const FormSchema = z.object({
  text: z.string().min(1, 'Please enter some text.'),
  sourceLanguage: z.string().optional(),
  targetLanguage: z.string().optional(),
});

const languages = [
  { value: 'English', label: 'English' },
  { value: 'Marathi', label: 'Marathi' },
  { value: 'Hindi', label: 'Hindi' },
  { value: 'Spanish', label: 'Spanish' },
  { value: 'French', label: 'French' },
];

export function LanguageTutor() {
    const [result, setResult] = useState<LanguageTutorOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [mode, setMode] = useState<'translate' | 'correct'>('translate');
    const { toast } = useToast();

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: { text: '', sourceLanguage: 'English', targetLanguage: 'Marathi' },
    });

    const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();

    useEffect(() => {
        if (transcript) {
        form.setValue('text', form.getValues('text') + ' ' + transcript);
        }
    }, [transcript, form]);

    async function onSubmit(data: z.infer<typeof FormSchema>) {
        setIsLoading(true);
        setResult(null);

        const response = await handleLanguageTutor({
            task: mode,
            text: data.text,
            sourceLanguage: data.sourceLanguage,
            targetLanguage: data.targetLanguage,
        });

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
        <div className="space-y-8">
            <Card className="max-w-2xl mx-auto shadow-lg">
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2"><Languages /> Language Tutor</CardTitle>
                    <CardDescription>Translate text or get grammar corrections from our AI tutor.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs value={mode} onValueChange={(value) => setMode(value as 'translate' | 'correct')} className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="translate">Translate</TabsTrigger>
                            <TabsTrigger value="correct">Correct Grammar</TabsTrigger>
                        </TabsList>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                                <FormField
                                    control={form.control}
                                    name="text"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Your Text</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                <Textarea placeholder="Enter text here..." {...field} className="min-h-[120px]"/>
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
                                
                                {mode === 'translate' && (
                                    <div className="flex items-center gap-2">
                                        <FormField
                                            control={form.control}
                                            name="sourceLanguage"
                                            render={({ field }) => (
                                                <FormItem className="flex-1">
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                    <SelectTrigger><SelectValue placeholder="From" /></SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                    {languages.map(lang => <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>)}
                                                    </SelectContent>
                                                </Select>
                                                </FormItem>
                                            )}
                                        />
                                        <ArrowRight className="text-muted-foreground"/>
                                        <FormField
                                            control={form.control}
                                            name="targetLanguage"
                                            render={({ field }) => (
                                                <FormItem className="flex-1">
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                    <SelectTrigger><SelectValue placeholder="To" /></SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                    {languages.map(lang => <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>)}
                                                    </SelectContent>
                                                </Select>
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                )}

                                <Button type="submit" className="w-full" disabled={isLoading}>
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                    {mode === 'translate' ? 'Translate' : 'Correct Text'}
                                </Button>
                            </form>
                        </Form>
                    </Tabs>
                </CardContent>
            </Card>

            {isLoading && <div className="text-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}

            {result && (
                 <Card className="max-w-2xl mx-auto shadow-lg">
                     <CardHeader>
                        <CardTitle className="font-headline">Result</CardTitle>
                     </CardHeader>
                     <CardContent>
                        <p className="text-lg p-4 bg-secondary rounded-md">{result.result}</p>
                        {result.explanation && (
                            <div className="mt-4">
                                <h3 className="font-semibold flex items-center gap-2"><BookCheck/> Explanation</h3>
                                <p className="text-muted-foreground mt-1">{result.explanation}</p>
                            </div>
                        )}
                     </CardContent>
                 </Card>
            )}
        </div>
    );
}
