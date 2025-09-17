
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Mic, MicOff, Video, VideoOff, PhoneOff, MessageSquare, Send, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const participants = [
  { name: 'Professor Oak', isHost: true },
  { name: 'Student Alice' },
  { name: 'Student Bob' },
  { name: 'Student Charlie' },
  { name: 'Student Dave' },
  { name: 'Student Eve' },
  { name: 'Student Frank' },
];

const messages = [
    { name: 'Student Alice', text: 'Good morning, Professor!' },
    { name: 'Student Bob', text: 'I have a question about slide 5.' },
    { name: 'Professor Oak', text: 'Of course, Bob. What is your question?' },
]

export function LiveClassroom() {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [activeTab, setActiveTab] = useState<'participants' | 'chat'>('participants');

  return (
    <div className="w-full h-[calc(100vh-12rem)] grid grid-cols-1 lg:grid-cols-4 gap-4 p-4 bg-background text-foreground rounded-lg shadow-2xl border">
      {/* Main Content: Video Feed */}
      <div className="lg:col-span-3 h-full flex flex-col">
        <div className="flex-1 bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
            <Image 
                src="https://picsum.photos/seed/lecture/1200/800" 
                alt="Main presentation"
                layout="fill"
                objectFit="cover"
                data-ai-hint="lecture presentation"
            />
            <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-lg text-sm">
                Professor Oak - Presenting
            </div>
        </div>

        {/* Participant Video Strip */}
        <div className="py-2">
          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-3 p-2">
              {participants.map((p, i) => (
                <div key={i} className="flex-shrink-0 relative">
                  <Avatar className="h-24 w-40 rounded-md border-2 border-transparent group-hover:border-primary">
                    <AvatarImage src={`https://picsum.photos/seed/${p.name}/200/150`} data-ai-hint="person student" />
                    <AvatarFallback className="text-xl w-full h-full rounded-md">{p.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="absolute bottom-1 left-1 bg-black/50 text-white text-xs px-2 py-0.5 rounded-md">{p.name}</div>
                  <div className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full">
                    <MicOff className="h-3 w-3" />
                  </div>
                </div>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>
        
        {/* Controls */}
        <div className="flex justify-center items-center gap-4 py-3 border-t">
          <Button variant={isMuted ? 'destructive' : 'secondary'} size="icon" className="rounded-full h-12 w-12" onClick={() => setIsMuted(!isMuted)}>
            {isMuted ? <MicOff /> : <Mic />}
          </Button>
          <Button variant={isVideoOff ? 'destructive' : 'secondary'} size="icon" className="rounded-full h-12 w-12" onClick={() => setIsVideoOff(!isVideoOff)}>
            {isVideoOff ? <VideoOff /> : <Video />}
          </Button>
          <Button variant="destructive" size="lg" className="rounded-full h-12 px-6">
            <PhoneOff className="mr-2" />
            End Call
          </Button>
        </div>
      </div>

      {/* Sidebar: Chat / Participants */}
      <div className="lg:col-span-1 bg-muted/50 rounded-lg flex flex-col h-full">
        <div className="flex border-b">
          <Button
            variant="ghost"
            className={cn("flex-1 rounded-none rounded-tl-lg", activeTab === 'participants' && 'bg-background')}
            onClick={() => setActiveTab('participants')}
          >
            <Users className="mr-2" /> Participants ({participants.length})
          </Button>
          <Button
            variant="ghost"
            className={cn("flex-1 rounded-none rounded-tr-lg", activeTab === 'chat' && 'bg-background')}
            onClick={() => setActiveTab('chat')}
          >
            <MessageSquare className="mr-2" /> Chat
          </Button>
        </div>

        <div className="flex-1 overflow-auto">
          {activeTab === 'participants' && (
            <ScrollArea className="h-full">
              <div className="p-4 space-y-4">
                {participants.map((p, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={`https://picsum.photos/seed/${p.name}/40/40`} data-ai-hint="person student" />
                      <AvatarFallback>{p.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="flex-1 font-medium">{p.name}</span>
                    {p.isHost && <span className="text-xs text-primary font-bold">Host</span>}
                    <MicOff className="h-4 w-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}

          {activeTab === 'chat' && (
            <div className="flex flex-col h-full">
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                 {messages.map((msg, i) => (
                    <div key={i}>
                        <p className="text-xs text-muted-foreground font-bold">{msg.name}</p>
                        <p className="text-sm bg-background p-2 rounded-lg">{msg.text}</p>
                    </div>
                 ))}
                </div>
              </ScrollArea>
              <div className="p-4 border-t">
                <div className="relative">
                  <Input placeholder="Type a message..." className="pr-12" />
                  <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8">
                    <Send className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
