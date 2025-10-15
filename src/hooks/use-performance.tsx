
"use client";

import { useState, useEffect, useCallback } from 'react';

type SessionRecord = {
    subject: string;
    score: number;
    date: number;
};

const STORAGE_KEY = 'learnsmart-performance';

export function usePerformance() {
    const [performanceData, setPerformanceData] = useState<SessionRecord[]>([]);

    useEffect(() => {
        try {
            const savedData = localStorage.getItem(STORAGE_KEY);
            if (savedData) {
                setPerformanceData(JSON.parse(savedData));
            }
        } catch (error) {
            console.error("Failed to parse performance data from localStorage", error);
        }
    }, []);

    const saveSession = useCallback((session: Omit<SessionRecord, 'date'>) => {
        const newRecord: SessionRecord = { ...session, date: Date.now() };
        const updatedData = [...performanceData, newRecord];
        setPerformanceData(updatedData);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
        } catch (error) {
             console.error("Failed to save performance data to localStorage", error);
        }
    }, [performanceData]);

    return { performanceData, saveSession };
}
