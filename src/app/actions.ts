'use server';

import { gradeEssay } from '@/ai/flows/grade-essay';
import { provideInstantFeedback } from '@/ai/flows/provide-instant-feedback';
import type { GradeEssayInput, GradeEssayOutput } from '@/ai/flows/grade-essay';
import type { ProvideInstantFeedbackInput, ProvideInstantFeedbackOutput } from '@/ai/flows/provide-instant-feedback';

export async function handleGradeEssay(input: GradeEssayInput): Promise<{ success: true, data: GradeEssayOutput } | { success: false, error: string }> {
  try {
    const result = await gradeEssay(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error grading essay:', error);
    return { success: false, error: 'An unexpected error occurred while grading the essay.' };
  }
}

export async function handleProvideFeedback(input: ProvideInstantFeedbackInput): Promise<{ success: true, data: ProvideInstantFeedbackOutput } | { success: false, error: string }> {
  try {
    const result = await provideInstantFeedback(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error providing feedback:', error);
    return { success: false, error: 'An unexpected error occurred while providing feedback.' };
  }
}
