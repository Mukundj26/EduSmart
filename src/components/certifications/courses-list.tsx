
"use client";

import { useState, useEffect, useRef } from 'react';
import { Award, Brain, Code, Palette, Rocket, Search, ShieldCheck, Sigma, GanttChart, Mic, MicOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useSearchParams } from 'next/navigation';

const courses = [
  {
    title: "AI Fundamentals",
    provider: "Google AI Academy",
    description: "Master the basics of Artificial Intelligence, from machine learning models to neural networks.",
    progress: 75,
    icon: Brain,
    tags: ["AI", "Machine Learning"],
  },
  {
    title: "Web Development Pro",
    provider: "Tech-Ed Institute",
    description: "A comprehensive course on full-stack web development with React, Node.js, and more.",
    progress: 40,
    icon: Code,
    tags: ["Web Dev", "Full-Stack"],
  },
  {
    title: "UI/UX Design Masterclass",
    provider: "Design Hub",
    description: "Learn the principles of user-centric design to create intuitive and beautiful interfaces.",
    progress: 90,
    icon: Palette,
    tags: ["Design", "UI/UX"],
  },
  {
    title: "Digital Marketing Rockstar",
    provider: "MarketPro University",
    description: "Unlock the secrets of SEO, social media marketing, and content strategy to grow any business.",
    progress: 20,
    icon: Rocket,
    tags: ["Marketing", "SEO"],
  },
   {
    title: "Data Science with Python",
    provider: "Data Insights Co.",
    description: "Dive deep into data analysis, visualization, and machine learning using Python.",
    progress: 55,
    icon: Sigma,
    tags: ["Data Science", "Python"],
  },
  {
    title: "Agile Project Management",
    provider: "Productivity Plus",
    description: "Master Scrum, Kanban, and other agile methodologies to deliver projects efficiently.",
    progress: 0,
    icon: GanttChart,
    tags: ["Agile", "Project Management"],
  },
   {
    title: "Cybersecurity Essentials",
    provider: "SecureNet Academy",
    description: "Protect systems, networks, and programs from digital attacks with these core skills.",
    progress: 15,
    icon: ShieldCheck,
    tags: ["Security", "Cybersecurity"],
  },
];

export function CoursesList() {
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        const recognition = recognitionRef.current;

        recognition.continuous = false;
        recognition.lang = 'en-US';
        recognition.interimResults = false;

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          const transcript = event.results[0][0].transcript;
          setSearchQuery(transcript);
          setIsListening(false);
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          console.error("Speech recognition error", event.error);
          toast({
            variant: "destructive",
            title: "Voice Search Error",
            description: "Could not recognize speech. Please try again.",
          });
          setIsListening(false);
        };
        
        recognition.onend = () => {
            setIsListening(false);
        }
    }
  }, [toast]);


  const handleVoiceSearch = () => {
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
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
    }
  }

  const filteredCourses = courses.filter(course => {
    const query = searchQuery.toLowerCase();
    return (
      course.title.toLowerCase().includes(query) ||
      course.description.toLowerCase().includes(query) ||
      course.tags.some(tag => tag.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Certification Courses</h1>
        <p className="text-muted-foreground mt-1 max-w-2xl mx-auto">
          Build credibility and grow your career with industry-recognized certificates.
        </p>
      </div>

       <div className="flex justify-center">
        <div className="relative w-full max-w-lg">
          <Input 
            type="text"
            placeholder="Search for courses or use the microphone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-12"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleVoiceSearch} 
            className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
            >
            {isListening ? <MicOff className="h-5 w-5 text-destructive" /> : <Mic className="h-5 w-5 text-muted-foreground" />}
            <span className="sr-only">Search by voice</span>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredCourses.map((course, index) => (
          <Card key={index} className="shadow-lg flex flex-col">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="p-3 bg-primary/10 rounded-md">
                   <course.icon className="w-8 h-8 text-primary" />
                </div>
                <div className="flex gap-1">
                  {course.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                </div>
              </div>
              <CardTitle className="font-headline pt-4">{course.title}</CardTitle>
              <CardDescription className="text-xs text-muted-foreground !mt-0">by {course.provider}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm text-muted-foreground">{course.description}</p>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4">
                <div>
                    <p className="text-sm font-medium mb-1">Progress: {course.progress}%</p>
                    <Progress value={course.progress} className="h-2" />
                </div>
              <Button className="w-full">
                {course.progress === 100 ? 'View Certificate' : course.progress > 0 ? 'Continue Learning' : 'Start Course'}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      {filteredCourses.length === 0 && (
        <div className="text-center text-muted-foreground py-10">
          <p className="text-lg font-semibold">No courses found</p>
          <p>Try adjusting your search term.</p>
        </div>
      )}
    </div>
  );
}
