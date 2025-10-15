
"use client";

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { Trash2 } from 'lucide-react';
import { DatePicker } from './ui/date-picker';
import { format, isPast, isToday } from 'date-fns';

type Goal = {
    id: number;
    text: string;
    completed: boolean;
    deadline?: Date;
};

export function StudyGoals() {
    const [goals, setGoals] = useState<Goal[]>([]);
    const [newGoalText, setNewGoalText] = useState('');
    const [newGoalDeadline, setNewGoalDeadline] = useState<Date | undefined>();

    useEffect(() => {
        try {
            const savedGoals = localStorage.getItem('study-goals');
            if (savedGoals) {
                const parsedGoals = JSON.parse(savedGoals, (key, value) => {
                    if (key === 'deadline' && typeof value === 'string') {
                        return new Date(value);
                    }
                    return value;
                });
                setGoals(parsedGoals);
            }
        } catch (error) {
            console.error("Failed to parse goals from localStorage", error);
        }
    }, []);

    useEffect(() => {
        try {
             localStorage.setItem('study-goals', JSON.stringify(goals));
        } catch (error) {
            console.error("Failed to save goals to localStorage", error);
        }
    }, [goals]);

    const addGoal = () => {
        if (newGoalText.trim() === '') return;
        const newGoal: Goal = {
            id: Date.now(),
            text: newGoalText,
            completed: false,
            deadline: newGoalDeadline,
        };
        setGoals([newGoal, ...goals]);
        setNewGoalText('');
        setNewGoalDeadline(undefined);
    };
    
    const toggleGoal = (id: number) => {
        setGoals(goals.map(goal => goal.id === id ? { ...goal, completed: !goal.completed } : goal));
    };
    
    const deleteGoal = (id: number) => {
        setGoals(goals.filter(goal => goal.id !== id));
    };
    
    const getDeadlineColor = (deadline?: Date) => {
        if (!deadline) return '';
        if (isPast(deadline) && !isToday(deadline)) return 'text-red-500';
        if (isToday(deadline)) return 'text-orange-500';
        return 'text-muted-foreground';
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Study Goals</CardTitle>
                <CardDescription>Manage your learning tasks and deadlines.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col sm:flex-row gap-2 mb-4">
                    <Input 
                        value={newGoalText}
                        onChange={(e) => setNewGoalText(e.target.value)}
                        placeholder="Add a new goal..."
                        onKeyDown={(e) => e.key === 'Enter' && addGoal()}
                    />
                    <div className="flex gap-2">
                        <DatePicker date={newGoalDeadline} setDate={setNewGoalDeadline} />
                        <Button onClick={addGoal}>Add Goal</Button>
                    </div>
                </div>
                <div className="space-y-2">
                    {goals.map(goal => (
                        <div key={goal.id} className="flex items-center gap-2 p-2 rounded-md bg-secondary">
                            <Checkbox 
                                id={`goal-${goal.id}`}
                                checked={goal.completed} 
                                onCheckedChange={() => toggleGoal(goal.id)}
                            />
                            <div className="flex-grow">
                                <label 
                                    htmlFor={`goal-${goal.id}`} 
                                    className={`${goal.completed ? 'line-through text-muted-foreground' : ''}`}
                                >
                                    {goal.text}
                                </label>
                                {goal.deadline && (
                                    <p className={`text-xs ${getDeadlineColor(goal.deadline)}`}>
                                        Due: {format(goal.deadline, 'PPP')}
                                    </p>
                                )}
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => deleteGoal(goal.id)}>
                                <Trash2 className="h-4 w-4 text-muted-foreground"/>
                            </Button>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
