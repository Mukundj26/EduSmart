
"use client";

import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';

type SpeechRecognitionOptions = {
    continuous?: boolean;
    lang?: string;
};

export function useSpeechRecognition(options: SpeechRecognitionOptions = {}) {
    const [transcript, setTranscript] = useState('');
    const [isListening, setIsListening] = useState(false);
    const { toast } = useToast();
    
    const recognitionRef = useRef<SpeechRecognition | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            const recognition = recognitionRef.current;

            recognition.continuous = options.continuous || false;
            recognition.lang = options.lang || 'en-US';
            recognition.interimResults = false;

            recognition.onresult = (event: SpeechRecognitionEvent) => {
                let finalTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    }
                }
                setTranscript(finalTranscript);
                setIsListening(false);
            };

            recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
                console.error("Speech recognition error", event.error);
                let errorMessage = "Could not recognize speech. Please try again.";
                if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                    errorMessage = "Microphone access denied. Please allow microphone access in your browser settings.";
                }
                toast({
                    variant: "destructive",
                    title: "Voice Input Error",
                    description: errorMessage,
                });
                setIsListening(false);
            };
            
            recognition.onend = () => {
                setIsListening(false);
            }
        }
    }, [toast, options.continuous, options.lang]);

    const startListening = () => {
        const recognition = recognitionRef.current;
        if (!recognition) {
           toast({
            variant: "destructive",
            title: "Unsupported Browser",
            description: "Your browser does not support voice search.",
          });
          return;
        }
        
        if (isListening) {
            return;
        }

        setTranscript('');
        recognition.start();
        setIsListening(true);
    };

    const stopListening = () => {
        const recognition = recognitionRef.current;
        if (recognition && isListening) {
            recognition.stop();
            setIsListening(false);
        }
    };

    return { transcript, isListening, startListening, stopListening };
}
