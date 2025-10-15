
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { ListTodo, Trash2, Plus, Info, Mic, MicOff } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { DatePicker } from '@/components/ui/date-picker';
import { format, isPast, isToday } from 'date-fns';

const TaskSchema = z.object({
  text: z.string().min(3, 'Task must be at least 3 characters long.').max(100, 'Task must be 100 characters or less.'),
});

type Task = {
  id: number;
  text: string;
  completed: boolean;
  deadline?: Date;
};

export function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [newGoalDeadline, setNewGoalDeadline] = useState<Date | undefined>();
  
  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();
  const form = useForm<z.infer<typeof TaskSchema>>({
    resolver: zodResolver(TaskSchema),
    defaultValues: { text: '' },
  });

  useEffect(() => {
    if (transcript) {
      form.setValue('text', transcript);
    }
  }, [transcript, form]);

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem('study-goals');
      if (savedTasks) {
         const parsedTasks = JSON.parse(savedTasks, (key, value) => {
            if (key === 'deadline' && typeof value === 'string') {
                return new Date(value);
            }
            return value;
        });
        setTasks(parsedTasks);
      }
    } catch (error) {
        console.error("Failed to parse tasks from localStorage", error);
    }
  }, []);

  useEffect(() => {
    try {
        localStorage.setItem('study-goals', JSON.stringify(tasks));
    } catch (error) {
        console.error("Failed to save tasks to localStorage", error);
    }
  }, [tasks]);



  function onSubmit(data: z.infer<typeof TaskSchema>) {
    const newTask: Task = {
      id: Date.now(),
      text: data.text,
      completed: false,
      deadline: newGoalDeadline,
    };
    setTasks((prev) => [newTask, ...prev]);
    form.reset();
    setNewGoalDeadline(undefined);
  }

  const toggleTask = (id: number) => {
    setTasks(tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task));
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  
  const getDeadlineColor = (deadline?: Date) => {
    if (!deadline) return '';
    if (isPast(deadline) && !isToday(deadline)) return 'text-red-500';
    if (isToday(deadline)) return 'text-orange-500';
    return 'text-muted-foreground';
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold font-headline tracking-tight flex items-center justify-center gap-2">
          <ListTodo className="w-8 h-8 text-primary" />
          Study Goals
        </h1>
        <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
          Manage your daily and weekly study tasks to stay organized and focused.
        </p>
      </div>

      <Card className="max-w-2xl mx-auto shadow-2xl">
        <CardHeader>
          <CardTitle className="font-headline">Add a New Task</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col sm:flex-row items-start gap-4">
              <FormField
                control={form.control}
                name="text"
                render={({ field }) => (
                  <FormItem className="flex-grow w-full">
                    <FormLabel className="sr-only">New Task</FormLabel>
                    <FormControl>
                     <div className="relative">
                        <Input placeholder="e.g., Review Chapter 4 of Algebra" {...field} className="pr-10" />
                         <Button 
                          type="button"
                          variant="ghost" 
                          size="icon" 
                          onClick={isListening ? stopListening : startListening}
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                          >
                          {isListening ? <MicOff className="h-5 w-5 text-destructive" /> : <Mic className="h-5 w-5 text-muted-foreground" />}
                          <span className="sr-only">Add task by voice</span>
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage className="pt-1"/>
                  </FormItem>
                )}
              />
              <div className="flex gap-2 self-start">
                <DatePicker date={newGoalDeadline} setDate={setNewGoalDeadline} />
                <Button type="submit" size="icon">
                    <Plus className="h-5 w-5" />
                    <span className="sr-only">Add Task</span>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card className="max-w-2xl mx-auto shadow-lg">
        <CardHeader>
            <div className="flex justify-between items-center">
                <div>
                    <CardTitle className="font-headline">Your Tasks</CardTitle>
                    <CardDescription>{completedCount} of {totalCount} tasks completed</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant={filter === 'all' ? 'secondary' : 'ghost'} size="sm" onClick={() => setFilter('all')}>All</Button>
                    <Button variant={filter === 'active' ? 'secondary' : 'ghost'} size="sm" onClick={() => setFilter('active')}>Active</Button>
                    <Button variant={filter === 'completed' ? 'secondary' : 'ghost'} size="sm" onClick={() => setFilter('completed')}>Completed</Button>
                </div>
            </div>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                <AnimatePresence>
                {filteredTasks.length > 0 ? (
                    filteredTasks.map(task => (
                        <motion.div
                            key={task.id}
                            layout
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                            className="flex items-center p-3 rounded-lg bg-secondary/30"
                        >
                            <Checkbox 
                                id={`task-${task.id}`}
                                checked={task.completed} 
                                onCheckedChange={() => toggleTask(task.id)}
                                className="mr-4"
                            />
                            <div className="flex-1">
                                <label htmlFor={`task-${task.id}`} className={`${task.completed ? 'line-through text-muted-foreground' : ''}`}>{task.text}</label>
                                 {task.deadline && (
                                    <p className={`text-xs ${getDeadlineColor(task.deadline)}`}>
                                        Due: {format(task.deadline, 'PPP')}
                                    </p>
                                )}
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => deleteTask(task.id)} className="text-muted-foreground hover:text-destructive">
                                <Trash2 className="w-4 h-4"/>
                            </Button>
                        </motion.div>
                    ))
                ) : (
                    <div className="text-center text-muted-foreground py-10">
                        <Info className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                        <p className="text-lg font-semibold">No tasks here!</p>
                        <p>Add a task above or change your filter.</p>
                    </div>
                )}
                </AnimatePresence>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
