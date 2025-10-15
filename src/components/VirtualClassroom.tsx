
"use client";

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Video, VideoOff, PhoneOff, MessageSquare, Users, Download, Loader2, Wand, Send } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import placeholderImages from '@/lib/placeholder-images.json';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from './ui/textarea';
import { handleGenerateLectureAudio } from '@/app/actions';
import { Label } from '@/components/ui/label';

type ChatMessage = {
    sender: string;
    message: string;
};

export function VirtualClassroom() {
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [tab, setTab] = useState<'participants' | 'chat'>('participants');
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [lectureNotes, setLectureNotes] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { sender: 'Dr. Evelyn Reed', message: "Welcome to today's lecture on Quantum Mechanics!"},
    { sender: 'You', message: 'Excited to learn!'},
  ]);
  const [chatInput, setChatInput] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Media Access Denied',
          description: 'Please enable camera and microphone permissions in your browser settings.',
        });
      }
    };

    getCameraPermission();

    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }

  }, [toast]);

  const handleSendChat = () => {
    if (chatInput.trim() === '') return;
    setChatMessages([...chatMessages, { sender: 'You', message: chatInput}]);
    setChatInput('');
  }
  
  const handleGetAudio = async () => {
    if (lectureNotes.trim() === '') {
        toast({ variant: 'destructive', title: 'Error', description: 'Please paste some lecture notes first.' });
        return;
    }
    setIsAudioLoading(true);
    const result = await handleGenerateLectureAudio({ notes: lectureNotes });

    if (result.success) {
        const link = document.createElement('a');
        link.href = result.data.audioDataUri;
        link.download = 'lecture.wav';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({ title: 'Success!', description: 'Your audio lecture is downloading.' });
    } else {
        toast({ variant: 'destructive', title: 'Error', description: result.error });
    }
    setIsAudioLoading(false);
  }

  const mainLectureImage = placeholderImages['lecture-presentation'];
  const participantImages = [
      placeholderImages['participant-1'],
      placeholderImages['participant-2'],
      placeholderImages['participant-3'],
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-full w-full">
      <div className="lg:col-span-3 h-full flex flex-col gap-4">
        <div className="flex-1 bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
          {cameraOn && hasCameraPermission ? (
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
          ) : (
            <Image
              src={`https://picsum.photos/seed/${mainLectureImage.seed}/${mainLectureImage.width}/${mainLectureImage.height}`}
              alt="Main presentation"
              fill
              className="object-cover"
              data-ai-hint={mainLectureImage.hint}
            />
          )}
          {!hasCameraPermission && hasCameraPermission === false && (
             <Alert variant="destructive" className="absolute bottom-4 left-4 max-w-md">
                <AlertTitle>Camera Access Required</AlertTitle>
                <AlertDescription>
                    Please allow camera and microphone access to use the video features.
                </AlertDescription>
            </Alert>
          )}
           <div className="absolute bottom-4">
                <Card>
                    <CardContent className="p-2 flex justify-center items-center gap-4">
                        <Button variant={micOn ? "secondary" : "destructive"} size="icon" onClick={() => setMicOn(!micOn)}>
                            {micOn ? <Mic /> : <MicOff />}
                        </Button>
                        <Button variant={cameraOn ? "secondary" : "destructive"} size="icon" onClick={() => setCameraOn(!cameraOn)}>
                            {cameraOn ? <Video /> : <VideoOff />}
                        </Button>
                        <Button variant="destructive" size="lg">
                            <PhoneOff className="mr-2"/> End Call
                        </Button>
                    </CardContent>
                </Card>
           </div>
        </div>
      </div>

      <div className="h-full flex flex-col gap-4">
        <Card className="flex-1 flex flex-col">
          <CardHeader className="flex flex-row items-center p-2 border-b">
             <Button variant={tab === 'participants' ? 'secondary' : 'ghost'} className="flex-1" onClick={() => setTab('participants')}>
                 <Users className="mr-2 h-4 w-4"/> Participants
            </Button>
            <Button variant={tab === 'chat' ? 'secondary' : 'ghost'} className="flex-1" onClick={() => setTab('chat')}>
                <MessageSquare className="mr-2 h-4 w-4"/> Chat
            </Button>
          </CardHeader>
          <div className="flex-1 flex flex-col">
            <ScrollArea className="flex-1">
                <CardContent className="p-4">
                    {tab === 'participants' ? (
                        <div className="space-y-4">
                            <p className="font-semibold">Instructor</p>
                            <div className="flex items-center gap-2">
                                <Image src="https://picsum.photos/seed/instructor/40/40" width={40} height={40} className="rounded-full" alt="Instructor"/>
                                <span>Dr. Evelyn Reed</span>
                            </div>
                            <p className="font-semibold mt-4">Students (3)</p>
                            {participantImages.map((p, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <Image src={`https://picsum.photos/seed/${p.seed}/${p.width}/${p.height}`} width={40} height={40} className="rounded-full" alt={`Participant ${i+1}`} data-ai-hint={p.hint}/>
                                    <span>Student {i+1}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                           {chatMessages.map((chat, i) => (
                                <div key={i} className="text-sm">
                                    <span className="font-semibold">{chat.sender}: </span>
                                    <span>{chat.message}</span>
                                </div>
                           ))}
                        </div>
                    )}
                </CardContent>
            </ScrollArea>
            {tab === 'chat' && (
                 <div className="p-4 border-t flex gap-2">
                    <Input 
                        placeholder="Type a message..." 
                        value={chatInput} 
                        onChange={e => setChatInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                    />
                    <Button onClick={handleSendChat}><Send className="h-4 w-4"/></Button>
                </div>
            )}
          </div>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Learning Tools</CardTitle>
                <CardDescription>Asynchronous learning helpers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="lecture-notes">Lecture Notes</Label>
                    <Textarea 
                        id="lecture-notes"
                        placeholder="Paste lecture notes here to generate audio..." 
                        rows={5}
                        value={lectureNotes}
                        onChange={e => setLectureNotes(e.target.value)}
                    />
                </div>
                <Button className="w-full" onClick={handleGetAudio} disabled={isAudioLoading}>
                    {isAudioLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Download className="mr-2 h-4 w-4"/>} 
                    Get Audio Lecture
                </Button>
                 <Button className="w-full" variant="outline">
                    <Wand className="mr-2 h-4 w-4"/> Ask AI a Question
                </Button>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
